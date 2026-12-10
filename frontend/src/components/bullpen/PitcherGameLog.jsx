import { Fragment, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getPitcherAppearanceFilters, getPitcherAppearances, getPitcherAppearance } from '../../utils/api'
import { appearanceFilterOptions } from '../../utils/pitcherAppearanceFilters'
import { useFetch } from '../../hooks/useFetch'
import { LoadingPane, ErrorState } from '../UI'

const panel = 'card min-w-0 p-3 sm:p-4'
const button =
  'min-h-10 px-2 text-sm text-amber disabled:text-chalk400 disabled:opacity-60 focus-visible:ring-2 focus-visible:ring-amber'
const field =
  'mt-1 block h-10 w-full min-w-0 rounded border border-line-default bg-field px-2 text-sm text-chalk100'
const hint = 'text-xs leading-relaxed text-chalk300'
const heading = 'font-display text-xl tracking-wide'
const columns = [
  ['IP', 'innings'],
  ['P', 'pitches'],
  ['BF', 'batters_faced'],
  ['R', 'runs'],
  ['K', 'strikeouts'],
  ['BB', 'walks'],
]
const extra = [
  ['Outs', 'outs'],
  ['H', 'hits'],
  ['ER', 'earned_runs'],
  ['HR', 'home_runs'],
  ['HBP', 'hit_batters'],
  ['WP', 'wild_pitches'],
]
const labels = {
  R: 'Regular season',
  F: 'Wild Card',
  D: 'Division Series',
  L: 'Championship Series',
  W: 'World Series',
}
const keys = ['Season', 'Club', 'From', 'Through', 'Competition', 'Scope', 'Opponent', 'Venue', 'Sort']
const officialDate = (s) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s
const display = (v) => v ?? '—'
function Select({ label, value, options, onChange, disabled }) {
  return (
    <label>
      {label}
      <select className={field} value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
        {options.map(([id, text]) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </select>
    </label>
  )
}
function Facts({ items }) {
  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
      {items.map(([k, v]) => (
        <div key={k}>
          <dt className={hint}>{k}</dt>
          <dd className="font-mono text-sm">{v ?? 'Unknown'}</dd>
        </div>
      ))}
    </dl>
  )
}
export default function PitcherGameLog({ pitcherId }) {
  const [url, setUrl] = useSearchParams()
  const val = (k) => url.get('log' + k) ?? ''
  const competition = val('Competition') || 'competitive',
    scope = val('Scope') || 'all'
  function change(key, value, clear = []) {
    setUrl(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const k of clear) next.delete('log' + k)
        if (key) {
          if (value) next.set('log' + key, value)
          else next.delete('log' + key)
        }
        return next
      },
      { preventScrollReset: true },
    )
  }
  const reset = () => change(null, null, keys)
  const catalog = useFetch(
    (opts) => getPitcherAppearanceFilters(pitcherId, { competition, scope }, opts),
    [pitcherId, competition, scope],
  )
  const resetBtn = (
    <button className={button} onClick={reset}>
      Reset Game Log filters
    </button>
  )
  if (catalog.error)
    return (
      <>
        {resetBtn}
        <ErrorState message={catalog.error} onRetry={catalog.refetch} />
      </>
    )
  const data = catalog.data
  if (
    catalog.loading ||
    data?.pitcher?.id !== Number(pitcherId) ||
    data.competition !== competition ||
    data.scope !== scope
  )
    return <LoadingPane message="Loading recorded seasons…" />
  const club = val('Club'),
    years = appearanceFilterOptions(data, '', club).seasons
  const season = val('Season') || String(years[0]?.year ?? '')
  const byDate = season === 'dates'
  const bounds = appearanceFilterOptions(data, byDate ? '' : season, club)
  const end = val('Through') || bounds.last,
    sort = val('Sort') || 'date_desc'
  const latestStart =
    byDate && officialDate(end) ? new Date(Date.parse(end) - 29 * 86400000).toISOString().slice(0, 10) : ''
  const start = val('From') || (latestStart > bounds.first ? latestStart : bounds.first)
  const opponent = val('Opponent'),
    venue = val('Venue')
  const invalid =
    [...url.keys()].some(
      (k) => k.startsWith('log') && (!keys.includes(k.slice(3)) || url.getAll(k).length !== 1),
    ) ||
    (club && !bounds.clubs[club]) ||
    (season && !byDate && !years.some((s) => String(s.year) === season)) ||
    ((start || end) &&
      (!officialDate(start) ||
        !officialDate(end) ||
        start > end ||
        Date.parse(end) - Date.parse(start) >= 366 * 86400000 ||
        start < bounds.first ||
        end > bounds.last)) ||
    !['date_asc', 'date_desc'].includes(sort) ||
    (opponent && !/^[1-9]\d{0,9}$/.test(opponent)) ||
    (venue && !['home', 'away'].includes(venue))
  if (invalid) return <section className={panel}>Unsupported Game Log filters. {resetBtn}</section>
  const query = {
    season: byDate ? '' : season,
    competition,
    scope,
    team_id: club,
    from: start,
    through: end,
    sort,
    opponent_id: opponent,
    venue,
  }
  return (
    <div className="space-y-2">
      <section className={panel}>
        <h2 className={heading}>Game Log</h2>
        <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-chalk300 md:grid-cols-3 xl:grid-cols-6">
          <Select
            label="Season"
            value={season}
            disabled={!years.length}
            options={[['dates', 'By date'], ...years.map((s) => [s.year, s.year + ' · ' + s.coverage])]}
            onChange={(v) => change('Season', v, ['From', 'Through', 'Opponent', 'Venue'])}
          />
          <Select
            label="Competition"
            value={competition}
            options={Object.entries({
              competitive: 'All competitive',
              regular: 'Regular season',
              postseason: 'Postseason',
            })}
            onChange={(v) => change('Competition', v, keys)}
          />
          <Select
            label="Appearances"
            value={scope}
            options={[
              ['all', 'All outings'],
              ['relief', 'Relief only'],
            ]}
            onChange={(v) =>
              change(
                'Scope',
                v,
                keys.filter((k) => k !== 'Competition'),
              )
            }
          />
          <Select
            label="Club at appearance"
            value={club}
            options={[['', 'All clubs'], ...Object.entries(bounds.clubs)]}
            onChange={(v) => change('Club', v, ['From', 'Through', 'Opponent', 'Venue'])}
          />
          {[
            ['From', start],
            ['Through', end],
          ].map(([k, v]) => (
            <label key={k}>
              {k}
              <input
                type="date"
                className={field + ' pitcher-workload-date'}
                style={{ colorScheme: 'dark' }}
                value={v || ''}
                min={k === 'From' ? bounds.first : start}
                max={k === 'From' ? end : bounds.last}
                disabled={!bounds.first}
                onChange={(e) => {
                  if (e.target.validity.valid) change(k, e.target.value, ['Opponent', 'Venue'])
                }}
              />
            </label>
          ))}
        </div>
        {!byDate && season && (
          <p className={'mt-2 ' + hint}>
            Season appearance coverage · {years.find((s) => String(s.year) === season)?.coverage}
          </p>
        )}
      </section>
      {bounds.first ? (
        <Ledger
          key={JSON.stringify([pitcherId, query])}
          {...{ pitcherId, query, change, reset }}
          clubs={data.clubs}
        />
      ) : (
        <p className={panel}>No qualified appearance history for this selection.</p>
      )}
    </div>
  )
}
function Ledger({ pitcherId, query, clubs, change, reset }) {
  const [pages, setPages] = useState(['']),
    [more, setMore] = useState(false)
  const cursor = pages.at(-1)
  return (
    <LedgerPage
      key={cursor}
      {...{ pitcherId, query, clubs, change, reset, pages, setPages, more, setMore, cursor }}
    />
  )
}
function LedgerPage({ pitcherId, query, clubs, change, reset, pages, setPages, more, setMore, cursor }) {
  const read = useFetch((opts) => getPitcherAppearances(pitcherId, { ...query, cursor }, opts), [cursor])
  if (read.error)
    return (
      <div className={panel}>
        <ErrorState
          message={
            read.error.includes('409')
              ? 'The recorded selection changed. Return to the first page to use the corrected facts.'
              : read.error
          }
          onRetry={() => (pages.length > 1 ? setPages(['']) : read.refetch())}
        />
      </div>
    )
  if (read.loading || !read.data) return <LoadingPane message="Loading appearance ledger…" />
  const r = read.data,
    s = r.summary,
    total = r.counts.qualified,
    options = r.options
  if (!s || !options) return <p className={panel}>Game Log summary unavailable.</p>
  if (
    (query.opponent_id && !options.opponents[query.opponent_id]) ||
    (query.venue && !options.venues.includes(query.venue))
  )
    return (
      <div className={panel}>
        No supporting evidence for this filter.{' '}
        <button className={button} onClick={reset}>
          Reset Game Log filters
        </button>
      </div>
    )
  const fields = more ? [...columns, ...extra] : columns
  return (
    <>
      <section className={panel}>
        <div className="grid grid-cols-3 gap-2 md:grid-cols-7">
          {[
            ['Appearances', total],
            ['Pitching days', s.pitching_days],
            ['Innings', s.innings],
            ['Outs', s.outs],
            ['Pitches', s.pitches],
            ['Batters faced', s.batters_faced],
            ['P / appearance', s.average_pitches],
          ].map(([k, v]) => (
            <div className="rounded bg-field px-2 py-2" key={k}>
              <div className={hint}>{k}</div>
              <strong className="font-mono text-lg">{display(v)}</strong>
            </div>
          ))}
        </div>
        <p className={'mt-2 ' + hint}>
          Recorded counts across all {total} selected appearances · Pitches {r.counts.known.pitches}/{total} ·
          Batters faced {r.counts.known.batters_faced}/{total}
        </p>
        <details className={'mt-2 ' + hint}>
          <summary className="cursor-pointer text-amber">Selection coverage</summary>
          <p className="mt-1">
            {r.counts.candidates} recorded candidates · {r.counts.processing_confirmed}/{total} selected with
            confirmed processing. MLB game logs and schedules, {query.from} through {query.through}.
          </p>
          {Object.entries(r.counts.exclusions).map(([reason, n]) => (
            <p key={reason}>
              {reason.replaceAll('_', ' ')} · {n}
            </p>
          ))}
        </details>
      </section>
      <section className={panel}>
        <div className="flex flex-wrap items-end gap-x-3 gap-y-2 text-xs">
          <h3 className={heading + ' mr-auto'}>Appearances</h3>
          <Select
            label="Opponent"
            value={query.opponent_id}
            disabled={!Object.keys(options.opponents).length}
            options={[['', 'All opponents'], ...Object.entries(options.opponents)]}
            onChange={(v) => change('Opponent', v)}
          />
          <Select
            label="Venue"
            value={query.venue}
            disabled={!options.venues.length}
            options={[
              ['', 'Home and away'],
              ...options.venues.map((v) => [v, v === 'home' ? 'Home' : 'Away']),
            ]}
            onChange={(v) => change('Venue', v)}
          />
          <label className="py-2">
            <input type="checkbox" checked={more} onChange={(e) => setMore(e.target.checked)} /> More columns
          </label>
        </div>
        <Rows
          key={r.context.selection_id}
          {...{ pitcherId, query, clubs, fields }}
          result={r}
          restart={() => {
            setPages([''])
            read.refetch()
          }}
          change={change}
        />
        <div className="flex items-center justify-between">
          <button
            className={button}
            disabled={pages.length === 1}
            onClick={() => setPages((p) => p.slice(0, -1))}
          >
            Previous
          </button>
          <span className={hint}>
            Page {pages.length} · {total} appearances
          </span>
          <button
            className={button}
            disabled={!r.pagination.next_cursor}
            onClick={() => setPages((p) => [...p, r.pagination.next_cursor])}
          >
            Next
          </button>
        </div>
      </section>
    </>
  )
}
function Rows({ pitcherId, query, clubs, fields, result, change, restart }) {
  const [open, setOpen] = useState(null)
  const team = (id) => clubs[id] || result.options.opponents[id] || (id ? 'Club ' + id : '—')
  return (
    <>
      <div className="mt-3 overflow-x-auto" role="region" aria-label="Appearance ledger" tabIndex={0}>
        <table className="w-full whitespace-nowrap text-left text-sm">
          <thead className="bg-field text-xs text-chalk300">
            <tr>
              <th aria-sort={query.sort === 'date_desc' ? 'descending' : 'ascending'}>
                <button
                  className={button}
                  onClick={() => change('Sort', query.sort === 'date_desc' ? 'date_asc' : 'date_desc')}
                >
                  Date {query.sort === 'date_desc' ? '↓' : '↑'}
                </button>
              </th>
              {['Club', 'Opp', ...fields.map((f) => f[0]), 'SV/HLD/BS'].map((k) => (
                <th className="px-2" key={k}>
                  {k}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.appearances.map((row) => (
              <Fragment key={row.game_pk}>
                <tr className={'border-b border-dirt ' + (open === row.game_pk ? 'bg-surface-raised' : '')}>
                  <td>
                    <button
                      aria-expanded={open === row.game_pk}
                      className={button + ' font-mono whitespace-nowrap'}
                      onClick={() => setOpen(open === row.game_pk ? null : row.game_pk)}
                    >
                      {open === row.game_pk ? '▾' : '▸'} {row.game_date}
                    </button>
                  </td>
                  <td className="px-2">{team(row.team_id)}</td>
                  <td className="px-2">
                    {row.home_away === 'away' ? '@ ' : row.home_away === 'home' ? 'vs ' : ''}
                    {team(row.opponent_team_id)}
                  </td>
                  {fields.map(([, k]) => (
                    <td key={k} className="px-2 font-mono">
                      {display(k === 'innings' ? row.innings : row.stats[k])}
                    </td>
                  ))}
                  <td className="px-2">
                    {['save', 'hold', 'blown_save']
                      .filter((k) => row.stats[k] === true)
                      .map((k) => ({ save: 'SV', hold: 'HLD', blown_save: 'BS' })[k])
                      .join(' / ') || '—'}
                  </td>
                </tr>
                {open === row.game_pk && (
                  <tr>
                    <td
                      colSpan={fields.length + 4}
                      className="border-l-2 border-amber bg-field p-3 align-top whitespace-normal"
                    >
                      <Details
                        {...{ pitcherId, query, row, restart }}
                        selection={result.context.selection_id}
                      />
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      {!result.appearances.length && <p className="py-4">No qualified appearances in this selection.</p>}
      <p className={'mt-2 ' + hint}>— indicates an unverified value or decision.</p>
    </>
  )
}
function Details({ pitcherId, query, row, selection, restart }) {
  const [section, setSection] = useState('appearance')
  const read = useFetch(
    (opts) => getPitcherAppearance(pitcherId, row.game_pk, { ...query, selection_id: selection }, opts),
    [selection, row.game_pk],
  )
  if (read.error)
    return (
      <ErrorState
        message={read.error.includes('409') ? 'The selection changed. Reload the ledger.' : read.error}
        onRetry={read.error.includes('409') ? restart : read.refetch}
      />
    )
  if (read.loading || !read.data) return <LoadingPane message="Loading appearance evidence…" />
  const d = read.data,
    c = d.coverage
  const sections = [
    ['appearance', 'Appearance details'],
    ...(c.batter_sequence ? [['batters', 'Batter sequence']] : []),
    ...(c.reconciled_pitches ? [['pitches', 'Pitch-by-pitch']] : []),
    ['evidence', 'Evidence'],
  ]
  return (
    <div className="max-w-[min(100%,calc(100vw-6rem))] space-y-3">
      <h4 className="font-semibold text-chalk100">
        {row.game_date} · {labels[row.game_type]} · {row.role ?? 'Role unknown'}
      </h4>
      <div className="flex flex-wrap gap-1" role="group" aria-label="Appearance detail sections">
        {sections.map(([k, title]) => (
          <button
            key={k}
            type="button"
            className={button + ' rounded aria-pressed:bg-surface-raised'}
            aria-pressed={section === k}
            onClick={() => setSection(k)}
          >
            {title}
          </button>
        ))}
      </div>
      {section === 'appearance' ? (
        <>
          <Facts
            items={[
              ['Final score · club–opponent', d.final_score?.join('–')],
              ['Full days since prior selected outing', d.full_days_since_previous_selected],
              ...(d.entry_inning != null ? [['Inning at entry', d.entry_inning]] : []),
              ...(d.entry_margin != null ? [['Score margin at entry', d.entry_margin]] : []),
              ...(d.leverage != null ? [['Entry leverage', d.leverage]] : []),
              ...(d.inherited
                ? [
                    [
                      'Inherited / scored',
                      d.inherited.inherited_runners + ' / ' + d.inherited.inherited_runners_scored,
                    ],
                  ]
                : []),
              ['Outs', row.stats.outs],
              ['Pitches', row.stats.pitches],
            ]}
          />
          {d.entry_inning == null && <p className={hint}>No qualified entry inning for this outing.</p>}
          {!!d.composition.length && (
            <div>
              <h4 className="font-semibold">Pitch mix</h4>
              {d.composition.map((g) => (
                <p className={hint} key={g.type ?? 'unknown'}>
                  {g.type ?? 'Unclassified'} · {g.pitches} ({g.usage}%) · {g.mph?.toFixed(1) ?? '—'} mph (
                  {g.measured} measured)
                </p>
              ))}
            </div>
          )}
          {(!c.batter_sequence || !c.reconciled_pitches) && (
            <p className={hint}>
              {!c.batter_sequence && 'Batter sequence unavailable. '}
              {!c.reconciled_pitches && 'Pitch sequence lacks reconciled tracking coverage.'}
            </p>
          )}
        </>
      ) : section === 'evidence' ? (
        <>
          <Facts
            items={[
              ['Official game', row.game_pk],
              ['Baseball date', row.game_date],
              ['Finality', row.finality],
              ['Processing checkpoint', row.processing_confirmed ? 'Confirmed' : 'Unverified'],
              ['Club attribution', row.attribution],
              ['Observed', row.source_acquired_at?.slice(0, 10)],
              ['Line corrections', row.corrections],
              ['Last corrected', row.corrected_at?.slice(0, 10)],
            ]}
          />
          <p className={hint}>
            MLB recorded game facts · official schedule and pitching line. Tracking coverage is specific to
            this outing.
          </p>
          <a className={button} href={'https://www.mlb.com/gameday/' + row.game_pk}>
            Official game
          </a>
        </>
      ) : (
        <Sequence
          detailId={d.detail_id}
          key={section}
          {...{ pitcherId, query, selection, section, row, restart }}
        />
      )}
    </div>
  )
}
function Sequence({ detailId, pitcherId, query, selection, section, row, restart }) {
  const r = useFetch(
    (opts) =>
      getPitcherAppearance(
        pitcherId,
        row.game_pk,
        { ...query, selection_id: selection, detail_id: detailId, section },
        opts,
      ),
    [row.game_pk, selection, section],
  )
  if (r.error) return <ErrorState message={r.error} onRetry={r.error.includes('409') ? restart : r.refetch} />
  if (r.loading) return <LoadingPane message="Loading official sequence…" />
  const items = r.data[section] || []
  return (
    <>
      {section === 'pitches' && <PitchLocations pitches={items} />}
      <ol className="max-h-80 overflow-auto divide-y divide-dirt text-xs">
        {(r.data[section] || []).map((x) =>
          section === 'pitches' ? (
            <li className="py-2" key={x.at_bat_index + '-' + x.play_event_index}>
              PA {x.at_bat_index + 1} · Pitch {display(x.pitch_number)} ·{' '}
              {x.pitch_type_code ?? 'Unclassified'} · {x.call_description ?? 'Unknown call'} ·{' '}
              {display(x.mph)} mph · Count after {display(x.balls_after_pitch)}–
              {display(x.strikes_after_pitch)} · Plate x/z (ft) {display(x.plate_x?.toFixed(2))} /{' '}
              {display(x.plate_z?.toFixed(2))}
            </li>
          ) : (
            <li className="py-2" key={x.event_index}>
              {x.begins_stint ? 'Start of stint · ' : ''}PA {x.at_bat_index + 1} · Batter {x.batter_mlb_id} ·{' '}
              {x.event_type_code?.replaceAll('_', ' ') ?? 'Unknown outcome'} · {x.half_inning} {x.inning} ·{' '}
              {display(x.outs_at_event)} outs at event · {display(x.observed_pitches)} observed pitches
            </li>
          ),
        )}
      </ol>
    </>
  )
}

function PitchLocations({ pitches }) {
  const located = pitches.filter((p) => Number.isFinite(p.plate_x) && Number.isFinite(p.plate_z))
  if (!located.length) return <p className={hint}>No paired plate-location measurements.</p>
  const width = 2 * Math.max(2, ...located.map((p) => Math.abs(p.plate_x)))
  const low = Math.min(0, ...located.map((p) => p.plate_z)),
    high = Math.max(5, ...located.map((p) => p.plate_z))
  return (
    <figure>
      <figcaption className={hint}>
        Plate location · {located.length}/{pitches.length} paired observations (ft)
      </figcaption>
      <div
        aria-hidden="true"
        className="relative my-2 max-h-64 w-40 border border-line-default bg-surface-raised"
        style={{ aspectRatio: width / (high - low) }}
      >
        <span className="absolute inset-y-0 left-1/2 border-l border-dirt" />
        {located.map((p) => (
          <span
            key={p.at_bat_index + '-' + p.play_event_index}
            title={p.pitch_type_code ?? 'Unclassified'}
            className="absolute h-2 w-2 -translate-x-1/2 translate-y-1/2 rounded-full bg-amber opacity-80"
            style={{
              left: 50 + (100 * p.plate_x) / width + '%',
              bottom: (100 * (p.plate_z - low)) / (high - low) + '%',
            }}
          />
        ))}
      </div>
      <p className={hint}>
        Horizontal ±{(width / 2).toFixed(1)} ft · Height {low.toFixed(1)}–{high.toFixed(1)} ft. Coordinates
        per pitch below.
      </p>
    </figure>
  )
}
