const pitchColors = {
  FC: '#78c4ff',
  CU: '#c5a1ff',
  SI: '#f6b66c',
  FF: '#ffd873',
  CH: '#65dbc3',
  SL: '#ff9394',
  ST: '#d3de80',
  FS: '#88d4da',
  KC: '#deabdb',
  KN: '#93d59c',
}
export const pitchColor = (type) => pitchColors[type] ?? '#b1bac5'
const value = (v) => v ?? '—'
const speed = (v) => value(v?.toFixed(1))

export function Type({ code }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <i
        aria-hidden="true"
        className="inline-block h-2 w-2 rounded-full"
        style={{ backgroundColor: pitchColor(code) }}
      />
      {code ?? 'Unclassified'}
    </span>
  )
}

function StatTable({ title, headers, children }) {
  return (
    <div className="gl-table-wrap" tabIndex={0} role="region" aria-label={title + ' rows'}>
      <table className="gl-table" aria-label={title}>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

export function PitchMix({ groups }) {
  return (
    <section className="gl-module">
      <h5>Pitch mix</h5>
      <div className="my-2 flex h-2 gap-px overflow-hidden rounded" aria-hidden="true">
        {groups.map((g) => (
          <span key={g.type} style={{ flex: g.pitches, backgroundColor: pitchColor(g.type) }} />
        ))}
      </div>
      <StatTable title="Pitch composition" headers={['Type', 'Pitches', 'Usage', 'Avg mph', 'Measured']}>
        {groups.map((g) => (
          <tr key={g.type}>
            <th scope="row">
              <Type code={g.type} />
            </th>
            <td>{g.pitches}</td>
            <td>{value(g.usage)}%</td>
            <td>{speed(g.mph)}</td>
            <td>
              {g.measured}/{g.pitches}
            </td>
          </tr>
        ))}
      </StatTable>
    </section>
  )
}

export function Locations({ pitches, caption }) {
  const located = pitches.filter((p) => Number.isFinite(p.plate_x) && Number.isFinite(p.plate_z))
  if (!located.length) return <p className="gl-module">No paired plate-location measurements.</p>
  const half = Math.max(2, Math.ceil(Math.max(...located.map((p) => Math.abs(p.plate_x)))))
  const low = Math.min(0, Math.floor(Math.min(...located.map((p) => p.plate_z))))
  const high = Math.max(5, Math.ceil(Math.max(...located.map((p) => p.plate_z))))
  const step = Math.max(1, Math.ceil((high - low) / 6))
  const top = low + Math.ceil((high - low) / step) * step
  const ys = Array.from({ length: 1 + (top - low) / step }, (_, i) => low + i * step)
  const xs = [-half, -half / 2, 0, half / 2, half]
  return (
    <figure className="gl-module">
      <figcaption>
        <h5>Plate location</h5>
        <p className="text-xs text-chalk300">
          {caption ?? `${located.length}/${pitches.length} paired observations`}
        </p>
      </figcaption>
      <div className="gl-chart" aria-hidden="true">
        <div className="mb-2 text-xs text-chalk300">Height (ft)</div>
        <div className="gl-plot">
          {ys.map((y) => (
            <div key={y} className="gl-y-grid" style={{ bottom: (100 * (y - low)) / (top - low) + '%' }}>
              <span>{y}</span>
            </div>
          ))}
          {xs.map((x) => (
            <div key={x} className="gl-x-grid" style={{ left: 50 + (50 * x) / half + '%' }}>
              <span>{x}</span>
            </div>
          ))}
          {located.map((p) => (
            <i
              key={p.at_bat_index + '-' + p.play_event_index}
              title={p.pitch_type_code ?? 'Unclassified'}
              className="gl-marker"
              style={{
                background: pitchColor(p.pitch_type_code),
                left: 50 + (50 * p.plate_x) / half + '%',
                bottom: (100 * (p.plate_z - low)) / (top - low) + '%',
              }}
            />
          ))}
        </div>
        <div className="mt-6 text-center text-xs text-chalk300">Horizontal location (ft)</div>
      </div>
      <div className="mt-2 flex flex-wrap justify-center gap-x-3 text-xs">
        {[...new Set(located.map((p) => p.pitch_type_code))].map((code) => (
          <Type key={code} code={code} />
        ))}
      </div>
    </figure>
  )
}

export function PitchSequence({ items }) {
  return (
    <div className="gl-pitch-grid">
      <Locations pitches={items} />
      <section className="gl-module">
        <h5>Pitch sequence</h5>
        <StatTable
          title="Pitch sequence"
          headers={['PA', 'Pitch', 'Type', 'mph', 'Count after', 'Outcome', 'X (ft)', 'Z (ft)']}
        >
          {items.map((p) => (
            <tr key={p.at_bat_index + '-' + p.play_event_index}>
              <th scope="row">{p.at_bat_index + 1}</th>
              <td>{value(p.pitch_number)}</td>
              <td>
                <Type code={p.pitch_type_code} />
              </td>
              <td>{speed(p.mph)}</td>
              <td>
                {value(p.balls_after_pitch)}–{value(p.strikes_after_pitch)}
              </td>
              <td className="gl-text">{p.call_description ?? 'Unknown call'}</td>
              <td>{value(p.plate_x?.toFixed(2))}</td>
              <td>{value(p.plate_z?.toFixed(2))}</td>
            </tr>
          ))}
        </StatTable>
      </section>
    </div>
  )
}

export function BatterSequence({ items }) {
  return (
    <section className="gl-module">
      <h5>Batter sequence</h5>
      <StatTable
        title="Batter sequence"
        headers={['PA', 'Batter MLB ID', 'Inning', 'Outcome', 'Pitches observed', 'Outs at event']}
      >
        {items.map((p) => (
          <tr key={p.event_index}>
            <th scope="row">
              {p.at_bat_index + 1}
              {p.begins_stint && (
                <small className="block whitespace-nowrap font-body text-chalk300">Start of stint</small>
              )}
            </th>
            <td>{p.batter_mlb_id}</td>
            <td>
              {p.half_inning} {value(p.inning)}
            </td>
            <td className="gl-text">{p.event_type_code?.replaceAll('_', ' ') ?? 'Unknown outcome'}</td>
            <td>{value(p.observed_pitches)}</td>
            <td>{value(p.outs_at_event)}</td>
          </tr>
        ))}
      </StatTable>
    </section>
  )
}
