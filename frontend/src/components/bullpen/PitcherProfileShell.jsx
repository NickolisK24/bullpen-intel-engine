import { buildTeamBoardHref } from '../../utils/evidenceLinks'
import { PITCHER_READ_LABELS, APPROVED_ROLE_LABELS } from '../../utils/pitcherLabels'
import { DATA_THROUGH_LABEL } from '../../utils/bullpenConcepts'
import { productCurrentDateFromFreshness, workloadAppearanceDetailLabel } from '../../utils/appearanceLanguage'

function profileAge(pitcher, day, latest) {
  if (!day) return null
  if (day === pitcher?.age_as_of) return pitcher.age
  const birth = pitcher?.birth_date
  if (!birth || !latest || day < birth || day > latest || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return null
  const parsed = new Date(day)
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== day) return null
  const yearDifference = Number(day.slice(0, 4)) - Number(birth.slice(0, 4))
  return yearDifference - Number(day.slice(5) < birth.slice(5))
}

function Fact({ label, value, detail, tone, secondary = false }) {
  return <div className={secondary ? 'mt-1 flex flex-wrap items-baseline gap-x-1 text-xs' : 'min-w-0'}>
    <dt className={secondary ? 'text-chalk400' : 'text-xs font-medium text-chalk300'}>{label}</dt>
    <dd style={tone && { color: tone.color }} className={secondary ? 'font-mono text-chalk200' : 'mt-1 break-words text-base sm:text-lg font-semibold leading-tight tabular-nums text-chalk100'}>{value ?? '—'}</dd>
    {detail && <dd className="basis-full text-[11px] tabular-nums text-chalk400">{detail}</dd>}
  </div>
}

export default function PitcherProfileShell({ data, current, ageOn, children }) {
  const { pitcher, freshness, roster_status: roster, pitcher_labels: labels,
    current_fatigue: facts, arm_context: context } = data
  const rosterUnavailable = roster?.is_authoritative && roster.is_inactive_context && labels?.read?.key === 'unavailable'
  const read = current || rosterUnavailable
    ? Object.values(PITCHER_READ_LABELS).find(item => item.label === labels?.read?.label) : null
  const club = pitcher?.team_abbreviation || pitcher?.team_name
  const lastUsed = workloadAppearanceDetailLabel(data.last_workload_appearance,
    current ? productCurrentDateFromFreshness(freshness) : null)
  const age = profileAge(pitcher, ageOn, freshness?.product_current_date)
  const through = freshness?.data_through
  const recorded = facts?.calculated_at?.slice(0, 10)
  const assigned = pitcher?.club_as_of === undefined ? pitcher?.team_assignment_updated_at?.slice(0, 10) : pitcher.club_as_of
  const rosterDate = pitcher?.roster_as_of === undefined ? pitcher?.roster_status_updated_at?.slice(0, 10) : pitcher.roster_as_of

  return <article className="min-w-0 space-y-2.5 font-body">
    <header className="card border-t-2 border-t-amber px-3 pb-3 sm:px-5 sm:pb-4">
      {club && !roster?.current_assignment_unresolved && <a href={buildTeamBoardHref(club)}
        className="inline-flex min-h-11 items-center gap-2 text-xs text-amber hover:underline focus-visible:ring-2 focus-visible:ring-amber"
        aria-label={`Open ${pitcher.team_name || club} Team Board`}>
        <span aria-hidden="true">←</span> {club} Team Board
      </a>}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-dirt pb-3">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          {pitcher?.jersey_number != null && pitcher.jersey_number !== '' && <span
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded border border-line-default bg-surface-raised font-display text-2xl text-metadata-accent sm:h-14 sm:w-14">
            <span className="sr-only">Jersey number </span>#{pitcher.jersey_number}
          </span>}
          <div className="min-w-0"><h1 className="break-words font-display text-3xl leading-none tracking-wide text-chalk100 sm:text-5xl">{pitcher?.full_name || 'Pitcher identity unavailable'}</h1>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-sm text-chalk300">
            <span>{roster?.current_assignment_unresolved ? 'Club assignment unresolved' : pitcher?.team_name || club || 'Club unavailable'}</span>
            {pitcher?.position && <span>{pitcher.position}</span>}
            {['R', 'L', 'S', 'B'].includes(pitcher?.throws) && <span>Throws {pitcher.throws}</span>}
            {age != null && <span>Age {age} on {ageOn}</span>}
          </div>
          <div className="mt-1 flex flex-wrap gap-x-3 font-mono text-[11px] text-chalk400">
            {pitcher?.mlb_id && <span>MLB ID {pitcher.mlb_id}</span>}
            {assigned && <span>Club as of {assigned}</span>}
          </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-2 sm:block sm:text-right">
          <span className="inline-flex rounded border border-dirt px-2 py-0.5 text-xs text-chalk200">{roster?.label || 'Roster status unavailable'}</span>
          {rosterDate && <p className="mt-1 font-mono text-[11px] text-chalk400">Roster as of {rosterDate}</p>}
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-xl tracking-wide text-chalk100">{current ? 'Current Bullpen Situation' : 'Recorded Bullpen Workload'}</h2>
        {through && <span className="font-mono text-xs text-chalk400">{DATA_THROUGH_LABEL} {through}</span>}
      </div>
      <div className="mt-2 grid grid-cols-2 gap-1.5 lg:grid-cols-[1fr_1fr_1.15fr_1.4fr]">
        <dl style={read?.tone} className="rounded border border-dirt bg-field px-3 py-2">
          <Fact label="Current Read" value={read?.label ?? 'Withheld'} tone={read?.tone} />
        </dl>
        <dl className="rounded border border-line-default bg-surface-raised px-3 py-2">
          <Fact label={current ? 'Observed Role' : 'Historical Observed Role'} value={APPROVED_ROLE_LABELS.includes(labels?.role?.label) ? labels.role.label : null} />
        </dl>
        <dl className="rounded bg-field px-3 py-2">
          <Fact label="Pitches / 7d" value={facts?.pitches_last_7_days} />
          <Fact secondary label="Appearances / 7d" value={facts?.appearances_last_7} detail={recorded && `Recorded ${recorded}`} />
        </dl>
        <dl className="rounded bg-field px-3 py-2">
          <Fact label="Last appearance" value={lastUsed} />
          <Fact secondary label="Days since last appearance" value={current && context.days_rest != null ? `${context.days_rest}d` : null}
            detail={current && freshness?.availability_reference_date && `As of ${freshness.availability_reference_date}`} />
        </dl>
      </div>
      {freshness?.label && <p className="mt-2 border-t border-dirt pt-2 text-xs text-chalk300">{freshness.label}</p>}
    </header>
    {children}
  </article>
}
