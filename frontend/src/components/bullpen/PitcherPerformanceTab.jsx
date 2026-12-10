import { useId } from 'react'
import AppearanceFilters, { Select } from './AppearanceFilters'
import { getPitcherPerformance } from '../../utils/api'
import { useFetch } from '../../hooks/useFetch'
import { ErrorState, LoadingPane } from '../UI'

const rates = {
  whip: 'WHIP',
  era: 'ERA',
  k_percent: 'K%',
  bb_percent: 'BB%',
  k_bb_percent: 'K−BB%',
  k9: 'K/9',
  bb9: 'BB/9',
  hr9: 'HR/9',
}
const fields = {
  outs: 'Recorded outs',
  pitches: 'Pitches',
  batters_faced: 'Batters faced',
  hits: 'Hits',
  runs: 'Runs',
  earned_runs: 'Earned runs',
  home_runs: 'Home runs',
  walks: 'Walks',
  hit_batters: 'Hit batters',
  strikeouts: 'Strikeouts',
  wild_pitches: 'Wild pitches',
  save: 'Saves',
  hold: 'Holds',
  blown_save: 'Blown saves',
}
const windows = {
  last5: 'Last 5 outings',
  last10: 'Last 10 outings',
  last20: 'Last 20 outings',
  days7: 'Last 7 days',
  days14: 'Last 14 days',
  days30: 'Last 30 days',
}
const splits = {
  venue: 'Home / away',
  club: 'Club at appearance',
  opponent: 'Opponent',
  competition: 'Competition',
  role: 'Appearance role',
}
const keys = [
  'Season',
  'Competition',
  'Scope',
  'Club',
  'From',
  'Through',
  'Comparison',
  'Metric',
  'Rolling',
  'Split',
]
const card = 'card min-w-0 p-3 sm:p-4'
const title = 'font-display text-xl text-chalk100'
const note = 'text-xs leading-relaxed text-chalk300'
const show = (v) => v ?? '—'
const unit = (m) =>
  m.endsWith('percent') ? '%' : m === 'whip' ? 'H + BB / IP' : m === 'era' ? 'ER / 9 IP' : rates[m]
const delta = (v, suffix = '') => (v == null ? '—' : (Number(v) > 0 ? '+' : '') + v + suffix)

function Table({ name, headers, rows }) {
  return (
    <div className="overflow-x-auto" role="region" tabIndex={0} aria-label={name + ' columns'}>
      <table aria-label={name} className="w-full whitespace-nowrap text-right text-sm tabular-nums">
        <thead className="text-xs text-chalk300">
          <tr>
            {headers.map((h, i) => (
              <th scope="col" key={h} className={'px-2 py-2 ' + (!i ? 'text-left' : '')}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, ...values]) => (
            <tr key={label} className="border-t border-line-default">
              <th scope="row" className="px-2 py-1.5 text-left font-medium">
                {label}
              </th>
              {values.map((v, i) => (
                <td className="px-2 py-1.5" key={i}>
                  {show(v)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Trend({ data }) {
  const id = useId(),
    { trend, metric, rolling } = data
  const valid = trend.map((p, i) => ({ ...p, i })).filter((p) => p.value != null)
  const samples = valid.map((p) => Number(p.value)),
    lo = Math.min(0, ...samples),
    hi = Math.max(lo + 1, ...samples)
  const x = (i) => 46 + (510 * i) / Math.max(1, trend.length - 1),
    y = (v) => 126 - (107 * (Number(v) - lo)) / (hi - lo)
  return (
    <section className={card}>
      <h3 className={title}>Rolling {rates[metric]}</h3>
      <p className={note}>
        {rolling} qualifying outings per point · {unit(metric)} · official appearance order
      </p>
      {valid.length ? (
        <svg viewBox="0 0 590 153" className="mt-2 w-full [&_text]:text-[18px] sm:[&_text]:text-[12px]" role="img" aria-labelledby={id}>
          <title id={id}>
            {rates[metric]} by ending appearance, {valid.length} qualified windows of {trend.length}
          </title>
          {[hi, (hi + lo) / 2, lo].map((v) => (
            <g key={v}>
              <line x1="46" x2="556" y1={y(v)} y2={y(v)} stroke="currentColor" opacity=".15" />
              <text x="39" y={y(v) + 4} textAnchor="end" fill="currentColor" fontSize="12">
                {v.toFixed(2)}
              </text>
            </g>
          ))}
          {valid.map((p) => (
            <g key={p.game}>
              {p.i > 0 && trend[p.i - 1].value != null && (
                <line
                  x1={x(p.i - 1)}
                  y1={y(trend[p.i - 1].value)}
                  x2={x(p.i)}
                  y2={y(p.value)}
                  stroke="#89bfe7"
                  strokeWidth="2"
                />
              )}
              <circle cx={x(p.i)} cy={y(p.value)} r="3" fill="#e9bd73">
                <title>
                  {p.date} · {p.value} · {p.covered} outings
                </title>
              </circle>
            </g>
          ))}
          <text x="46" y="148" fill="currentColor" fontSize="12">
            {trend[0].date}
          </text>
          <text x="556" y="148" textAnchor="end" fill="currentColor" fontSize="12">
            {trend.at(-1).date}
          </text>
        </svg>
      ) : (
        <p className="my-3 text-sm">
          {trend.length
            ? 'Required measurements are incomplete in every rolling window.'
            : 'Too few qualifying appearances for this rolling window.'}
        </p>
      )}
      {!!trend.length && (
        <details className={note}>
          <summary className="cursor-pointer py-2">
            Window values and coverage · {valid.length}/{trend.length}
          </summary>
          <div className="max-h-52 overflow-auto">
            <Table
              name="Rolling observations"
              headers={['Ending date / game', 'Value', 'Covered', 'Denominator']}
              rows={trend.map((p) => [
                p.date + ' · ' + p.game,
                p.value,
                p.covered + '/' + rolling,
                p.denominator,
              ])}
            />
          </div>
        </details>
      )}
    </section>
  )
}

function Analysis({ pitcherId, query, view, change, reset, clubs }) {
  const comparison = view.Comparison || 'last5',
    metric = view.Metric || 'whip',
    rolling = view.Rolling || '5',
    split = view.Split || 'venue'
  const valid =
    Object.hasOwn(windows, comparison) &&
    Object.hasOwn(rates, metric) &&
    ['3', '5', '10'].includes(rolling) &&
    Object.hasOwn(splits, split) &&
    query.from.slice(0, 4) === query.through.slice(0, 4)
  const params = {
    season: query.season,
    from: query.from,
    through: query.through,
    competition: query.competition,
    scope: query.scope,
    team_id: query.team_id,
    comparison,
    metric,
    rolling,
    split,
  }
  const read = useFetch(
    (opts) => (valid ? getPitcherPerformance(pitcherId, params, opts) : Promise.resolve(null)),
    [pitcherId, JSON.stringify(params), valid],
  )
  if (!valid)
    return (
      <div className={card}>
        Unsupported Performance filters. Select a single season.{' '}
        <button onClick={reset} className="text-amber">
          Reset filters
        </button>
      </div>
    )
  const controls = (
    <div className="grid grid-cols-2 gap-2 text-xs text-chalk300 sm:grid-cols-4">
      {[
        [windows, 'Comparison', comparison],
        [rates, 'Metric', metric],
        [{ 3: '3 outings', 5: '5 outings', 10: '10 outings' }, 'Rolling', rolling],
        [splits, 'Split', split],
      ].map(([opts, k, v]) => (
        <Select
          key={k}
          label={k === 'Rolling' ? 'Rolling window' : k}
          value={v}
          options={Object.entries(opts)}
          onChange={(value) => change(k, value)}
        />
      ))}
    </div>
  )
  if (read.error)
    return (
      <>
        {controls}
        <ErrorState message={read.error} onRetry={read.refetch} />
      </>
    )
  const d = read.data
  if (
    read.loading ||
    !d ||
    d.metric !== metric ||
    d.rolling !== Number(rolling) ||
    d.split !== split ||
    d.comparison !== comparison
  )
    return (
      <>
        {controls}
        <LoadingPane message="Loading performance…" />
      </>
    )
  const b = d.baseline,
    r = d.recent,
    ir = d.inherited
  const roundEvidence = d.component_authority === 'individual_round_source_v1'
  const authorityDescription = {
    individual_round_source_v1: 'Recorded MLB lines with individual evidence for each selected competition and postseason round',
    individual_regular_source_v1: 'Recorded MLB lines with qualified final-game or individual regular-season evidence',
  }[d.component_authority] || 'Recorded MLB game lines and qualified final-game receipts'
  const displayedRates = Object.entries(rates).filter(
    ([k]) => b.rates[k].value != null || r.rates[k].value != null,
  )
  const rateRows = displayedRates.map(([k, label]) => [
    label,
    b.rates[k].value,
    r.rates[k].value,
    delta(d.rate_differences[k], k.endsWith('percent') ? ' pp' : ''),
  ])
  const countRows = Object.entries(fields).map(([k, label]) => [
    label,
    b.totals[k],
    r.totals[k],
    b.totals[k] != null && r.totals[k] != null ? delta(r.totals[k] - b.totals[k]) : '—',
    b.known[k] + '/' + b.appearances,
  ])
  const scopeLabel = (key) =>
    clubs[key] ||
    d.split_labels?.[key] ||
    {
      home: 'Home',
      away: 'Away',
      regular: 'Regular season',
      postseason: 'Postseason',
      start: 'Starter',
      relief: 'Relief',
      unknown: 'Unknown',
    }[key] ||
    'Club ' + key
  return (
    <>
      {controls}
      <section className={card}>
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-1">
          <h3 className={title}>Recorded performance</h3>
          <p className={note}>
            {query.from} – {query.through}
          </p>
        </div>
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            [
              'WHIP',
              show(b.rates.whip.value),
              b.rates.whip.covered + '/' + b.appearances + ' outings covered',
            ],
            ['Innings', show(b.innings), show(b.totals.outs) + ' recorded outs'],
            ['Appearances', b.appearances, b.pitching_days + ' pitching days'],
            [
              'Batters faced',
              show(b.totals.batters_faced),
              b.known.batters_faced + '/' + b.appearances + ' counts known',
            ],
          ].map(([l, v, h]) => (
            <div key={l} className="rounded border border-line-default bg-field px-3 py-2">
              <dt className={note}>{l}</dt>
              <dd className="font-display text-3xl text-chalk100">{v}</dd>
              <dd className={note}>{h}</dd>
            </div>
          ))}
        </dl>
        {displayedRates.some(([k]) => k !== 'whip' && b.rates[k].value != null) && (
          <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
            {displayedRates
              .filter(([k]) => k !== 'whip' && b.rates[k].value != null)
              .map(([k, label]) => (
                <div className="flex items-baseline gap-2" key={k}>
                  <dt className={note}>{label}</dt>
                  <dd className="text-sm font-medium tabular-nums">{b.rates[k].value}</dd>
                </div>
              ))}
          </dl>
        )}
      </section>
      {b.appearances === 0 ? (
        <p className={card}>No qualified appearances in the selected range.</p>
      ) : (
        <>
          <div className="grid items-start gap-3 lg:grid-cols-2">
            <Trend data={d} />
            <section className={card}>
              <h3 className={title}>Recent versus baseline</h3>
              <p className={note}>
                Baseline · {b.appearances} outings · {query.from} – {query.through}
                <br />
                Recent · {r.appearances} outings · {d.comparison_start || '—'} – {query.through}
              </p>
              <Table
                name="Pooled rates"
                headers={['Rate', 'Baseline', 'Recent', 'Difference']}
                rows={[
                  ['Appearances', b.appearances, r.appearances, delta(r.appearances - b.appearances)],
                  ...['outs', 'pitches', 'batters_faced'].map((k) => [
                    fields[k],
                    b.totals[k],
                    r.totals[k],
                    b.totals[k] != null && r.totals[k] != null ? delta(r.totals[k] - b.totals[k]) : '—',
                  ]),
                  ...rateRows,
                ]}
              />
              {displayedRates.length < Object.keys(rates).length && (
                <p className={note}>Rates with insufficient inputs appear under Sources and denominators.</p>
              )}
            </section>
          </div>
          <div className="grid items-start gap-3 lg:grid-cols-2">
            <section className={card}>
              <h3 className={title}>Pitching line</h3>
              <p className={note}>
                {show(b.starts)} starts · {b.known_roles}/{b.appearances} roles known
              </p>
              <Table
                name="Official counting statistics"
                headers={['Statistic', 'Baseline', 'Recent', 'Difference', 'Known¹']}
                rows={countRows}
              />
              <p className={note}>¹ Baseline outings with a qualified count.</p>
            </section>
            <div className="space-y-3">
              <section className={card}>
                <h3 className={title}>{splits[split]} splits</h3>
                <Table
                  name="Situational splits"
                  headers={['Population', 'Outings', 'IP', rates[metric], 'Covered']}
                  rows={Object.entries(d.splits).map(([k, s]) => [
                    scopeLabel(k),
                    s.appearances,
                    s.innings,
                    s.rates[metric].value,
                    s.rates[metric].covered + '/' + s.appearances,
                  ])}
                />
              </section>
              <section className={card}>
                <h3 className={title}>Inherited runners</h3>
                <p className={note}>
                  {ir.covered}/{ir.sample} {roundEvidence ? 'selected' : 'regular-season'} relief outings with reconciled runner counts.
                </p>
                {ir.runners == null ? (
                  <p className="mt-2 text-sm">
                    {ir.sample
                      ? 'Incomplete runner evidence for this selection.'
                      : 'No eligible relief outings in this sample.'}
                  </p>
                ) : (
                  <p className="mt-2 text-sm">
                    {ir.runners} inherited · {ir.scored} scored (
                    {ir.scored_percent == null ? '—' : ir.scored_percent + '%'}) · {ir.stranded} stranded (
                    {ir.stranded_percent == null ? '—' : ir.stranded_percent + '%'})
                  </p>
                )}
              </section>
            </div>
          </div>
        </>
      )}
      <details className={card}>
        <summary className="cursor-pointer text-sm">Sources, denominators and limitations</summary>
        <p className={'my-2 ' + note}>
          {authorityDescription}, calculated with {d.method}. Season
          coverage describes appearances. Each rate requires its own inputs across every selected outing and a
          positive denominator. A dash indicates insufficient evidence. Differences describe the two
          overlapping samples.
        </p>
        <Table
          name="Rate coverage"
          headers={['Metric', 'Covered (baseline)', 'Denominator', 'Covered (recent)', 'Denominator¹']}
          rows={Object.entries(rates).map(([k, l]) => [
            l,
            b.rates[k].covered + '/' + b.appearances,
            b.rates[k].denominator,
            r.rates[k].covered + '/' + r.appearances,
            r.rates[k].denominator,
          ])}
        />
        <p className={note}>
          Percentages use batters faced. ERA, WHIP and per-nine rates use recorded outs. ¹ Recent denominator.
        </p>
      </details>
    </>
  )
}

export default function PitcherPerformanceTab({ pitcherId }) {
  return (
    <AppearanceFilters
      pitcherId={pitcherId}
      title="Performance"
      prefix="perf"
      keys={keys}
      Content={Analysis}
    />
  )
}
