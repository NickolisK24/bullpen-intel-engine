import coverage from '../../../public/trust-evidence/coverage.json'
import usage from '../../../public/trust-evidence/usage-review.json'
import { formatDateOnly,formatUtcDateTimeEt } from '../../utils/dateDisplay'

export { coverage }
export const day = date => formatDateOnly(date,{month:'long'}) || 'Unconfirmed'
export const instant = value => formatUtcDateTimeEt(value?.replace(' ','T')) || 'Unconfirmed'
export const linkStyle='text-amber underline underline-offset-4'
export const heading='font-display text-2xl tracking-wide text-chalk100'
const domains=[
  ['team','Team bullpen workload','team-game splits marked complete'],
  ['relief','Reliever appearances','relief lines linked to a club and source revision'],
  ['pitches','Pitch-level research','games with current, source-versioned pitch records'],
  ['rosters','Roster observations','dated pitcher records with an observed active-roster status'],
  ['transactions','Transactions','dated movements linked to a source observation'],
  ['editions','Historical publications','published or superseded editions with an integrity hash'],
]
export function ResearchEvidence(){
  return <section aria-labelledby="coverage"><h2 id="coverage" className={heading}>Historical coverage</h2>
    <p className="my-3">The review on {instant(coverage.checked)} matched completed MLB games to recorded pitching populations by game ID, date and competition. Each fraction counts games with matching processing records out of distinct regular-season and postseason finals in the retained MLB calendar.</p>
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{coverage.seasons.map(s=><div key={s.year} className="card p-3">
      <h3 className="font-display text-xl">{s.year}</h3><p className="font-mono text-sm">{s.matched.toLocaleString('en-US')} / {s.scheduled.toLocaleString('en-US')}</p>
      <progress className="w-full accent-amber" aria-label={s.year+' games with matching evidence'} value={s.matched} max={s.scheduled}/>
      <p className="text-xs text-chalk300">{s.matched===s.scheduled?'All finals matched':'Partial coverage'}</p>
    </div>)}</div>
    <dl className="mt-4 divide-y divide-dirt">{domains.map(([key,label,unit])=><div className="grid gap-1 py-3 sm:grid-cols-[1fr_2fr]" key={key}>
      <dt className="font-semibold text-chalk100">{label}</dt><dd>{coverage[key].records.toLocaleString('en-US')} {unit}<br/><span className="text-sm">{day(coverage[key].first)} – {day(coverage[key].last)}</span></dd>
    </div>)}</dl>
    <p className="mt-3">A date range runs from the first to the last qualifying record. Gaps can occur within it. A game with pitch records can still lack measured velocity, spin or location. Roster observations describe the observed day. Transactions alone cannot establish a continuous roster history.</p>
    <a className={linkStyle} href="/trust-evidence/coverage.json">Inspect the dated coverage inventory</a>
  </section>
}

export function UsageReview(){
  return <section aria-labelledby="usage-review"><h2 className={heading} id="usage-review">How the labels matched next-day usage</h2>
    <p className="my-3"><strong>Usage Check · Rates withheld for both seasons.</strong> A replay of the current records did not reproduce the full original sample in either season. Gaps in game evidence also prevent treating every missing appearance as a day of rest.</p>
    <p>The original analysis was computed {instant(usage.storedAt)}. The review on {instant(usage.checked)} reconstructed each pitcher-day from regular-season logs. It required an eligible relief role using up to 45 prior days and workload in the previous 14 days. It excluded days with a start. The outcome was a recorded relief appearance on the next calendar day after the workload assessment.</p>
    {usage.windows.map(w=><div key={w.season} className="card my-4 p-4"><h3 className="font-display text-xl">{w.season} observation period</h3>
      <p className="text-sm">{day(w.first)} – {day(w.last)}</p>
      <table className="my-3 w-full text-left text-sm"><caption className="pb-2 text-left">Pitcher-days by label. Each cell shows recorded relief appearances / eligible pitcher-days.</caption>
      <thead><tr><th scope="col">Label</th><th scope="col">Original</th><th scope="col">Replay</th></tr></thead>
      <tbody>{w.tiers.map(t=><tr className="border-t border-dirt" key={t.label}><th className="py-2 font-normal" scope="row">{t.label}</th>{['stored','replay'].map(k=><td key={k}>{t[k][1].toLocaleString('en-US')} / {t[k][0].toLocaleString('en-US')}</td>)}</tr>)}</tbody></table>
      <p className="text-sm">For {w.eligibleFullLookbackDates} of {w.possibleOutcomeDates} observation dates, every listed final in the observation and lookback period had a completed ingestion record. These counts document the comparison. They cannot establish a qualified season-wide appearance rate.</p>
    </div>)}
    <a className={linkStyle} href="/trust-evidence/usage-review.json">Inspect the validation comparison</a>
  </section>
}
