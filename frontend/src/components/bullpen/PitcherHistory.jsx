import { Fragment, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useFetch } from '../../hooks/useFetch'
import { downloadPitcherHistory, getPitcherHistory } from '../../utils/api'
import { ErrorState, LoadingPane } from '../UI'
import { PitcherPublicationHistory } from './PitcherPerformanceHistory'
import { Select } from './AppearanceFilters'

const views = {
  timeline: 'Timeline',
  membership: 'Career Membership',
  transactions: 'Transactions',
  publications: 'Published Intelligence',
  evidence: 'Evidence',
}
const captions = {
  timeline: 'Selected milestones from recorded seasons. Roster and transaction coverage varies by date.',
  membership:
    'Consecutive observations are grouped by club and roster status. Dates between observations remain unknown. Date filters include whole groups that overlap.',
  transactions:
    'Archived movements and confirmed daily updates. A daily movement requires same-date roster evidence.',
  publications: 'Historical team editions that cite this pitcher. Labels reflect the original publication.',
  evidence: 'Public references for recorded outings, roster records, transactions and frozen editions.',
}
const controls = [
  'view',
  'season',
  'from',
  'through',
  'club',
  'category',
  'status',
  'q',
  'sort',
  'page',
  'selection',
  'record',
  'date_basis',
  'edition',
  'competition',
  'read',
]
const button =
  'min-h-10 rounded px-3 text-sm text-amber focus-visible:ring-2 focus-visible:ring-amber disabled:text-chalk400'
const field =
  'mt-1 block h-10 w-full min-w-0 rounded border border-line-default bg-field px-2 text-sm text-chalk100'
const panel = 'card min-w-0 p-3 sm:p-4'
const pretty = (key) => key.replaceAll('_', ' ')
const show = (v) => (v === null || v === undefined || v === '' ? 'Unknown' : String(v))
const pairs = (xs) => (xs || []).map((x) => [x, x])

function WeeklyEditions({ pitcherId, latest }) {
  const [open, setOpen] = useState(false)
  return (
    <div className={panel}>
      <button className={button} aria-expanded={open} onClick={() => setOpen(!open)}>
        Compare weekly published roles and arm reads
      </button>
      {open && <PitcherPublicationHistory pitcherId={pitcherId} initialDate={latest} />}
    </div>
  )
}

const categoryLabel = (value) =>
  ({
    active_roster: 'Active roster',
    'active roster': 'Active roster',
    'forty man roster': '40-man roster',
    ACTIVE: 'Active',
    '40_MAN_ONLY': '40-man only',
    MINORS: 'Minor league status',
    NON_ROSTER: 'Non-roster',
    IL_10: '10-day injured list',
    IL_15: '15-day injured list',
    IL_60: '60-day injured list',
    RESTRICTED: 'Restricted list',
    BEREAVEMENT: 'Bereavement list',
  })[value] || value
function Details({ row, pitcherId, club }) {
  const { observations, ...details } = row.details
  const evidenceLink = (id) =>
    '/pitcher/' + pitcherId + '?tab=history&history_view=evidence&history_record=' + encodeURIComponent(id)
  const viewedInterval = row.family === 'Membership'
  const metadata = {
    status: row.status,
    record: row.id,
    [row.family === 'Publication' ? 'published_at' : 'observed_at']: row.observed,
    ...(row.family === 'Transaction'
      ? { origin: club(row.origin), destination: club(row.organization) }
      : {}),
    ...details,
  }
  return (
    <details>
      <summary className="cursor-pointer py-1 text-amber">
        {categoryLabel(row.category)}
        {observations && (
          <span className="block text-xs text-chalk200">
            {details.first_supported} – {details.last_supported} · {observations.length} dated observations
          </span>
        )}
        {viewedInterval && (
          <span className="block text-xs text-chalk200">
            Roster interval · {row.represented} to {show(details.end_observation_date)} (exclusive)
          </span>
        )}
        {row.family === 'Publication' && (
          <span className="block text-xs text-chalk200">
            {details.edition} · {row.observed?.replace('T', ' ')}
          </span>
        )}
      </summary>
      <dl className="my-2 grid gap-2 whitespace-normal break-words text-xs">
        {Object.entries(metadata).map(([key, value]) => (
          <div key={key}>
            <dt className="capitalize text-chalk300">{pretty(key)}</dt>
            <dd>
              {key === 'public_reference' ? (
                <a className="text-amber underline" href={value}>
                  Open historical edition
                </a>
              ) : (
                show(value)
              )}
            </dd>
          </div>
        ))}
      </dl>
      {row.family === 'Appearance' && (
        <Link
          className="mb-2 block text-xs text-amber underline"
          to={
            '/pitcher/' +
            pitcherId +
            '?tab=game-log&logSeason=' +
            row.represented.slice(0, 4) +
            '&logCompetition=' +
            row.details.competition +
            '&logClub=' +
            row.organization +
            '&logScope=all'
          }
        >
          Open season Game Log
        </Link>
      )}
      {observations ? (
        <ul aria-label="Dated evidence" className="max-h-56 overflow-y-auto">
          {observations.map(([day, id]) => (
            <li key={id}>
              <Link className="text-xs text-amber underline" to={evidenceLink(id)}>
                {day} · {id}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Link className="text-xs text-amber underline" to={evidenceLink(row.id)}>
          View evidence record
        </Link>
      )}
    </details>
  )
}

export default function PitcherHistory({ pitcherId }) {
  const [url, setUrl] = useSearchParams()
  const query = Object.fromEntries(
    controls.filter((k) => url.has('history_' + k)).map((k) => [k, url.get('history_' + k)]),
  )
  const view = query.view || 'timeline'
  const key = new URLSearchParams(query).toString()
  const result = useFetch(
    async (opts) => ({ key, payload: await getPitcherHistory(pitcherId, query, opts) }),
    [pitcherId, key],
  )
  const data =
    result.data?.key === key && String(result.data.payload.pitcher_id) === String(pitcherId)
      ? result.data.payload
      : null
  const [selected, setSelected] = useState({ token: '', ids: [] })
  const ids = selected.token === data?.selection ? selected.ids : []
  const [mode, setMode] = useState('all'),
    [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const controller = useRef(null)
  useEffect(() => {
    setMessage('')
    setBusy(false)
    return () => controller.current?.abort()
  }, [key, pitcherId])
  function change(updates, reset = false) {
    setUrl(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (reset) controls.filter((k) => k !== 'view').forEach((k) => next.delete('history_' + k))
        next.delete('history_page')
        next.delete('history_selection')
        for (const [k, v] of Object.entries(updates)) {
          if (v) next.set('history_' + k, v)
          else next.delete('history_' + k)
        }
        return next
      },
      { preventScrollReset: true },
    )
  }
  function toggle(id) {
    setSelected({ token: data.selection, ids: ids.includes(id) ? ids.filter((v) => v !== id) : [...ids, id] })
  }
  async function download() {
    if (!exportView || !downloadable) return
    const ctl = new AbortController()
    controller.current = ctl
    setBusy(true)
    setMessage('')
    try {
      const blob = await downloadPitcherHistory(
        pitcherId,
        {
          ...query,
          view,
          dataset: 'editions',
          selection: data.selection,
          mode,
          ids: mode === 'selected' ? ids.join(',') : undefined,
        },
        ctl.signal,
      )
      const u = URL.createObjectURL(blob),
        a = document.createElement('a')
      a.href = u
      a.download = 'pitcher_' + pitcherId + '_' + view + '_editions_' + (query.season || 'all') + '.csv'
      document.body.append(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(u), 60000)
      setMessage('CSV downloaded.')
    } catch (error) {
      if (!ctl.signal.aborted) setMessage(error.message)
    } finally {
      if (!ctl.signal.aborted) setBusy(false)
    }
  }
  const active = Object.entries(query).filter(([k]) => !['view', 'page', 'selection', 'sort'].includes(k))
  const club = (id) => data?.club_labels?.[id] || (id ? 'Club ' + id + ' (name unavailable)' : '—')
  const select = (k, label, opts, initial = '') => (
    <Select label={label} value={query[k] || initial} options={opts} onChange={(v) => change({ [k]: v })} />
  )
  const page = Number(query.page || 1)
  const [membershipTable, setMembershipTable] = useState(false)
  const chronology = view === 'timeline' || (view === 'membership' && !membershipTable)
  const exportView = data?.exports_enabled === true && ['timeline', 'evidence', 'publications'].includes(view)
  const eligibleOnPage = (data?.records || []).filter((row) => row.family === 'Publication').length
  const downloadable = mode === 'selected' ? ids.length : mode === 'page' ? eligibleOnPage : data?.exportable
  function choice(row) {
    if (!exportView || row.family !== 'Publication') return null
    return (
      <input
        type="checkbox"
        aria-label={'Select ' + row.id}
        checked={ids.includes(row.id)}
        disabled={!ids.includes(row.id) && ids.length >= 200}
        onChange={() => toggle(row.id)}
      />
    )
  }
  const summaryLabel =
    view === 'publications'
      ? 'Published read'
      : view === 'evidence'
        ? 'Authority'
        : view === 'membership'
          ? 'End observation'
          : 'Origin'
  const summaryValue = (r) =>
    view === 'publications'
      ? show(r.details.published_read)
      : view === 'evidence'
        ? r.details.authority
        : view === 'membership'
          ? show(r.details.last_supported ?? r.details.end_observation_date)
          : club(r.origin)

  return (
    <section className="mt-4 min-w-0 space-y-4" aria-label="History and evidence workspace">
      <nav
        aria-label="Historical views"
        className="flex flex-wrap gap-1 rounded border border-dirt bg-field p-1"
      >
        {Object.entries(views).map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-current={view === id ? 'page' : undefined}
            className={button + ' aria-[current=page]:bg-dirt aria-[current=page]:text-chalk100'}
            onClick={() =>
              change({
                view: id,
                category: '',
                status: '',
                date_basis: '',
                edition: '',
                read: '',
                record: '',
                competition: '',
              })
            }
          >
            {label}
          </button>
        ))}
      </nav>
      <div className={panel}>
        <h2 className="font-display text-2xl text-chalk100">{views[view] || 'Unknown historical view'}</h2>
        <p className="mt-1 text-sm text-chalk300">{captions[view]}</p>
        <div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
          {[
            ['Matching records', data?.n],
            ['Earliest record', data?.first],
            ['Latest record', data?.latest],
            ['Seasons in this view', data?.years?.length],
          ].map(([l, v]) => (
            <div className="border-l border-dirt pl-3" key={l}>
              <div className="text-xs text-chalk300">{l}</div>
              <strong>{result.loading ? '…' : (v ?? '—')}</strong>
            </div>
          ))}
        </div>
      </div>
      <div className={panel}>
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg">Research filters</h3>
          <button className={button} onClick={() => change({}, true)}>
            Reset filters
          </button>
        </div>
        <div className="grid min-w-0 grid-cols-2 gap-3 text-xs text-chalk300 sm:grid-cols-4">
          <form
            className="col-span-2"
            key={query.q || ''}
            onSubmit={(e) => {
              e.preventDefault()
              change({ q: new FormData(e.currentTarget).get('search').trim() })
            }}
          >
            <div>
              <label htmlFor="history-search">Search records</label>
              <div className="flex items-end">
                <input
                  id="history-search"
                  name="search"
                  type="search"
                  maxLength="120"
                  defaultValue={query.q || ''}
                  className={field}
                />
                <button className={button}>Search</button>
              </div>
            </div>
          </form>
          {select('club', 'Historical organization', [
            ['', 'All organizations'],
            ...(data?.clubs || []).map((id) => [id, club(id)]),
          ])}
          {select(
            'sort',
            'Sort by',
            [
              ['newest', 'Newest first'],
              ['oldest', 'Oldest first'],
              ['category', 'Category'],
              ['organization', 'Organization'],
            ],
            'newest',
          )}
          {['from', 'through'].map((k) => (
            <label className="min-w-0" key={k}>
              {k === 'from' ? 'From' : 'Through'}
              <span className="relative block">
                <input
                  type="date"
                  aria-label={k === 'from' ? 'From' : 'Through'}
                  className={field + ' peer'}
                  value={query[k] || ''}
                  max={k === 'from' ? query.through : undefined}
                  min={k === 'through' ? query.from : undefined}
                  onChange={(e) => change({ [k]: e.target.value })}
                />
                {!query[k] && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-px flex items-center rounded bg-field px-2 text-sm peer-focus:hidden"
                  >
                    Any date
                  </span>
                )}
              </span>
            </label>
          ))}
          {select('category', 'Record category', [
            ['', 'All categories'],
            ...(data?.categories || []).map((v) => [v, categoryLabel(v)]),
          ])}
          {['timeline', 'evidence'].includes(view) &&
            (data?.categories?.includes('First recorded outing') || query.competition) &&
            select('competition', 'Competition', [
              ['', 'All records'],
              ['regular', 'Regular season outings only'],
              ['postseason', 'Postseason outings only'],
            ])}
          {select('status', 'Evidence status', [['', 'All statuses'], ...pairs(data?.statuses)])}
          {view === 'publications' &&
            select('edition', 'Edition', [['', 'All editions'], ...pairs(data?.editions)])}
          {view === 'publications' &&
            !!data?.reads?.length &&
            select('read', 'Published availability', [['', 'All published reads'], ...pairs(data.reads)])}
          {['publications', 'transactions'].includes(view) &&
            select(
              'date_basis',
              'Filter dates by',
              [
                ['represented', 'Represented date'],
                view === 'transactions' ? ['effective', 'Effective date'] : ['published', 'Publication date'],
              ],
              'represented',
            )}
        </div>
        {!!data?.years?.length && (
          <fieldset className="mt-3 flex flex-wrap gap-3 text-xs">
            <legend className="text-chalk300">Represented seasons</legend>
            {data.years.map((year) => {
              const years = (query.season || '').split(',').filter(Boolean),
                s = String(year)
              return (
                <label key={year}>
                  <input
                    type="checkbox"
                    checked={years.includes(s)}
                    onChange={() =>
                      change({
                        season: (years.includes(s) ? years.filter((x) => x !== s) : [...years, s])
                          .sort()
                          .join(','),
                      })
                    }
                  />{' '}
                  {year}
                </label>
              )
            })}
          </fieldset>
        )}
        {active.length > 0 && (
          <p className="mt-3 break-words text-xs text-chalk300">
            {active.map(([k, v]) => pretty(k) + ' · ' + v).join(' / ')}
          </p>
        )}
      </div>
      {result.loading || (!result.error && !data) ? (
        <LoadingPane message="Loading historical records…" />
      ) : result.error ? (
        <ErrorState
          message={result.error}
          onRetry={() => {
            change({ page: '', selection: '' })
            result.refetch()
          }}
        />
      ) : (
        data && (
          <div className={panel}>
            {exportView && (
              <p className="mb-2 text-xs text-chalk300">
                CSV includes BaseballOS editions and published reads only. Club IDs and provider facts are
                excluded.
              </p>
            )}
            <div className="flex flex-wrap items-end justify-between gap-2">
              <p className="text-sm">
                {data.n} matching
                {exportView && (
                  <>
                    {' '}
                    · {data.exportable} exportable · {ids.length} selected
                  </>
                )}
              </p>
              {exportView && (
                <div className="flex flex-wrap items-end gap-1 text-xs">
                  <Select
                    label="CSV population"
                    value={mode}
                    onChange={setMode}
                    options={Object.entries({
                      all: 'All matching editions',
                      page: 'Editions on this page',
                      selected: 'Selected editions',
                    })}
                  />
                  <button className={button} disabled={busy || !downloadable} onClick={download}>
                    {busy ? 'Preparing…' : 'Download CSV'}
                  </button>
                </div>
              )}
            </div>
            <p aria-live="polite" className="text-xs">
              {exportView &&
                (message ||
                  (ids.length === 200
                    ? '200 records selected. Use all matching editions for a larger export.'
                    : ''))}
            </p>
            {view === 'membership' && (
              <div className="my-2 flex gap-1">
                {[
                  [false, 'Season timeline'],
                  [true, 'Membership table'],
                ].map(([v, l]) => (
                  <button
                    key={l}
                    aria-pressed={membershipTable === v}
                    className={button + ' aria-pressed:bg-dirt'}
                    onClick={() => setMembershipTable(v)}
                  >
                    {l}
                  </button>
                ))}
              </div>
            )}
            {!data.records.length ? (
              <p className="my-5 text-sm text-chalk300">No supported records match this selection.</p>
            ) : chronology ? (
              <ol aria-label={views[view] + ' records'} className="my-3 space-y-2">
                {data.records.map((r, i) => {
                  const dateLength = view === 'membership' ? 4 : 7
                  const group = r.represented.slice(0, dateLength)
                  return (
                    <li key={r.id}>
                      {(!i || data.records[i - 1].represented.slice(0, dateLength) !== group) && (
                        <h3 className="my-3 text-xs font-mono text-chalk300">{group}</h3>
                      )}
                      <div
                        className={
                          'flex items-start gap-3 rounded border-l-2 bg-field p-3 ' +
                          (r.family === 'Transaction' ? 'border-amber' : 'border-chalk400')
                        }
                      >
                        {choice(r)}
                        <div className="min-w-0">
                          <div className="text-xs text-chalk300">
                            {r.represented} · {club(r.organization)} · {r.family}
                          </div>
                          <Details row={r} pitcherId={pitcherId} club={club} />
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ol>
            ) : (
              <div
                role="region"
                aria-label={views[view] + ' records'}
                tabIndex={0}
                className="mt-3 max-w-full overflow-x-auto"
              >
                <table className="w-full min-w-[600px] text-left text-sm">
                  <thead className="border-b border-dirt text-xs text-chalk300">
                    <tr>
                      {[
                        ...(exportView ? ['Select'] : []),
                        'Baseball date',
                        'Record and evidence',
                        'Organization',
                        summaryLabel,
                        'Evidence status',
                      ].map((h) => (
                        <th className="p-2" key={h}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.records.map((r, i) => (
                      <Fragment key={r.id}>
                        {view === 'publications' &&
                          (!i || data.records[i - 1].represented !== r.represented) && (
                            <tr>
                              <th colSpan={6} className="bg-field p-2 text-left font-mono text-xs">
                                Represented {r.represented}
                              </th>
                            </tr>
                          )}
                        <tr className="border-b border-dirt align-top">
                          {exportView && <td className="p-2">{choice(r)}</td>}
                          <td className="whitespace-nowrap p-2 font-mono text-xs">{r.represented}</td>
                          <td className="p-2">
                            <Details row={r} pitcherId={pitcherId} club={club} />
                          </td>
                          <td className="p-2">{club(r.organization)}</td>
                          <td className="p-2">{summaryValue(r)}</td>
                          <td className="p-2">{r.status}</td>
                        </tr>
                      </Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {data.n > data.page_size && (
              <div className="mt-2 flex items-center justify-between">
                <button
                  className={button}
                  disabled={page === 1}
                  onClick={() => change({ page: String(page - 1), selection: data.selection })}
                >
                  Previous
                </button>
                <span className="text-xs">
                  Page {page} of {Math.ceil(data.n / data.page_size)}
                </span>
                <button
                  className={button}
                  disabled={page * data.page_size >= data.n}
                  onClick={() => change({ page: String(page + 1), selection: data.selection })}
                >
                  Next
                </button>
              </div>
            )}
          </div>
        )
      )}
      {view === 'publications' && data && !result.loading && (
        <WeeklyEditions pitcherId={pitcherId} latest={data.latest} />
      )}
    </section>
  )
}
