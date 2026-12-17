import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { buildTeamHistoryHref } from '../../utils/evidenceLinks'
import { buildDiscoveryResultHref, useDiscoverySearch } from '../search/SearchPage'

// Navigation labels only. The archive owns edition availability and historical attribution.
const divisions = {
  'AL East': {
    BAL: 'Baltimore Orioles',
    BOS: 'Boston Red Sox',
    NYY: 'New York Yankees',
    TB: 'Tampa Bay Rays',
    TOR: 'Toronto Blue Jays',
  },
  'AL Central': {
    CWS: 'Chicago White Sox',
    CLE: 'Cleveland Guardians',
    DET: 'Detroit Tigers',
    KC: 'Kansas City Royals',
    MIN: 'Minnesota Twins',
  },
  'AL West': {
    ATH: 'Athletics',
    HOU: 'Houston Astros',
    LAA: 'Los Angeles Angels',
    SEA: 'Seattle Mariners',
    TEX: 'Texas Rangers',
  },
  'NL East': {
    ATL: 'Atlanta Braves',
    MIA: 'Miami Marlins',
    NYM: 'New York Mets',
    PHI: 'Philadelphia Phillies',
    WSH: 'Washington Nationals',
  },
  'NL Central': {
    CHC: 'Chicago Cubs',
    CIN: 'Cincinnati Reds',
    MIL: 'Milwaukee Brewers',
    PIT: 'Pittsburgh Pirates',
    STL: 'St. Louis Cardinals',
  },
  'NL West': {
    AZ: 'Arizona Diamondbacks',
    COL: 'Colorado Rockies',
    LAD: 'Los Angeles Dodgers',
    SD: 'San Diego Padres',
    SF: 'San Francisco Giants',
  },
}

const topics = [
  ['Overview', 'Season summaries and recorded appearances'],
  ['Workload & Deployment', 'Rest, outing frequency and entry situations'],
  ['Performance', 'Run prevention and opponent results'],
  ['Arsenal', 'Pitch mix, velocity and location'],
  ['Game Log', 'Outing details and pitch sequences'],
]
const card = 'min-w-0 rounded-md border border-dirt bg-dugout p-4 sm:p-5'
const title = 'font-display text-2xl tracking-wide text-chalk100 sm:text-3xl'
const label = 'font-mono text-xs uppercase tracking-wider text-metadata-accent'
const action = 'inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand-blue hover:underline'

// Decorative plan of a ballpark. No measured location or analytical data.
function Ballpark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 320 220"
      fill="none"
      className="pointer-events-none absolute -top-20 right-3 hidden h-52 text-brand-blue lg:block"
    >
      <defs>
        <pattern
          id="grass"
          patternUnits="userSpaceOnUse"
          width="22"
          height="22"
          patternTransform="rotate(45)"
        >
          <rect width="11" height="22" fill="currentColor" opacity=".06" />
        </pattern>
      </defs>
      <g stroke="currentColor">
        <path opacity=".3" d="M160 209 17 66 Q160 -58 303 66Z" />
        <path opacity=".8" fill="url(#grass)" d="M160 200 30 70 Q160 -44 290 70Z" />
        <path opacity=".45" strokeDasharray="4 5" d="M160 6V214M15 151H305M61 101Q160 12 259 101" />
        <path fill="currentColor" fillOpacity=".13" d="M160 200l-64-64a66 66 0 0 1 128 0Z" />
      </g>
      <g className="text-metadata-accent" stroke="currentColor">
        <path d="M160 200l-49-49 49-49 49 49Z" />
        <circle cx="160" cy="154" r="6" />
        <path d="M157 154h6" />
        {[
          [111, 151],
          [160, 102],
          [209, 151],
          [160, 200],
        ].map(([x, y]) => (
          <path
            key={x + '-' + y}
            transform={`translate(${x} ${y})`}
            d="M0 -4l4 4 -4 4 -4 -4Z"
            fill="currentColor"
          />
        ))}
      </g>
    </svg>
  )
}

function Discovery({ inputRef }) {
  const { query, onQueryChange, payload, error, loading, onRetry } = useDiscoverySearch()
  const groups = Array.isArray(payload?.groups)
    ? payload.groups.filter((g) => ['pitcher', 'team'].includes(g?.entity_type))
    : []
  const partial =
    groups.length < 2 || groups.some((g) => g.status !== 'available' || !Array.isArray(g.results))
  const results = groups
    .flatMap((g) =>
      g.status === 'available' && Array.isArray(g.results)
        ? g.results.filter((r) => r?.entity_type === g.entity_type && r.primary_label)
        : [],
    )
    .map((r) => ({
      name: r.primary_label,
      type: r.entity_type === 'team' ? 'Team Board' : 'Pitcher',
      href:
        r.entity_type === 'team'
          ? buildDiscoveryResultHref(r)
          : buildDiscoveryResultHref(r),
    }))
    .filter((r) => r.href && r.name)
  return (
    <section aria-label="Pitcher and team search" className="relative mt-2 border-b border-dirt pb-6">
      <Ballpark />
      <div className="max-w-xl">
        <p className="text-sm leading-relaxed text-chalk300 sm:text-base">
          BaseballOS tracks how MLB teams use their pitchers. Explore past bullpen reports or follow a pitcher
          from season totals to individual pitches.
        </p>
        <label className="mt-4 block text-sm font-semibold text-chalk100" htmlFor="offseason-search">
          Find a pitcher or team
        </label>
        <div className="mt-2 flex min-h-12 items-center gap-3 rounded border border-line-strong bg-surface-raised px-3 focus-within:ring-2 focus-within:ring-line-focus">
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="shrink-0 text-metadata-accent"
          >
            <circle cx="8" cy="8" r="6" />
            <path d="M13 13l6 6" />
          </svg>
          <input
            id="offseason-search"
            ref={inputRef}
            type="search"
            value={query}
            autoComplete="off"
            placeholder="Try Jesse Chavez or Red Sox"
            onChange={(e) => onQueryChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onQueryChange('')
            }}
            className="min-h-12 w-full min-w-0 bg-transparent text-base text-chalk100 placeholder:text-text-tertiary focus:outline-none"
          />
        </div>
        <div aria-live="polite" className="text-sm text-chalk300">
          {query.trim() &&
            (query.trim().length < 2 ? (
              <p className="mt-2">Enter at least two characters.</p>
            ) : loading ? (
              <p className="mt-2">Searching…</p>
            ) : error || payload?.status === 'unavailable' || !groups.length ? (
              <p>
                Search is unavailable.{' '}
                <button className={action} onClick={onRetry}>
                  Retry search
                </button>
              </p>
            ) : (
              <>
                {partial && (
                  <p className="mt-2">
                    Some results are unavailable.{' '}
                    <button className={action} onClick={onRetry}>
                      Retry search
                    </button>
                  </p>
                )}
                {!partial && !results.length && <p className="mt-2">No matching pitchers or teams.</p>}
                <ul>
                  {results.map((r) => (
                    <li key={r.href}>
                      <Link
                        className="flex min-h-11 items-center justify-between gap-2 border-b border-dirt text-chalk100 hover:text-amber"
                        to={r.href}
                      >
                        {r.name}
                        <span className="shrink-0 text-xs text-brand-blue">{r.type} →</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </>
            ))}
        </div>
      </div>
    </section>
  )
}

export function TeamDirectory({compact = false}) {
  const [division, setDivision] = useState('AL East')
  return (
        <section className={card}>
          <h2 className={title}>Team Board archive and pitching staff</h2>
          <p className="mt-1 text-sm text-chalk300">
            Choose a club for its pitching staff, historical games and dated editions.
          </p>
           {compact ? <label className="block mt-3">Division <select className="min-h-11 bg-field" value={division} onChange={event=>setDivision(event.target.value)}>{Object.keys(divisions).map(name=><option key={name}>{name}</option>)}</select></label> : <div role="group" aria-label="Division"  className="mt-4 grid grid-cols-3 gap-1">
            {Object.keys(divisions).map((name) => (
              <button
                key={name}
                aria-pressed={name === division}
                onClick={() => setDivision(name)}
                className="min-h-11 rounded-sm border border-dirt text-xs font-semibold text-chalk300 hover:bg-surface-hover aria-pressed:border-gold aria-pressed:bg-gold/10 aria-pressed:text-metadata-accent sm:text-sm"
              >
                {name}
              </button>
            ))}
          </div>}
          <ul aria-label={division} className="mt-3 divide-y divide-dirt">
            {Object.entries(divisions[division]).map(([code, name]) => (
              <li key={code} className="flex items-center justify-between gap-2">
                <Link
                  className="flex min-h-11 items-center gap-3 text-sm text-chalk100 hover:text-brand-blue"
                  to={'/bullpen?team='+code}
                >
                  <span className="w-9 font-mono text-xs text-brand-blue">{code}</span>
                  {name}
                  <span className="ml-auto text-brand-blue" aria-hidden="true">
                    →
                  </span>
                </Link>
                <Link className={action} to={buildTeamHistoryHref(code)} aria-label={code+' archive'}>Archive</Link>
              </li>
            ))}
          </ul>
        </section>
  )
}

export default function OffseasonHome() {
  const input = useRef(null)
  return (
    <>
      <Discovery inputRef={input} />
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <TeamDirectory />
        <section className={card}>
          <h2 className={title}>Pitcher profiles</h2>
          <p className="mt-1 text-sm text-chalk300">
            Explore recorded seasons and postseason outings. Coverage varies by appearance and measurement.
          </p>
          <dl className="mt-3 divide-y divide-dirt">
            {topics.map(([name, detail]) => (
              <div key={name} className="py-2">
                <dt className="text-sm font-semibold text-chalk100">{name}</dt>
                <dd className="mt-0.5 text-sm text-chalk300">{detail}</dd>
              </div>
            ))}
          </dl>
          <button
            className={action}
            onClick={() => {
              input.current.focus()
              input.current.select()
            }}
          >
            Find a pitcher <span aria-hidden="true">↑</span>
          </button>
        </section>
      </div>
      <aside className="my-5 border-l-2 border-gold pl-4">
        <h2 className={label}>Daily intelligence</h2>
        <p className="mt-1 text-sm text-chalk300">
          Current bullpen availability returns when competitive games support a verified Tonight edition.
        </p>
      </aside>
    </>
  )
}
