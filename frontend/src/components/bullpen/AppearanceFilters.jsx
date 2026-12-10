import { useSearchParams } from 'react-router-dom'
import { getPitcherAppearanceFilters } from '../../utils/api'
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
const officialDate = (s) =>
  /^\d{4}-\d{2}-\d{2}$/.test(s) &&
  Number.isFinite(Date.parse(s)) &&
  new Date(s).toISOString().slice(0, 10) === s
export function Select({ label, value, options, onChange, disabled, describedBy }) {
  return (
    <label>
      {label}
      <select
        aria-label={label}
        aria-describedby={describedBy}
        className={field}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map(([id, text]) => (
          <option key={id} value={id}>
            {text}
          </option>
        ))}
      </select>
    </label>
  )
}
export default function AppearanceFilters({ pitcherId, prefix, title, keys, Content }) {
  const [url, setUrl] = useSearchParams()
  const val = (k) => url.get(prefix + k) ?? ''
  const competition = val('Competition') || 'competitive',
    scope = val('Scope') || 'all'
  function change(key, value, clear = []) {
    setUrl(
      (prev) => {
        const next = new URLSearchParams(prev)
        for (const k of clear) next.delete(prefix + k)
        if (key) {
          if (value) next.set(prefix + key, value)
          else next.delete(prefix + key)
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
      Reset {title} filters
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
      (k) => k.startsWith(prefix) && (!keys.includes(k.slice(prefix.length)) || url.getAll(k).length !== 1),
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
  if (invalid)
    return (
      <section className={panel}>
        Unsupported {title} filters. {resetBtn}
      </section>
    )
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
        <h2 className={heading}>{title}</h2>
        <div className="mt-2 grid grid-cols-2 gap-2 text-xs text-chalk300 md:grid-cols-3 xl:grid-cols-6">
          <div>
            <Select
              describedBy={!byDate && season ? 'gl-season-coverage' : undefined}
              label="Season"
              value={season}
              disabled={!years.length}
              options={[['dates', 'By date'], ...years.map((s) => [s.year, s.year])]}
              onChange={(v) => change('Season', v, ['From', 'Through', 'Opponent', 'Venue'])}
            />
            {!byDate && season && (
              <p id="gl-season-coverage" className={'mt-1 ' + hint}>
                {years.find((s) => String(s.year) === season)?.coverage}
              </p>
            )}
          </div>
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
      </section>
      {bounds.first ? (
        <Content
          key={JSON.stringify([pitcherId, query])}
          {...{ pitcherId, query, change, reset }}
          clubs={data.clubs}
          view={Object.fromEntries(keys.map((k) => [k, val(k)]))}
        />
      ) : (
        <p className={panel}>No qualified appearance history for this selection.</p>
      )}
    </div>
  )
}
