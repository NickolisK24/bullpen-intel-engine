import './gameLogDetail.css'
import { useState } from 'react'
import AppearanceFilters, { Select } from './AppearanceFilters'
import { Locations, Type, pitchColor } from './GameLogTables'
import { useFetch } from '../../hooks/useFetch'
import { getPitcherArsenal } from '../../utils/api'
import { ErrorState, LoadingPane } from '../UI'

const keys = [
  'Season',
  'Competition',
  'Scope',
  'Club',
  'From',
  'Through',
  'Recent',
  'Compare',
  'Type',
  'Count',
  'Before',
  'Stance',
]
const panel = 'card min-w-0 p-3 sm:p-4'
const title = 'font-display text-xl text-chalk100'
const note = 'text-xs leading-relaxed text-chalk300'
const number = (v, digits = 1) =>
  Number.isFinite(v) ? v.toLocaleString('en-US', { maximumFractionDigits: digits }) : '—'
const pct = (v) => (v == null ? '—' : number(v) + '%')
const options = (arr) => arr.map((v) => [v, v])

function Table({ label, headers, rows }) {
  return (
    <div role="region" aria-label={label + ' columns'} tabIndex={0} className="gl-table-wrap">
      <table className="gl-table w-full" aria-label={label}>
        <thead>
          <tr>
            {headers.map((h) => (
              <th scope="col" key={h}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([id, name, ...cells]) => (
            <tr key={id}>
              <th scope="row">{name}</th>
              {cells.map((c, i) => (
                <td key={i}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
function Stat({ label, value, detail }) {
  return (
    <div className={panel}>
      <div className={note}>{label}</div>
      <strong className="block text-2xl font-display text-chalk100">{value}</strong>
      <div className={note}>{detail}</div>
    </div>
  )
}
function LocationDetail({ pitcherId, params, data, restart }) {
  const [selected, setSelected] = useState(0)
  const req = useFetch(
    (opts) =>
      getPitcherArsenal(
        pitcherId,
        { ...params, section: 'locations', selection_id: data.selection_id },
        opts,
      ),
    [pitcherId, data.selection_id],
  )
  if (req.loading) return <LoadingPane message="Loading paired locations…" />
  if (req.error)
    return (
      <ErrorState
        message={req.error.includes('409') ? 'Pitch evidence changed. Refresh the selection.' : req.error}
        onRetry={req.error.includes('409') ? restart : req.refetch}
      />
    )
  const points = req.data?.points || []
  const point = points[selected]
  const bounds = Number.isFinite(point?.zone_top) && Number.isFinite(point?.zone_bottom)
  const floor = Math.min(0, point?.zone_bottom ?? 0)
  const ceiling = Math.max(5, point?.zone_top ?? 5)
  const heightY = (ft) => 110 - 100 * (ft-floor)/(ceiling-floor)
  return (
    <div className="arsenal-enlarged">
      <Locations
        pitches={points.map((p, i) => ({
          plate_x: p.x,
          plate_z: p.z,
          pitch_type_code: p.kind,
          at_bat_index: i,
          play_event_index: 0,
        }))}
        caption={`Catcher’s view · ${points.length} of ${number(data.paired_locations)} paired locations · feet. Up to 240 pitches, sampled deterministically.`}
      />
      {points.length > 0 && <details>
        <summary className="cursor-pointer text-sm text-amber">Batter-specific zone and spin axis</summary>
        <Select label="Sampled observation" value={String(selected)}
          options={points.map((p,i) => [String(i), (i+1) + ' · ' + (p.kind || 'Unclassified')])}
          onChange={(v) => setSelected(Number(v))} />
        {bounds ? <figure className="my-2">
          <svg width="230" height="124" viewBox="0 0 230 124" role="img"
              aria-label={`Batter zone from ${point.zone_bottom} to ${point.zone_top} feet`}>
            <line x1="42" x2="42" y1="10" y2="110" stroke="#526276"/>
            {[floor,ceiling].map(ft => <text key={ft} x="3" y={heightY(ft)+4} fill="currentColor" fontSize="11">{number(ft)} ft</text>)}
            <path d={`M38 ${heightY(point.zone_top)} h12 M44 ${heightY(point.zone_top)} V${heightY(point.zone_bottom)} M38 ${heightY(point.zone_bottom)} h12`} fill="none" stroke="currentColor"/>
            <text x="60" y={heightY(point.zone_top)+4} fill="currentColor">{number(point.zone_top,2)} ft · upper</text>
            <text x="60" y={heightY(point.zone_bottom)+4} fill="currentColor">{number(point.zone_bottom,2)} ft · lower</text>
          </svg>
          <figcaption className={note}>Savant batter limits · {Number(point.game_date.slice(0,4)) >= 2026 ? 'ABS-defined' : 'operator-set'}</figcaption>
        </figure> : <p className={note}>Paired batter limits unavailable for this throw.</p>}
        <p className={note}>Savant spin axis · {point?.spin_axis == null ? 'unavailable' : number(point.spin_axis) + '°'}</p>
      </details>}
      <details>
        <summary className="cursor-pointer text-sm text-amber">Location values</summary>
        <div className="max-h-64 overflow-auto">
          <Table
            label="Plate coordinates"
            headers={['Pitch', 'Horizontal (ft)', 'Height (ft)']}
            rows={points.map((p, i) => [i, p.kind ?? 'Unclassified', number(p.x, 2), number(p.z, 2)])}
          />
        </div>
      </details>
    </div>
  )
}

function LocationMap({ data }) {
  const cells = data.location_cells,
    peak = Math.max(1, ...cells.map((c) => c.pitches))
  const plotted = cells.reduce((sum, c) => sum + c.pitches, 0)
  return (
    <figure className="mx-auto max-w-sm">
      <svg
        viewBox="0 0 300 235"
        className="w-full"
        role="img"
        aria-label={`Plate locations in feet, catcher’s view. ${plotted} paired observations in half-foot cells.`}
      >
        {[-1, 0, 1, 2, 3, 4, 5, 6].map((t) => (
          <g key={t}>
            <line x1="54" x2="246" y1={195 - (t + 1) * 24} y2={195 - (t + 1) * 24} stroke="#354454" />
            <text x="46" y={199 - (t + 1) * 24} textAnchor="end" fill="#acb8c8" fontSize="10">
              {t}
            </text>
          </g>
        ))}
        {[-3, -2, -1, 0, 1, 2, 3].map((t) => (
          <g key={t}>
            <line x1={150 + t * 32} x2={150 + t * 32} y1="27" y2="195" stroke="#354454" />
            <text x={150 + t * 32} y="211" textAnchor="middle" fill="#acb8c8" fontSize="10">
              {t}
            </text>
          </g>
        ))}
        {cells.map((c) => (
          <rect
            key={c.x + '/' + c.z}
            x={150 + c.x * 32}
            y={195 - (c.z + 1.5) * 24}
            width="15"
            height="11"
            rx="2"
            fill={pitchColor(c.leading_type)}
            opacity={0.22 + 0.78 * Math.sqrt(c.pitches / peak)}
          >
            <title>
              {c.pitches} pitches · {c.leading_type ?? 'Unclassified'} leads
            </title>
          </rect>
        ))}
        <text x="150" y="230" textAnchor="middle" fill="#acb8c8" fontSize="10">
          Horizontal position (ft)
        </text>
        <text x="54" y="16" fill="#acb8c8" fontSize="10">
          Height (ft)
        </text>
      </svg>
      <figcaption className={note}>
        Half-foot cells show the most frequent type. Brighter cells contain more pitches. {number(plotted)} in
        view · {number(data.paired_locations - plotted)} outside.
      </figcaption>
    </figure>
  )
}
function Trends({ data }) {
  const [metric, setMetric] = useState('mph')
  const units = { mph: 'mph', rpm: 'rpm', extension: 'ft', pitches: 'pitches', usage: '%' }
  const rows = data.months,
    values = rows.map((r) => r[metric]).filter(Number.isFinite)
  const months = [...new Set(rows.map((r) => r.month))]
  const lo = Math.floor(Math.min(...values)),
    hi = Math.max(lo + 1, Math.ceil(Math.max(...values)))
  const y = (v) => 118 - (88 * (v - lo)) / (hi - lo)
  const monthNumbers = months.map((month) => Number(month.slice(0, 4)) * 12 + Number(month.slice(5)))
  const x = (i) =>
    months.length === 1
      ? 220
      : 50 + (350 * (monthNumbers[i] - monthNumbers[0])) / (monthNumbers.at(-1) - monthNumbers[0])
  return (
    <section className={panel}>
      <h3 className={title}>Monthly pitch trends</h3>
      <Select
        label="Trend measurement"
        value={metric}
        onChange={setMetric}
        options={Object.entries({
          mph: 'Measured velocity',
          rpm: 'Spin rate',
          extension: 'Extension',
          pitches: 'Pitch count',
          usage: 'Pitch usage',
        })}
      />
      {values.length > 0 ? (
        <svg
          className="w-full"
          viewBox="0 0 438 153"
          role="img"
          aria-label={'Monthly observations by pitch type in ' + units[metric]}
        >
          <text x="48" y="18" fill="#acb8c8" fontSize="11">
            {units[metric]}
          </text>
          {[lo, (hi + lo) / 2, hi].map((t) => (
            <g key={t}>
              <line x1="48" x2="412" y1={y(t)} y2={y(t)} stroke="#354454" />
              <text x="42" y={y(t) + 4} textAnchor="end" fill="#acb8c8" fontSize="11">
                {number(t)}
              </text>
            </g>
          ))}
          {months.map((m, i) => (
            <text key={m} x={x(i)} y={137 + (i % 2) * 12} textAnchor="middle" fill="#acb8c8" fontSize="10">
              {new Date(m + '-01T12:00:00Z').toLocaleDateString('en-US', {
                month: 'short',
                year: '2-digit',
                timeZone: 'UTC',
              })}
            </text>
          ))}
          {rows
            .filter((r) => r[metric] != null)
            .map((r) => (
              <circle
                key={r.month + '/' + r.kind}
                cx={x(months.indexOf(r.month))}
                cy={y(r[metric])}
                r="4"
                fill={pitchColor(r.kind)}
              >
                <title>
                  {r.month} · {r.kind ?? 'Unclassified'} · {number(r[metric])} {units[metric]}
                </title>
              </circle>
            ))}
        </svg>
      ) : (
        <p className={note}>No qualified values for this measurement.</p>
      )}
      <details>
        <summary className="cursor-pointer text-sm text-amber">Monthly values and samples</summary>
        <Table
          label="Monthly observations"
          headers={['Month', 'Type', units[metric], 'Measured / pitches']}
          rows={rows.map((r) => [
            r.month + '/' + r.kind,
            r.month,
            <Type code={r.kind} />,
            number(r[metric]),
            r[
              {
                mph: 'speed_n',
                rpm: 'spin_n',
                extension: 'extension_n',
                pitches: 'pitches',
                usage: 'pitches',
              }[metric]
            ] +
              ' / ' +
              r.pitches,
          ])}
        />
      </details>
    </section>
  )
}
function Read({ pitcherId, params, view, change }) {
  const requestKey = JSON.stringify([pitcherId, params])
  const req = useFetch(
    async (opts) => ({ ...(await getPitcherArsenal(pitcherId, params, opts)), requestKey }),
    [requestKey],
  )
  const [showLocations, setShowLocations] = useState(false)
  const [expanded, setExpanded] = useState(false)
  if (!req.data && !req.error) return <LoadingPane message="Reading qualified pitches…" />
  if (req.error) return <ErrorState message={req.error} onRetry={req.refetch} />
  const d = req.data,
    c = d.coverage,
    s = d.summary,
    rows = d.types_summary,
    first = rows[0]
  const tied = rows.length > 1 && rows[1].pitches === first.pitches
  const unknownSelection =
    (view.Type && !d.types.includes(view.Type)) || (view.Count && !d.counts.includes(view.Count))
  const metrics = {
    strike: 'Strike',
    swing: 'Swing',
    whiff: 'Whiff',
    called_strike: 'Called strike',
    csw: 'CSW',
    contact: 'Contact',
    chase: 'Chase', zone_contact: 'In-zone contact', outside_contact: 'Out-of-zone contact', hard_hit: 'Hard hit',
  }
  return (
    <div className="space-y-2">
      <div className={panel + ' grid grid-cols-2 gap-2 text-xs text-chalk300 lg:grid-cols-4'}>
        <Select
          label="Recent appearances"
          value={view.Recent}
          options={[['', 'Full selection'], ...options(['5', '10', '20'])]}
          onChange={(v) => change('Recent', v, ['Count', 'Type'])}
        />
        <Select
          label="Compare with last"
          value={view.Compare || '5'}
          options={[
            ...['5', '10', '20'].map((v) => [v, v + ' outings']),
            ...[7, 14, 30].map((n) => ['days' + n, n + ' days']),
          ]}
          onChange={(v) => change('Compare', v)}
        />
        <Select
          label="Pitch type"
          value={view.Type}
          options={[['', 'All types'], ...options(d.types)]}
          onChange={(v) => change('Type', v)}
        />
        {(d.stances?.length > 0 || view.Stance) && <Select label="Batter stance" value={view.Stance}
          options={[['','Both sides'], ...options(d.stances || [])]} onChange={(v)=>change('Stance',v)} />}
        {(d.before_counts?.length > 0 || view.Before) && <Select label="Count before pitch" value={view.Before}
          options={[['','All counts'], ...options(d.before_counts || [])]} onChange={(v)=>change('Before',v)} />}
        <Select
          label="Count after pitch"
          value={view.Count}
          options={[['', 'All counts'], ...options(d.counts)]}
          onChange={(v) => change('Count', v)}
        />
      </div>
      {req.loading || d.requestKey !== requestKey ? (
        <LoadingPane message="Reading qualified pitches…" />
      ) : (
        <>
          {unknownSelection && (
            <p role="status" className={panel}>
              No recorded evidence for the requested pitch type or count.
            </p>
          )}
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            <Stat
              label="Qualified pitches"
              value={number(s.pitches)}
              detail={number(c.complete_sequences) + ' / ' + number(c.appearances) + ' complete outings'}
            />
            <Stat
              label={view.Type ? 'Selected pitch' : 'Primary recorded pitch'}
              value={d.mix_unknown ? '—' : tied ? 'Tied' : first?.kind || '—'}
              detail={
                tied
                  ? 'Multiple types share the highest count'
                  : (first?.label ? first.label + ' · ' : '') + pct(first?.usage)
              }
            />
            <Stat
              label="Measured velocity"
              value={s.mph == null ? '—' : number(s.mph) + ' mph'}
              detail={number(s.speed_n) + ' measured · ' + number(s.low) + '–' + number(s.high) + ' mph'}
            />
            <Stat
              label="Recorded pitch types"
              value={rows.filter((r) => r.kind).length}
              detail={number(d.unclassified) + ' unclassified in appearance selection'}
            />
          </div>
          {s.pitches > 0 && (
            <>
              <div className="grid items-start gap-2 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                <section className={panel}>
                  <h3 className={title}>Pitch composition</h3>
                  <p className={note}>
                    Selected period vs.{' '}
                    {view.Compare?.startsWith('days')
                      ? 'last ' + view.Compare.slice(4) + ' days'
                      : 'recent outings'}{' '}
                    ({d.recent_appearances} outings) · {number(d.mix_denominator)} and{' '}
                    {number(d.recent_denominator)} qualified throws
                  </p>
                  {d.mix_unknown ? (
                    <p className={note}>{d.mix_unknown} throws lack classification. Usage withheld.</p>
                  ) : (
                    <div aria-hidden="true" className="my-3 flex h-3 overflow-hidden rounded bg-field">
                      {rows.map((r) => (
                        <span
                          key={r.kind ?? 'unknown'}
                          style={{
                            width: (100 * r.pitches) / d.mix_denominator + '%',
                            background: pitchColor(r.kind),
                          }}
                        />
                      ))}
                    </div>
                  )}
                  <Table
                    label="Pitch composition"
                    headers={['Pitch', 'Count', 'Usage', 'Recent', 'Change (pp)']}
                    rows={rows.map((r) => [
                      r.kind ?? 'unknown',
                      <Type code={r.kind} />,
                      r.pitches,
                      pct(r.usage),
                      pct(r.recent_usage),
                      number(r.usage_change_pp),
                    ])}
                  />
                </section>
                <Trends data={d} />
              </div>
              <section className={panel}>
                <div className="flex items-center justify-between gap-2">
                  <h3 className={title}>Pitch characteristics</h3>
                  <button
                    className="text-sm text-amber min-h-10"
                    aria-expanded={expanded}
                    onClick={() => setExpanded(!expanded)}
                  >
                    {expanded ? 'Fewer columns' : 'More columns'}
                  </button>
                </div>
                <Table
                  label="Pitch characteristics"
                  headers={[
                    'Type',
                    'Measured mph',
                    'Speed sample',
                    'Spin (rpm)',
                    'Extension (ft)',
                    ...(expanded
                      ? [
                          'Min mph',
                          'Max mph',
                          'Recent mph',
                          'Recent speed sample',
                          'Spin sample',
                          'Extension sample', 'Release height (ft · n)', 'Release side (ft · n)',
                        ]
                      : []),
                  ]}
                  rows={rows.map((r) => [
                    r.kind ?? 'unknown',
                    <Type code={r.kind} />,
                    number(r.mph),
                    r.speed_n + '/' + r.pitches,
                    number(r.rpm, 0),
                    number(r.extension, 2),
                    ...(expanded
                      ? [
                          number(r.low),
                          number(r.high),
                          number(r.recent_mph),
                          r.recent_speed_n + '/' + r.recent,
                          r.spin_n + '/' + r.pitches,
                          r.extension_n + '/' + r.pitches,
                          number(r.height_ft,2) + ' · ' + number(r.height_n), number(r.side_ft,2) + ' · ' + number(r.side_n),
                        ]
                      : []),
                  ])}
                />
                {d.axis_bins?.length > 0 && <details>
                  <summary className="cursor-pointer text-sm text-amber">Spin-axis distribution</summary>
                  <Table label="Native spin axis" headers={['Pitch','Axis (degrees)','Measured throws']}
                    rows={d.axis_bins.map(b=>[b.kind+'/'+b.lower_deg,<Type code={b.kind}/>,b.lower_deg+'–<'+(Number(b.lower_deg)+30),b.n])} />
                </details>}
                <details>
                  <summary className="cursor-pointer text-sm text-amber">Velocity distribution</summary>
                  <div className="mt-2 grid gap-1">
                    {d.distribution.map((r) => (
                      <div
                        key={r.lower}
                        className="grid grid-cols-[7rem_1fr_3rem] items-center gap-2 text-xs"
                      >
                        <span>
                          {r.lower}–&lt;{r.lower + 2} mph
                        </span>
                        <span
                          className="h-2 rounded bg-amber"
                          style={{
                            width:
                              (100 * r.pitches) / Math.max(...d.distribution.map((x) => x.pitches)) + '%',
                          }}
                        />
                        <span>{r.pitches}</span>
                      </div>
                    ))}
                  </div>
                </details>
              </section>
              <div className="grid items-start gap-2 lg:grid-cols-2">
                {' '}
                <section className={panel}>
                  <div className="flex flex-wrap justify-between gap-2">
                    <div>
                      <h3 className={title}>Plate location</h3>
                      <p className={note}>{number(d.paired_locations)} paired coordinates · catcher’s view</p>
                    </div>
                    {d.paired_locations > 0 && (
                      <button
                        type="button"
                        className="min-h-10 text-sm text-amber"
                        aria-expanded={showLocations}
                        onClick={() => setShowLocations(!showLocations)}
                      >
                        {showLocations ? 'Close plot' : 'Expand location plot'}
                      </button>
                    )}
                  </div>
                  {!showLocations && d.paired_locations > 0 && <LocationMap data={d} />}
                  {showLocations && (
                    <LocationDetail pitcherId={pitcherId} params={params} data={d} restart={req.refetch} />
                  )}
                </section>
                <div className="grid min-w-0 gap-2">
                  <section className={panel}>
                    <h3 className={title}>Observed pitch outcomes</h3>
                    <p className={note}>
                      {number(d.outcomes.thrown)} throws with matched daily evidence · {d.outcomes.unknown}{' '}
                      unresolved calls
                    </p>
                    {d.outcomes.thrown > 0 ? (
                      <Table
                        label="Matched pitch outcomes"
                        headers={['Measure', 'Rate', 'Count / eligible']}
                        rows={Object.entries(d.outcomes.metrics).map(([k, m]) => [
                          k,
                          metrics[k],
                          pct(m.percent),
                          m.numerator + ' / ' + m.denominator + (m.unresolved ? ' · ' + m.unresolved + ' unresolved' : ''),
                        ])}
                      />
                    ) : (
                      <p className={note}>No matched daily call evidence for this selection.</p>
                    )}
                  </section>
                  <section className={panel}>
                    <h3 className={title}>Batted-ball measurements</h3>
                    <p className={note}>Official in-play throws · {number(d.batted.in_play)} eligible</p>
                    <Table
                      label="Batted-ball measurements"
                      headers={['Measure', 'Value', 'Sample']}
                      rows={[
                        [1, 'Exit velocity (mph)', number(d.batted.exit_mph), d.batted.exit_n],
                        [2, 'Launch angle (°)', number(d.batted.launch_degrees), d.batted.angle_n],
                        ...(d.batted.classified_balls != null ? [[3, 'Barrels (%)', number(d.batted.barrel_percent), d.batted.barrels+' / '+d.batted.classified_balls+' classified']] : []),
                      ]}
                    />
                    <details>
                      <summary className="cursor-pointer text-sm text-amber">
                        Batted-ball trajectories
                      </summary>
                      <Table
                        label="In-play trajectories"
                        headers={['Recorded trajectory', 'Pitches']}
                        rows={Object.entries(d.trajectories ?? {}).map(([name, n]) => [name, name, n])}
                      />
                    </details>
                    <details>
                      <summary className="cursor-pointer text-sm text-amber">Pitch use by inning</summary>
                      <Table
                        label="Usage by inning"
                        headers={['Inning', 'Pitch', 'Count']}
                        rows={d.innings.map((r) => [
                          r.inning + '/' + r.kind,
                          r.inning ?? 'Unknown',
                          <Type code={r.kind} />,
                          r.pitches,
                        ])}
                      />
                    </details>
                  </section>
                </div>
              </div>
            </>
          )}
          {!s.pitches && <p className={panel}>No qualified throws match these filters.</p>}
          <details className={panel}>
            <summary className="cursor-pointer text-amber">Coverage and methodology</summary>
            <div className={'mt-2 space-y-2 ' + note}>
              <p>
                {c.first || '—'} to {c.last || '—'}. The selected appearances record{' '}
                {number(c.official_pitches)} official pitches across {number(c.official_known)} known totals.{' '}
                {number(c.qualified_pitches)} pitches reconcile.{' '}
                {number(c.appearances - c.complete_sequences)} appearances lack a complete pitch sequence.
              </p>
              <p>
                Usage includes every qualified throw in its denominator. An unknown classification withholds
                the mix percentage. Recent comparisons use the selected outing or calendar window, including
                outings without pitch detail. Velocity and batted-ball means describe measured observations.
                Spin and extension means require complete pitch-type input.
              </p>
              <p>
                These are recorded MLB game facts under the current method. Daily Savant agreement qualifies
                the matched-call sample. Cross-provider exceptions in the pitch sample cover{' '}
                {d.classification_exceptions} classifications and {d.speed_exceptions} speeds. Matched outcome
                rates exclude automatic calls. Whiff and contact use swings. Strike, swing, called strike and
                CSW use thrown pitches. A zero denominator leaves the rate undefined.
              </p>
              {d.tracking_coverage && <Table label="Savant input coverage before pitch filters"
                headers={['Measurement','Known / qualified throws']}
                rows={Object.entries({projected:'Projected throws',stance:'Batter stance',before_count:'Before-count',
                  zone:'Savant zone',paired_bounds:'Paired batter limits',spin_axis:'Native spin axis',
                  release_height:'Release height',release_side:'Release side'}).map(([key,label]) =>
                    [key,label,number(d.tracking_coverage[key]) + ' / ' + number(d.tracking_coverage.throws)])} />}
              <p>
                {number(d.projected_pitches ?? 0)} selected throws carry pitch-specific Savant evidence.
                Stance and before-count come from the matched throw. Zone contact uses swings in the
                corresponding Savant zone. Chase uses outside pitches. Hard hit uses in-play throws and
                the 95 mph threshold. Missing required inputs withhold the full rate. Release positions
                are measured in feet from the catcher’s perspective. Normalized horizontal movement, arm-side movement,
                gravity-inclusive vertical break and induced vertical break remain unavailable.
              </p>
            </div>
          </details>
        </>
      )}
    </div>
  )
}
function Content({ pitcherId, query, view, change, reset }) {
  const { sort, venue, opponent_id, ...population } = query
  if (
    (view.Count && !/^[0-4]-[0-3]$/.test(view.Count)) ||
    (view.Before && !/^[0-3]-[0-2]$/.test(view.Before)) ||
    (view.Stance && !['L','R'].includes(view.Stance)) ||
    (view.Type && !/^[A-Z0-9]{1,12}$/.test(view.Type)) ||
    (view.Recent && !['5', '10', '20'].includes(view.Recent)) ||
    (view.Compare && !['5', '10', '20', 'days7', 'days14', 'days30'].includes(view.Compare))
  )
    return (
      <p className={panel}>
        Unsupported Arsenal filters. <button onClick={reset}>Reset filters</button>
      </p>
    )
  const params = {
    ...population,
    recent: view.Recent,
    compare: view.Compare || '5',
    type: view.Type,
    count_after: view.Count,
    count_before: view.Before, stance: view.Stance,
  }
  return <Read {...{ pitcherId, params, view, change }} />
}
export default function PitcherArsenal({ pitcherId }) {
  return (
    <AppearanceFilters pitcherId={pitcherId} prefix="ars" title="Arsenal" keys={keys} Content={Content} />
  )
}
