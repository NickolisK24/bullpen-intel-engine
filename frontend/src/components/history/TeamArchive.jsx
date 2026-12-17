import { Fragment, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { readPublicTeamState } from '../../adapters/publicTeamState'
import { useFetch } from '../../hooks/useFetch'
import { getTeamArchive } from '../../utils/api'
import { buildPitcherHref, buildTeamBoardHref } from '../../utils/evidenceLinks'
import { formatFreshnessDate } from '../UI/Freshness'
import { Select } from '../bullpen/AppearanceFilters'
import TeamWindowWorkload from './TeamWindowWorkload'
import { GameContext, innings, PitchHistory } from './HistoryWorkload'

const views = {
  timeline: 'Timeline',
  editions: 'Published Editions',
  games: 'Game Workload',
  trends: 'Pitcher Trends',
}
const categories = {
  milestones: 'Team milestones',
  all: 'All published dates',
  missing: 'Coverage gaps',
  corrected: 'Corrected editions',
  workload_rest: 'Pitcher workload changes',
  roles_deployment: 'Pitcher deployment changes',
}
const games = {
  all: 'All workload records',
  game: 'Final games',
  short: 'Short starts',
  extra: 'Extra innings',
  off_day: 'Scheduled off-days',
}
const outcomes = { changed: 'Changed', unchanged: 'Unchanged', unavailable: 'Unavailable' }
const coverage = { all: 'All windows', complete: 'Complete', partial: 'Partial' }
const months = Array.from({ length: 12 }, (_, i) => [
  '2026-' + String(i + 1).padStart(2, '0'),
  new Date(2026, i, 1).toLocaleString('en-US', { month: 'long' }),
])
const arm = (key) => key === 'workload_rest' || key === 'roles_deployment'
const dateLabel = (d) => formatFreshnessDate(d, { includeYear: true }) || d
const link = 'inline-flex min-h-11 items-center text-sm font-semibold text-brand-blue hover:underline'
const button =
  'min-h-11 rounded border border-line-default px-3 text-sm text-text-primary hover:border-brand-blue disabled:opacity-50'
const panel = 'rounded-md border border-line-default bg-dugout p-3 sm:p-4'
const muted = 'text-sm text-text-tertiary'
const dateKeys = ['month', 'from', 'through']
const fields = [
  'view',
  'competition',
  'order',
  'category',
  'comparison',
  'coverage',
  'state',
  'page',
  'selection',
  ...dateKeys,
]

function Evidence({ row, team, Details, refresh }) {
  const q = new URLSearchParams({ season: '2026', view: 'detail', day: row.date, revision: row.revision })
  if (row.arm_revision) q.set('arm_revision', row.arm_revision)
  const read = useFetch((o) => getTeamArchive(team, q, o), [team, q.toString()])
  if (read.loading) return <p role="status">Loading published evidence…</p>
  if (read.error || !read.data?.detail)
    return (
      <p role="alert">
        Evidence changed or could not be loaded.{' '}
        <button className={link} onClick={refresh}>
          Refresh archive
        </button>
      </p>
    )
  return (
    <div className="min-w-0 break-words border-l-2 border-line-default pl-3">
      <p className={muted}>
        Published {stamp(row)} · <span className="break-all font-mono text-xs">{row.id}</span>
      </p>
      <Details row={read.data.detail} />
    </div>
  )
}
function stamp(row) {
  return row.published_at ? row.published_at.slice(0, 19).replace('T', ' ') + ' UTC' : 'Timestamp unavailable'
}
function badge(Badge, r) {
  return (
    <Badge state={readPublicTeamState({ available: true, public_state: r.code, public_label: r.state })} />
  )
}
function Gap({ row }) {
  return (
    <details className="py-2 text-sm">
      <summary className="min-h-11 cursor-pointer py-2 text-text-primary">
        {dateLabel(row.date)}
        {row.days > 1 && ' – ' + dateLabel(row.end)} · {row.days} flagged {row.days === 1 ? 'date' : 'dates'}
      </summary>
      <ul>
        {Array.from({ length: row.days }, (_, i) => {
          const day = new Date(Date.parse(row.date) + 86400000 * i).toISOString().slice(0, 10)
          return (
            <li key={day} className="py-1 text-text-secondary">
              {day} ·{' '}
              {row.fallback.includes(day) ? 'Earlier verified edition available' : 'No verified edition'}
            </li>
          )
        })}
      </ul>
    </details>
  )
}

function Records({ data, category, team, Badge, Details, refresh }) {
  const [open, setOpen] = useState('')
  const rows = data.rows
  function toggle(r) {
    return (
      <button
        aria-label={'Evidence for ' + r.date}
        aria-expanded={open === r.id}
        onClick={() => setOpen(open === r.id ? '' : r.id)}
        className={link}
      >
        {open === r.id ? 'Close' : 'Evidence'}{' '}
        <span aria-hidden="true" className="ml-2">
          {open === r.id ? '−' : '+'}
        </span>
      </button>
    )
  }
  const detail = (r) => <Evidence row={r} team={team} Details={Details} refresh={refresh} />
  if (!rows.length) return <p className={panel}>No matching records. Try another period or category.</p>
  if (data.view === 'timeline')
    return (
      <ol>
        {rows.map((r, i) => (
          <li key={r.date}>
            {r.date.slice(0, 7) !== rows[i - 1]?.date.slice(0, 7) && (
              <h3 className="my-3 font-mono text-xs uppercase tracking-widest text-metadata-accent">
                {months[Number(r.date.slice(5, 7)) - 1][1]} {data.season}
              </h3>
            )}
            <div className="relative ml-1 border-l border-line-strong pl-5">
              <span
                aria-hidden="true"
                className="absolute -left-1 top-6 h-2 w-2 rounded-full bg-brand-blue"
              />
              {r.kind === 'gap' ? (
                <Gap row={r} />
              ) : (
                <article className="border-b border-line-subtle py-2">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <time className="w-16 font-mono text-xs text-text-secondary">
                      {formatFreshnessDate(r.date)}
                    </time>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {r.prior && <span className={muted}>{r.prior} →</span>}
                        {badge(Badge, r)}
                      </div>
                      <p className="mt-1 text-xs text-text-tertiary">
                        {r.first ? 'First verified edition' : 'Team comparison · ' + outcomes[r.outcome]}
                        {r.corrected && ' · Corrected edition'}
                        {r.historical_notice && <span className="block">{r.historical_notice}</span>}
                        {r.changes && ' · ' + categories[category] + ' · ' + r.changes}
                      </p>
                    </div>
                    {toggle(r)}
                  </div>
                  {open === r.id && detail(r)}
                </article>
              )}
            </div>
          </li>
        ))}
      </ol>
    )
  const editions = data.view === 'editions'
  const columns = editions
    ? ['Represented', 'Published (UTC)', 'Team State', 'Comparison', 'Edition', 'Details']
    : [
        'Game date',
        'Official game',
        'Starter IP',
        'Bullpen IP',
        'Game context',
        '7-day bullpen IP',
        'Verified finals',
      ]
  return (
    <>
      <p className="mb-2 text-xs text-text-tertiary md:hidden">Scroll the table to see every column →</p>
      <div
        role="region"
        tabIndex="0"
        aria-label={views[data.view] + ' records'}
        className="overflow-x-auto rounded border border-line-default"
      >
        <table className="w-full whitespace-nowrap text-left text-sm text-text-primary [&_td]:px-3 [&_td]:py-2">
          <thead className="bg-surface-raised text-xs text-text-secondary">
            <tr>
              {columns.map((c) => (
                <th key={c} scope="col" className="px-3 py-3">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line-subtle">
            {rows.map((r) =>
              editions ? (
                <Fragment key={r.id}>
                  <tr>
                    <td>{r.date}</td>
                    <td title={r.published_at}>{stamp(r).replace(' UTC', '')}</td>
                    <td>{badge(Badge, r)}</td>
                    <td>
                      {outcomes[r.outcome]}
                      {r.corrected && ' · Corrected'}
                      {r.historical_notice && <p className="max-w-prose whitespace-normal">{r.historical_notice}</p>}
                    </td>
                    <td>
                      <Link className={link} title={r.id} aria-label={'Open edition ' + r.id} to={r.href}>
                        {r.id.slice(0, 8)} ↗
                      </Link>
                      <Link className={link} to={'/bullpen?' + new URLSearchParams({team:data.team.team_abbreviation,orgDate:r.date})}>Pitching staff on {r.date}</Link>
                    </td>
                    <td>{toggle(r)}</td>
                  </tr>
                  {open === r.id && (
                    <tr>
                      <td colSpan={columns.length}>
                        <div className="sticky left-3 max-w-[min(75vw,46rem)] whitespace-normal">
                          {detail(r)}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ) : r.kind === 'off_day' ? (
                <tr key={r.date}>
                  <td>{r.date}</td>
                  <td colSpan={6}>
                    <details>
                      <summary className="min-h-11 cursor-pointer py-2">Scheduled off-day</summary>
                      <GameContext event={r} />
                    </details>
                  </td>
                </tr>
              ) : (
                <tr key={r.game_pks[0]}>
                  <td>{r.date}</td>
                  <td>
                    <a className={link} href={'https://www.mlb.com/gameday/' + r.game_pks[0]}>
                      {r.game_pks[0]} ↗
                    </a>
                  </td>
                  <td>{r.workload ? innings(r.workload.starter_outs) : 'Unknown'}</td>
                  <td>{r.workload ? innings(r.workload.bullpen_outs) : 'Unknown'}</td>
                  <td>
                    {[r.workload?.short_start && 'Short start', r.extra_innings && 'Extra innings']
                      .filter(Boolean)
                      .join(' · ') || 'Final'}
                  </td>
                  <td>{r.week.bullpen_outs == null ? 'Unavailable' : innings(r.week.bullpen_outs)}</td>
                  <td>
                    {r.week.verified_games} / {r.week.final_games}
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </>
  )
}

function Trends({ team, data, selected, change }) {
  const valid = data.pitchers.some((p) => String(p.id) === selected)
  return (
    <section className="mt-4">
      <p className={muted}>
        Recorded regular-season relief outings for this club. Changes compare the same pitch type in adjacent
        months. Mix differences use percentage points (pp). Incomplete months withhold measurements.
      </p>
      <div className="my-4 flex flex-wrap items-end gap-3">
        <div className="w-full max-w-xs text-sm">
          <Select
            label="Pitcher"
            options={[['', 'Select a pitcher'], ...data.pitchers.map((p) => [String(p.id), p.name])]}
            value={valid ? selected : ''}
            onChange={(v) => change({ pitcher: v })}
          />
        </div>
        {valid && (
          <Link className={link} to={buildPitcherHref(selected)}>
            Open pitcher profile →
          </Link>
        )}
      </div>
      <p className={muted}>{data.pitchers.length} pitchers with recorded relief outings.</p>
      {valid ? (
        <PitchHistory key={selected} team={team} season={data.season} pitcherId={selected} />
      ) : (
        selected && <p role="alert">Pitcher outside this club’s trend population.</p>
      )}
    </section>
  )
}

export default function TeamArchive({ team, Details, Badge }) {
  const [url, setURL] = useSearchParams()
  const { hash } = useLocation()
  const top = useRef(null)
  const season = url.get('season') || '2026'
  const priorSeason = season !== '2026'
  const query = new URLSearchParams({ season })
  fields.forEach((k) => url.getAll(k).forEach((v) => query.append(k, v)))
  if (priorSeason && !url.has('view')) query.set('view', 'games')
  const legacy = hash.match(/^#history-month-(2026-\d\d)$/)
  if (legacy && !url.has('view') && !url.has('month')) {
    query.set('month', legacy[1])
    query.set('category', 'all')
  }
  const get = (k) => query.get(k) || ''
  const view = get('view') || 'timeline'
  const key = query.toString()
  const result = useFetch(
    async (opts) => {
      if (!Object.hasOwn(views, view)) throw new Error('Invalid view')
      const payload = await getTeamArchive(team, key, opts)
      if (payload.contract !== 'team_archive_v1' || payload.view !== view || payload.season !== Number(season))
        throw new Error('Invalid archive')
      return { payload, key }
    },
    [team, key, season],
  )
  const data = result.data?.key === key && !result.error ? result.data.payload : null
  const name = result.data?.payload.team.team_name || team
  const c = data?.coverage
  const publications = ['timeline', 'editions'].includes(view)
  const category = get('category') || (view === 'timeline' ? 'milestones' : 'all')
  function change(patch, reset = false) {
    const next = reset ? new URLSearchParams({ season }) : new URLSearchParams(query)
    next.delete('selection')
    next.delete('page')
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v)
      else next.delete(k)
    }
    setURL(next, { preventScrollReset: true })
  }
  function switchView(value) {
    const carry =
      view !== 'trends' && value !== 'trends'
        ? Object.fromEntries([...dateKeys, 'order'].map((k) => [k, get(k)]))
        : {}
    change({ view: value, ...carry }, true)
  }
  function refresh() {
    if (get('page') || get('selection')) change({})
    else result.refetch()
  }
  function select(k, label, options, initial = '', update = (v) => change({ [k]: v })) {
    return <Select label={label} value={get(k) || initial} options={options} onChange={update} />
  }
  const active = [
    get('month'),
    get('from') && 'From ' + get('from'),
    get('through') && 'Through ' + get('through'),
    get('state'),
    outcomes[get('comparison')],
    coverage[get('coverage')],
    (view === 'games' ? games : categories)[get('category')],
    get('order') === 'oldest' && 'Oldest first',
  ].filter((v) => typeof v === 'string' && v)
  const countLabel = category === 'missing' ? 'date groups' : view === 'games' ? 'records' : 'published dates'
  function pager() {
    const pages = Math.ceil(data.count / data.page_size)
    function move(n) {
      change({ page: String(n), selection: data.selection })
      top.current?.focus()
    }
    return pages > 1 ? (
      <div className="flex items-center gap-2">
        <button className={button} disabled={data.page === 1} onClick={() => move(data.page - 1)}>
          Previous
        </button>
        <span className="font-mono text-xs text-text-secondary">
          Page {data.page} of {pages}
        </span>
        <button className={button} disabled={data.page === pages} onClick={() => move(data.page + 1)}>
          Next
        </button>
      </div>
    ) : null
  }
  return (
    <div id="history-top" className="mx-auto min-w-0 max-w-6xl px-4 py-5 sm:px-6 lg:px-8">
      <header>
        <div className="flex flex-wrap items-center justify-between gap-1">
          <p className="font-mono text-xs uppercase tracking-widest text-metadata-accent">History · {season}</p>
          <Link className={link} to={get('through') ? '/bullpen?' + new URLSearchParams({team,orgDate:get('through')}) : buildTeamBoardHref(team)}>
            {get('through') ? 'Pitching staff on ' + get('through') : 'Current Team Board'} →
          </Link>
        </div>
        <h1 className="font-display text-3xl tracking-wide text-text-primary sm:text-5xl">
          {name} <span className="block text-xl text-text-secondary sm:text-2xl">Team State History</span>
        </h1>
        <p className={'mt-2 ' + muted}>
          {priorSeason ? 'Explore game workload by date and competition. Each window shows its evidence coverage.' : 'Partial 2026 archive. Published states describe their represented dates only. Missing dates carry no state forward.'}
        </p>
      </header>
      <nav
        aria-label="Archive views"
        className="my-4 grid grid-cols-2 gap-1 border-b border-line-default sm:grid-cols-4"
      >
        {Object.entries(views).filter(([id]) => !priorSeason || id === 'games').map(([id, label]) => (
          <button
            key={id}
            aria-pressed={id === view}
            onClick={() => id !== view && switchView(id)}
            className="min-h-11 border-b-2 border-transparent px-1 text-sm font-semibold text-text-secondary hover:bg-surface-hover aria-pressed:border-gold aria-pressed:bg-surface-raised aria-pressed:text-metadata-accent"
          >
            {label}
          </button>
        ))}
      </nav>
      <section aria-label="Archive filters" className={panel}>
        <div className="flex flex-wrap items-center justify-between">
          <h2 className="font-display text-2xl tracking-wide">{views[view] || 'Archive'}</h2>
          <button
            className={link}
            onClick={() => change({ view: Object.hasOwn(views, view) ? view : 'timeline' }, true)}
          >
            Reset filters
          </button>
        </div>
        {publications && c && (
          <p className="mb-3 text-sm text-text-secondary">
            {c.start
              ? 'Retained editions · ' + dateLabel(c.start) + ' – ' + dateLabel(c.end)
              : 'No retained editions'}
            <br />
            In date range · {c.verified} verified dates · {c.gaps - c.flagged} missing
            {c.flagged > 0 && ' · ' + c.flagged + ' with an earlier valid edition'}
          </p>
        )}
        {view === 'games' && (
          <p className={'mb-3 ' + muted}>
            Recorded competitive finals and verified off-days. Seven-day totals include all retained finals
            through each game date, even outside your filters. IP uses baseball innings notation.
          </p>
        )}
        {view !== 'trends' && (
          <>
            <div className="grid grid-cols-2 items-end gap-3 text-xs text-text-secondary md:grid-cols-3 xl:grid-cols-5 [&_label]:min-w-0">
              {view === 'timeline' && (
                <div className="col-span-2 md:col-span-1">
                  {select('category', 'Records', Object.entries(categories), 'milestones', (v) =>
                    change({
                      category: v,
                      comparison: '',
                      state: '',
                      ...(arm(v)
                        ? {
                            month:
                              get('month') ||
                              get('from').slice(0, 7) ||
                              get('through').slice(0, 7) ||
                              c?.end?.slice(0, 7) ||
                              months[0][0],
                            from: '',
                            through: '',
                          }
                        : {}),
                    }),
                  )}
                </div>
              )}
              {view === 'games' && select('season', 'Season', ['2023','2024','2025','2026'].map(y => [y, y]), season, y => change({season: y, view: 'games', competition: get('competition')}, true))}
              {view === 'games' && select('competition', 'Competition', [['regular','Regular season'],['postseason','Postseason'],['competitive','All competitive']], 'regular')}
              {view === 'games' &&
                select('category', 'Records', Object.entries(games), 'all', (v) =>
                  change({ category: v, coverage: '' }),
                )}
              {select(
                'month',
                'Month',
                [...(!arm(category) ? [['', 'All months']] : []), ...months.map(([month,label]) => [season + month.slice(4),label])],
                '',
                (month) => change({ month, from: '', through: '' }),
              )}
              {select(
                'order',
                'Sort by date',
                [
                  ['newest', 'Newest first'],
                  ['oldest', 'Oldest first'],
                ],
                'newest',
              )}
              {publications && category !== 'missing' && (
                <>
                  {select('state', 'Published state', [
                    ['', 'All states'],
                    ...[...new Set([...(c?.states || []), get('state')].filter(Boolean))].map((v) => [v, v]),
                  ])}
                  {select(
                    'comparison',
                    'Team comparison',
                    [['', 'All comparisons'], ...Object.entries(outcomes)],
                    '',
                    (comparison) =>
                      change({
                        comparison,
                        ...(category === 'milestones' && comparison ? { category: 'all' } : {}),
                      }),
                  )}
                </>
              )}
              {view === 'games' &&
                category !== 'off_day' &&
                select('coverage', '7-day coverage', Object.entries(coverage), 'all')}
            </div>
            <details className="mt-2">
              <summary className="w-fit cursor-pointer py-2 text-sm text-brand-blue">
                Custom date range
              </summary>
              <form
                key={key}
                className="flex flex-wrap items-end gap-2 text-xs"
                onSubmit={(e) => {
                  e.preventDefault()
                  change({
                    ...Object.fromEntries(new FormData(e.currentTarget)),
                    month: arm(category) ? get('month') : '',
                  })
                }}
              >
                {['from', 'through'].map((k) => (
                  <label key={k} className="w-full sm:w-44">
                    {k === 'from' ? 'From' : 'Through'} (inclusive)
                    <input
                      type="date"
                      name={k}
                      min={season + '-01-01'}
                      max={season + '-12-31'}
                      defaultValue={get(k)}
                      className="mt-1 block min-h-11 w-full min-w-0 rounded border border-line-default bg-field px-2 text-base [color-scheme:dark]"
                    />
                  </label>
                ))}
                <button className={button}>Apply dates</button>
              </form>
            </details>
            {active.length > 0 && (
              <p className="mt-1 break-words text-xs text-metadata-accent">{active.join(' · ')}</p>
            )}
            {category === 'milestones' && (
              <p className={muted}>
                First edition, Team State changes and corrections. Choose a pitcher change category to explore
                workload or deployment by month.
              </p>
            )}
            {arm(category) && (
              <p className={muted}>
                Each date is compared with the preceding day, even across month boundaries. Reading a month
                can take several seconds. Comparisons can be partial.
                {c && ' ' + c.comparable + ' matching dates have comparison evidence.'}
              </p>
            )}
          </>
        )}
      </section>
      <div
        role="region"
        ref={top}
        tabIndex={-1}
        className="mt-4 focus:outline-none"
        aria-label="Archive results"
      >
        {result.error ? (
          <p role="alert">
            The archive changed or this selection could not be loaded. Check filters or{' '}
            <button className={link} onClick={refresh}>
              Refresh archive
            </button>
            .
          </p>
        ) : !data || result.loading ? (
          <p role="status" className={muted}>
            Loading {arm(category) ? 'published pitcher comparisons' : views[view]}…
          </p>
        ) : view === 'trends' ? (
          <Trends team={team} data={data} selected={url.get('pitcher') || ''} change={change} />
        ) : (
          <>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p role="status" className="text-sm text-text-secondary">
                <strong className="text-text-primary">{data.count}</strong> matching {countLabel}
                {view === 'games' && c.start && ' · ' + dateLabel(c.start) + ' – ' + dateLabel(c.end)}
              </p>
              {pager()}
            </div>
            {view === 'games' && <TeamWindowWorkload work={c.workload} />}
            <Records key={key + data.selection} {...{ team, data, category, Badge, Details, refresh }} />
            <div className="mt-4 flex justify-end">{pager()}</div>
          </>
        )}
      </div>
    </div>
  )
}
