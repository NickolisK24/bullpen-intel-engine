import { useFetch } from '../../../hooks/useFetch'
import { toOperatingStateReadModel } from '../../../adapters/operatingStateReadModel'
import {
  getTeamBoardDetailsIdentity,
  readTeamBoardDelivery,
  readTeamBoardV2,
  teamBoardIdentityKey,
} from '../../../adapters/teamBoardV2'
import { getTeamBoardCore, getTeamBoardDetails, getTeamShareCard } from '../../../utils/api'
import { TeamBoardSkeleton, ErrorState, EmptyState, SectionPair } from '../../UI'
import { BullpenReadDisclosure } from '../BullpenOperatingStateCard'
import TeamPersonnel from './TeamPersonnel'
import TeamBoardAnswerBlock from './TeamBoardAnswerBlock'
import TeamBoardActiveBullpen from './TeamBoardActiveBullpen'
import TeamBoardRecentUsage from './TeamBoardRecentUsage'
import TeamBoardRestStatus from './TeamBoardRestStatus'
import TeamBoardWorkloadOverview from './TeamBoardWorkloadOverview'
import TeamBoardRolesDeployment from './TeamBoardRolesDeployment'
import TeamBoardPerformance from './TeamBoardPerformance'
import TeamBoardRotationImpact from './TeamBoardRotationImpact'
import TeamBoardRecentTransactions from './TeamBoardRecentTransactions'
import TeamBoardWhatChanged from './TeamBoardWhatChanged'
import TeamReliefWorkPanel from '../TeamReliefWorkPanel'
import { buildTeamHistoryHref, resolveTeamId } from '../../../utils/evidenceLinks'
import { buildTeamShareCardFromArtifact } from '../../../utils/shareCardArtifact'
import EvidenceShareMenu from '../../share/EvidenceShareMenu'

export { resolveTeamId } from '../../../utils/evidenceLinks'

export function createTeamShareCardLoader(
  teamId,
  loadArtifact = getTeamShareCard,
  adaptArtifact = buildTeamShareCardFromArtifact,
) {
  if (teamId == null) return null
  return () => loadArtifact(teamId).then(adaptArtifact)
}

const staticFetchState = (data) => ({
  data,
  loading: false,
  error: null,
  refetch: () => {},
})

export default function TonightsBullpenBoard({
  teams,
  requestedTeam = null,
  historicalDate = null,
  requestedSection = null,
  initialSelectedTeam = null,
  onSelectTeam = () => {},
  onSelectPitcher = () => {},
  boardPayload,
  teamBoardV2Payload,
  teamBoardV2Loading,
  teamBoardV2Error,
  gameContextPayload,
  changesPayload,
}) {
  const teamList = teams?.data || []
  const selectedTeam = initialSelectedTeam ?? resolveTeamId(teamList, requestedTeam)
  const selectedTeamRecord = teamList.find(team => Number(team.team_id) === Number(selectedTeam)) || boardPayload?.team || null
  const historyHref = buildTeamHistoryHref(selectedTeamRecord?.team_abbreviation)
  const teamBoardCore = useFetch(
    options => (selectedTeam == null ? Promise.resolve(null) : getTeamBoardCore(selectedTeam, options)),
    [selectedTeam],
  )
  const hasTeamBoardV2Override = (
    teamBoardV2Payload !== undefined
    || teamBoardV2Loading !== undefined
    || teamBoardV2Error !== undefined
  )
  const teamBoardV2State = hasTeamBoardV2Override
    ? {
        data: teamBoardV2Payload ?? null,
        loading: teamBoardV2Loading === true,
        error: teamBoardV2Error ?? null,
        refetch: () => {},
      }
    : teamBoardCore
  const legacyTeamBoardRead = hasTeamBoardV2Override
    ? readTeamBoardV2(teamBoardV2State.data)
    : null
  const coreIdentity = hasTeamBoardV2Override
    ? legacyTeamBoardRead?.publicationIdentity || null
    : getTeamBoardDetailsIdentity(teamBoardV2State.data, selectedTeam)
  const coreIdentityKey = teamBoardIdentityKey(coreIdentity)
  const teamBoardDetails = useFetch(
    options => (
      selectedTeam == null || !coreIdentity || hasTeamBoardV2Override
        ? Promise.resolve(null)
        : getTeamBoardDetails(selectedTeam, coreIdentity, options)
    ),
    [selectedTeam, coreIdentityKey, hasTeamBoardV2Override],
  )
  const teamBoardRead = hasTeamBoardV2Override
    ? legacyTeamBoardRead
    : readTeamBoardDelivery(coreIdentity ? teamBoardV2State.data : null, teamBoardDetails.data)
  const deepLoading = !hasTeamBoardV2Override && Boolean(teamBoardRead) && teamBoardDetails.loading
  const deepError = !hasTeamBoardV2Override
    ? (teamBoardDetails.error || (teamBoardRead?.detailsRejected ? 'Section identity mismatch' : null))
    : teamBoardV2State.error
  const retryDeep = hasTeamBoardV2Override ? teamBoardV2State.refetch : teamBoardDetails.refetch
  const teamBoardAnswerRead = teamBoardRead && gameContextPayload !== undefined
    ? { ...teamBoardRead, gameContext: gameContextPayload }
    : teamBoardRead
  const changesState = changesPayload !== undefined
    ? staticFetchState(changesPayload)
    : {
        data: teamBoardRead?.whatChanged || null,
        loading: deepLoading,
        error: deepError,
        refetch: retryDeep,
      }
  const operatingStatePayload = boardPayload !== undefined
    ? boardPayload
    : teamBoardRead?.operatingState || {}
  const teamOperatingRead = toOperatingStateReadModel(operatingStatePayload, {
    scope: 'team',
    team: operatingStatePayload?.team || selectedTeamRecord,
    cta: { href: '#pitcher-lanes', label: 'Review pitcher lanes' },
    density: 'compact',
    includeRotationSupport: false,
  })
  const normalizedRequestedSection = String(requestedSection || '').replace(/^#/, '')
  const loadTeamCard = createTeamShareCardLoader(selectedTeam)
  const teamEvidenceTarget = normalizedRequestedSection === 'team-relief-work'
      ? 'team_relief_work'
      : normalizedRequestedSection === 'pitcher-lanes'
        ? 'pitcher_lanes'
        : 'team_read'
  const teamShareText = `Current ${teamOperatingRead.teamName || 'team'} bullpen evidence on BaseballOS.`
  const teamSwitcher = (
    <div className="w-full min-w-0 tablet:w-56">
      {teamList.length === 0 ? (
        <span className="inline-flex min-h-11 items-center font-board text-board-metadata text-text-tertiary">
          {teams?.loading ? 'Loading teams…' : 'Teams unavailable.'}
        </span>
      ) : (
        <>
          <label htmlFor="team-board-selector" className="type-overline block">Team</label>
          <select
            id="team-board-selector"
            aria-label="Select team for Team Board"
            value={selectedTeam ?? ''}
            onChange={event => onSelectTeam(event.target.value ? Number(event.target.value) : null)}
            className="mt-1 min-h-11 w-full rounded-sm border border-line-default bg-surface-base px-3 py-2 font-board text-board-metadata text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-line-focus"
          >
            <option value="">Pick a team</option>
            {teamList.map(team => <option key={team.team_id} value={team.team_id}>{team.team_name || team.team_abbreviation}</option>)}
          </select>
        </>
      )}
    </div>
  )

  return (
    <div>
      <div className="mb-4 max-w-xs">{teamSwitcher}</div>
      {selectedTeamRecord?.team_abbreviation && <TeamPersonnel key={selectedTeam} team={selectedTeamRecord} />}
      {historicalDate && selectedTeam != null ? null : selectedTeam == null ? (
        <>
          <EmptyState title="Pick a team" subtitle="Select a team above to see its current bullpen board." />
        </>
      ) : teamBoardV2State.loading ? (
        <TeamBoardSkeleton message="Building current bullpen board..." />
      ) : !teamBoardV2State.error && teamBoardV2State.data?.status === 'snapshot_unavailable' ? (
        <>
          <EmptyState
            title="Current bullpen availability is unavailable"
            subtitle={(
              <>
                There is no current published Team Board for {selectedTeamRecord?.team_name || 'this team'}.
                {historyHref && (
                  <a href={historyHref} className="mx-auto flex min-h-11 w-fit items-center font-semibold text-brand-blue underline">
                    View {selectedTeamRecord.team_name} History
                  </a>
                )}
              </>
            )}
          />
        </>
      ) : teamBoardV2State.error ? (
        <ErrorState message={teamBoardV2State.error} onRetry={teamBoardV2State.refetch} />
      ) : (
        <div key={selectedTeam} className="flex flex-col gap-6 2xl:flex-row 2xl:items-start">
          <div className="min-w-0 flex-1">
            {/* The retired titleOwnedByPage handoff remains a heading boundary:
                the route owns H1; this subtree owns the selected-club H2. */}
            <div className="mb-4">
              <TeamBoardAnswerBlock
                read={teamBoardAnswerRead}
                team={selectedTeamRecord}
                loading={teamBoardV2State.loading}
                error={teamBoardV2State.error}
                onRetry={teamBoardV2State.refetch}
                historyHref={buildTeamHistoryHref(selectedTeamRecord || requestedTeam)}
                evidenceDisclosure={(
                  <BullpenReadDisclosure
                    readModel={teamOperatingRead}
                    staleWithError={teamOperatingRead.freshness?.isStale || teamOperatingRead.freshness?.failClosed}
                    flat
                    className="mt-panel"
                  />
                )}
              />
            </div>
            <TeamBoardActiveBullpen
              read={teamBoardRead}
              loading={teamBoardV2State.loading}
              error={teamBoardV2State.error}
              onRetry={teamBoardV2State.refetch}
              onSelectPitcher={onSelectPitcher}
            />

            <TeamBoardWhatChanged
              changes={changesState.data}
              loading={changesState.loading}
              error={changesState.error}
              onRetry={changesState.refetch}
              onSelectPitcher={onSelectPitcher}
            />

            <div
              className="-mx-4 mt-section-lg border-y border-line-subtle bg-surface-nav/35 px-4 py-section tablet:mx-0 tablet:rounded-sm tablet:border tablet:px-section tablet:py-section-lg"
              role="group"
              aria-label="Current workload picture"
            >
              <div className="mb-section border-b border-line-default pb-panel">
                <div className="type-overline text-brand-gold">Current workload picture</div>
                <p className="type-compact mt-meta max-w-reading text-text-tertiary">
                  Recent use and published workload patterns by named arm.
                </p>
              </div>

              <TeamBoardRecentUsage
                read={teamBoardRead}
                loading={deepLoading}
                error={deepError}
                onRetry={retryDeep}
                onSelectPitcher={onSelectPitcher}
              />
              <SectionPair label="Rest and workload" className="mt-section-lg border-t border-line-default pt-section">
                <TeamBoardRestStatus
                  read={teamBoardRead}
                  loading={teamBoardV2State.loading}
                  error={teamBoardV2State.error}
                  onRetry={teamBoardV2State.refetch}
                />
                <TeamBoardWorkloadOverview
                  read={teamBoardRead}
                  loading={deepLoading}
                  error={deepError}
                  onRetry={retryDeep}
                />
              </SectionPair>
            </div>

            <SectionPair label="Roles and performance" ratio="7:5">
              <TeamBoardRolesDeployment
                read={teamBoardRead}
                loading={deepLoading}
                error={deepError}
                onRetry={retryDeep}
              />
              <TeamBoardPerformance
                read={teamBoardRead}
                loading={deepLoading}
                error={deepError}
                onRetry={retryDeep}
              />
            </SectionPair>
            <SectionPair label="Rotation and transactions">
              <TeamBoardRotationImpact
                read={teamBoardRead}
                loading={teamBoardV2State.loading}
                error={teamBoardV2State.error}
                onRetry={teamBoardV2State.refetch}
              />
              <TeamBoardRecentTransactions
                read={teamBoardRead}
                loading={deepLoading}
                error={deepError}
                onRetry={retryDeep}
                onSelectPitcher={onSelectPitcher}
              />
            </SectionPair>
            <div
              className="-mx-4 mt-section-lg border-y border-line-default bg-surface-base px-4 py-section tablet:mx-0 tablet:rounded-sm tablet:border tablet:px-section tablet:py-section-lg"
              role="group"
              aria-label="Relief work receipts"
            >
              <div className="mb-section border-b border-line-default pb-panel">
                <div className="type-overline text-text-tertiary">Receipts</div>
                <p className="type-compact mt-meta max-w-reading text-text-secondary">
                  Official recent relief work, organized as the supporting ledger beneath the current bullpen read.
                </p>
              </div>
              <TeamReliefWorkPanel
                read={teamBoardRead}
                loading={deepLoading}
                error={deepError}
                onRetry={retryDeep}
                onSelectPitcher={onSelectPitcher}
              />
            </div>

            <div className="mt-section flex justify-end">
              <EvidenceShareMenu
                variant="team-board"
                loadCardModel={loadTeamCard}
                shareText={teamShareText}
                context={{
                  surface: 'bullpen_board',
                  cardType: 'team',
                  team_ref: teamOperatingRead.teamAbbreviation,
                  evidence_target: teamEvidenceTarget,
                  data_through: teamOperatingRead.freshness?.dataThrough,
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
