const types = new Set(['R','F','D','L','W'])
const isDay = value => /^\d{4}-\d{2}-\d{2}$/.test(value || '')
const calendarOrigin = 'https://statsapi.mlb.com/api/v1'
export const easternDay = instant => new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
}).format(instant)

export async function readCalendar({ signal }, lastVerified) {
  const today = easternDay(new Date())
  const year = today.slice(0,4)
  const lower = new Date(today+'T12:00:00Z')
  lower.setUTCDate(lower.getUTCDate()-366)
  const start = [lower.toISOString().slice(0,10),lastVerified].filter(isDay).sort().at(-1)
  const query = new URLSearchParams({sportId:'1',startDate:start <= today ? start : today,endDate:today,
    gameTypes:[...types].join(','),fields:'totalGames,dates,date,games,gamePk,gameType,status,detailedState,abstractGameState,reason'})
  async function get(path) {
    const response = await fetch(calendarOrigin+path,{signal:AbortSignal.any([signal,AbortSignal.timeout(15000)]), credentials:'omit'})
    if (!response.ok) throw new Error('MLB calendar unavailable')
    return response.json()
  }
  const [season,schedule] = await Promise.all([get('/seasons/'+year+'?sportId=1'),get('/schedule?'+query)])
  return summarizeCalendar(today,season.seasons?.find(row=>row.seasonId===year),schedule)
}

export function summarizeCalendar(today,season,schedule) {
  const unknown = {context:'Calendar unconfirmed',today}
  if (!season || !isDay(today) || !Array.isArray(schedule?.dates) || !Number.isInteger(schedule.totalGames)) return unknown
  const games = []
  for (const entry of schedule.dates) {
    if (!isDay(entry.date) || entry.date>today || !Array.isArray(entry.games)) return unknown
    for (const g of entry.games) {
      if (!Number.isInteger(g.gamePk) || !types.has(g.gameType) || !g.status?.detailedState) return unknown
      games.push({...g,day:entry.date})
    }
  }
  if (games.length!==schedule.totalGames || !isDay(season.regularSeasonStartDate) || !isDay(season.seasonEndDate)) return unknown
  const finals=games.filter(g=>['Final','Completed Early'].includes(g.status.detailedState) && g.status.abstractGameState==='Final')
  const latest=finals.map(g=>g.day).sort().at(-1)
  const last=finals.filter(g=>g.day===latest)
  const scheduled=games.filter(g=>g.day===today)
  const finalIds=new Set(finals.map(g=>g.gamePk))
  const unresolved = games.filter(g=>g.day<today && !finalIds.has(g.gamePk) &&
    !/postpon|cancel/i.test(g.status.detailedState))
  const interrupted=scheduled.filter(g=>/suspend|postpon|cancel|delay|strike|lockout/i.test(g.status.detailedState))
  let context='Competitive season'
  if (interrupted.length) {
    context=interrupted.some(g=>/lockout|labor dispute|work stoppage|players.{0,2} strike/i.test(g.status.reason||g.status.detailedState))
      ? 'MLB reports a labor interruption' : 'Schedule interruption reported by MLB'
  } else if (unresolved.length) {
    context='Earlier scheduled game status unresolved'
  } else if (isDay(season.offseasonStartDate) && today>=season.offseasonStartDate && today<=season.offSeasonEndDate && !scheduled.length) {
    context='Offseason'
  } else if (today<season.regularSeasonStartDate && !scheduled.length) context='Before the competitive season'
  else if (today===season.postSeasonEndDate && last.some(g=>g.gameType==='W') && latest===today && scheduled.every(g=>finalIds.has(g.gamePk))) context='Postseason schedule completed'
  else if (today>=season.regularSeasonStartDate && today<=season.seasonEndDate && !scheduled.length) context='Scheduled off-day'
  else if (today>=season.postSeasonStartDate && today<=season.postSeasonEndDate) context='Postseason'
  else if (!isDay(season.regularSeasonStartDate) || !isDay(season.seasonEndDate) || today>season.seasonEndDate) context=unknown.context
  return {today,context,latest,finalCount:new Set(last.map(g=>g.gamePk)).size}
}

export function processingStatus(sync,calendar) {
  if (sync.error || sync.staleWithError) return 'System check unavailable'
  if (!sync.data) return sync.loading ? 'Checking data status' : 'Processing status unknown'
  const s=sync.data
  const slate=s.slate_coverage || s.freshness?.slate_coverage
  if (['failed','error'].includes(s.status) || s.errors>0 || s.sync?.records_failed>0 || slate?.games_failed>0) return 'Processing failure reported'
  if (slate?.games_incomplete>0 || slate?.games_unresolved>0 || s.status==='partial') return 'Processing incomplete'
  if (s.status==='metadata_unavailable') return 'System check unavailable'
  if (s.data?.game_logs===0 && s.data.latest_game_date===null && ['never','success','ok'].includes(s.status)) return 'No game logs in the checked dataset'
  if (s.status==='running') return 'Processing in progress'
  if (!['success','ok'].includes(s.status)) return 'Processing status unknown'
  if (!calendar?.latest || !s.last_checked || !isDay(s.data?.latest_game_date)) {
    return 'Processing status unknown'
  }
  if (calendar.latest>s.data.latest_game_date) return calendar.latest===calendar.today ? 'New final games awaiting processing' : 'Completed games awaiting ingestion'
  if (calendar.latest!==s.data.latest_game_date || calendar.latest!==slate?.slate_date ||
      slate.games_final!==calendar.finalCount || s.data.latest_workload_date!==slate.slate_date) return 'Schedule and processing evidence do not reconcile'
  if (slate.coverage_known!==true || slate.validations_passed!==true || slate.complete_enough_to_publish!==true ||
      slate.games_fully_ingested!==calendar.finalCount) return 'Latest completed slate is not fully verified'
  const checked=new Date(s.last_checked)
  if (!Number.isFinite(checked.getTime()) || easternDay(checked)<calendar.latest) return 'Completion is newer than the recorded system check'
  return 'Latest completed slate verified'
}

// A completed check without a recorded write cannot advance the evidence clock.
export function latestVerifiedUpdate(audited, sync) {
  const candidates = [audited]
  if (sync?.error || !sync?.data) return audited
  const data = sync.data
  for (const run of [data.sync, data.last_successful_sync_run, data.last_completed_game_refresh_run, data.last_morning_full_sync_run]) {
    if (run?.status !== 'success' || run.errors !== 0 || run.records_failed !== 0 || !(run.new_logs_added > 0)) continue
    const timestamp = run.completed_at
    if (typeof timestamp === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(timestamp)) {
      candidates.push(/(?:Z|[+-]\d{2}:\d{2})$/.test(timestamp) ? timestamp : timestamp + 'Z')
    }
  }
  return candidates.filter(v=>Number.isFinite(Date.parse(v))).sort((a,b)=>Date.parse(b)-Date.parse(a))[0] || null
}
