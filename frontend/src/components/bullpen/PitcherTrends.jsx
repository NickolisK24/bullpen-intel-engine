function Chart({ title, caption, rows, empty }) {
  const known = rows.filter(row => Number.isFinite(row.value))
  const max = Math.max(1, ...known.map(row => row.value))
  return (
    <figure className="min-w-0">
      <figcaption className="font-display text-base text-chalk100">{title}</figcaption>
      {caption && <p className="mt-1 text-xs text-chalk400">{caption}</p>}
      {rows.length ? (
        <ul className="mt-3 space-y-2">
          {rows.map(({ label, value }, index) => (
            <li key={index} className="grid grid-cols-[minmax(6rem,1fr)_1fr_auto] items-center gap-2 font-mono text-xs">
              <span className="text-chalk300">{label}</span>
              <span aria-hidden="true" className="h-1.5 bg-field">
                {Number.isFinite(value) && <span className="block h-full bg-amber" style={{ width: `${100 * value / max}%` }} />}
              </span>
              <span>{value ?? 'Unknown'}</span>
            </li>
          ))}
        </ul>
      ) : <p className="mt-2 text-sm text-chalk400">{empty}</p>}
    </figure>
  )
}

export function WorkloadChart({ work }) {
  const outings = work?.workload_series || []
  const maximum = Math.max(1, ...outings.map(outing => Number.isFinite(outing.pitches) ? outing.pitches : 0))
  return <figure>
    <figcaption className="font-display text-xl tracking-wide text-chalk100">30-day workload</figcaption>
    {work?.data_through && <p className="mt-1 text-xs text-chalk400">Pitches per recorded outing through {work.data_through}</p>}
    {outings.length ? <ol className="mt-5 grid gap-x-2 gap-y-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(3rem, 1fr))' }}>
      {outings.map((outing, index) => <li key={outing.game_pk ?? index} className="min-w-0 text-center font-mono text-[11px]">
        <div className="flex h-28 flex-col items-center justify-end border-b border-line-default bg-gradient-to-t from-chalk/50">
          <span className="mb-1 text-chalk200">{outing.pitches ?? 'Unknown'}</span>
          {Number.isFinite(outing.pitches) && <span aria-hidden="true" className="w-1/2 max-w-12 rounded-t-sm bg-signal"
            style={{ height: `${80 * outing.pitches / maximum}%` }} />}
        </div>
        <time dateTime={outing.date} className="mt-2 block text-chalk300">{outing.date?.slice(5)}</time>
        <span className="text-chalk400">{outing.opponent}</span>
      </li>)}
    </ol> : <p className="mt-3 text-sm text-chalk400">{work?.absence_sentence || 'Outing pitch counts unavailable.'}</p>}
  </figure>
}

export default function PitcherTrends({ deployment, pitches }) {
  const context = deployment?.context
  const entries = context?.entry_inning
  const leverage = context?.leverage
  const distribution = []
  if (entries?.known_appearances > 0) {
    for (const item of entries.by_inning || []) distribution.push({ label: `Inning ${item.inning}`, value: item.appearances })
  }
  if (leverage?.known_appearances > 0) {
    for (const key of ['low', 'middle', 'high']) distribution.push({ label: `${key} leverage`, value: leverage[key] })
  }
  const pitchRows = (pitches?.months || []).flatMap(month => month.types.length
    ? month.types.map(type => ({
      label: `${month.month} · ${type.type} · ${type.pitches} pitches (${type.mix_percent}%)`,
      value: type.mean_mph,
    }))
    : [{ label: `${month.month} · ${month.verified_outings}/${month.outings} verified outings`, value: null }])
  const movement = deployment?.movement
  const movementRows = []
  for (const window of [movement?.prior_window, movement?.recent_window]) {
    if (!window) continue
    for (const [signal, label, count, known] of [
      ['eighth_or_later_entry', '8th or later', 'eighth_or_later_appearances', 'known_entry_appearances'],
      ['high_recorded_leverage', 'high leverage', 'high_leverage_appearances', 'known_leverage_appearances'],
    ]) {
      if (movement.signals?.some(item => item.name === signal && item.status === 'complete')) {
        movementRows.push({ label: `${window.start_date}–${window.through_date} · ${label} (of ${window[known]})`, value: window[count] })
      }
    }
  }
  return (
    <section aria-label="Pitcher trends" className="card grid min-w-0 gap-5 p-4 sm:p-5 lg:grid-cols-3">
      <Chart title="Season velocity and pitch mix" rows={pitchRows}
        caption={pitches && `Mean release speed (mph) and pitch share in recorded regular-season relief outings through ${pitches.through}. Source: MLB final play-by-play.`}
        empty="No verified season pitch measurements available." />
      <Chart title="Inning and leverage usage" caption={deployment && `14 days through ${deployment.through}. Known entry innings: ${entries?.known_appearances ?? 'unknown'} of ${entries?.appearances ?? 'unknown'}. Known leverage: ${leverage?.known_appearances ?? 'unknown'} of ${leverage?.appearances ?? 'unknown'}.`}
        rows={distribution} empty="Published inning and leverage evidence unavailable." />
      <Chart title="Observed deployment movement" caption={movement?.public_label}
        rows={movementRows} empty="Two comparable published seven-day windows are unavailable." />
    </section>
  )
}
