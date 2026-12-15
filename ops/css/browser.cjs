// Exercise the real local bundle. Block external requests before any navigation.
const {createRequire} = require('node:module');
const {chromium} = createRequire(require.resolve('../../frontend/package.json'))('@playwright/test');

(async () => {
  const browser = await chromium.launch({args:['--disable-background-networking']});
  try {
    const context = await browser.newContext({serviceWorkers:'block'});
    const origin = `http://127.0.0.1:${Number(process.env.CSS_HTTP_PORT || 5179)}`;
    await context.route('**/*', route => {
      if (new URL(route.request().url()).origin === origin) return route.continue();
      return route.abort();
    });
    const page = await context.newPage();
    const rows = [];
    const paths=['/','/tonight','/dashboard','/bullpen?team=PIT','/bullpen?view=pitchers','/history/team/PIT','/trust'];
    let expected;
    if (process.argv[2]) {
      expected=JSON.parse(require('node:fs').readFileSync(process.argv[2],'utf8'));
      if (expected.pitcher_id) paths.push('/pitcher/'+expected.pitcher_id,'/matchup/'+expected.game_pk,
        '/share/'+expected.share_id,'/bullpen?view=compare&team_a=PIT&team_b=BOS');
      const league=await context.request.get(origin+'/api/bullpen/team-states');
      if (!league.ok()) throw new Error('League readback HTTP '+league.status());
      const data=await league.json();
      if (data.publication_authority.snapshot_id!==expected.publication.snapshot || data.teams.length!==30)
        throw new Error('Local frontend and verified publication identity differ');
    }
    for (const path of paths) {
      const response = await page.goto(origin + path);
      await page.getByRole('complementary',{name:'Simulation'}).waitFor();
      await page.waitForFunction(() => document.querySelector('#root')?.childElementCount > 0);
      if (expected && (await page.evaluate(()=>new Date().toISOString().slice(0,10)))!==expected.morning)
        throw new Error('Browser clock differs from represented morning');
      if (path.startsWith('/pitcher/')) await page.getByText(expected.pitcher_name,{exact:true}).first().waitFor();
      if (/page not found/i.test(await page.title())) throw new Error('Unknown route '+path);
      rows.push({path,status:response.status(),title:await page.title(),banner:true});
    }
    console.log(JSON.stringify({scope:'local navigation and synthetic indicator',rows},null,2));
  } finally {
    await browser.close();
  }
})().catch(error => {console.error(error);process.exitCode=1});
