import assert from 'node:assert/strict'
import test from 'node:test'
import { easternDay,processingStatus,summarizeCalendar,latestVerifiedUpdate } from '../src/components/trust/trustStatus.js'
const season={regularSeasonStartDate:'2026-03-25',postSeasonStartDate:'2026-09-28',postSeasonEndDate:'2026-10-28',
  seasonEndDate:'2026-10-28',offseasonStartDate:'2026-10-29',offSeasonEndDate:'2026-12-31'}
const game=(day,detailedState='Final',reason)=>({date:day,games:[{gamePk:1,gameType:'W',status:{
  detailedState,abstractGameState:detailedState==='Final'?'Final':'Preview',reason}}]})
function calendar(today,...dates){return summarizeCalendar(today,season,{totalGames:dates.length,dates})}
const final='2026-10-28'
test('official dates distinguish season, postseason completion, off-day, offseason and preseason',()=>{
  assert.equal(calendar('2026-06-01',game('2026-06-01','Scheduled')).context,'Competitive season')
  assert.equal(calendar(final,game(final)).context,'Postseason schedule completed')
  assert.equal(calendar('2026-06-03',game('2026-06-02')).context,'Scheduled off-day')
  assert.equal(calendar('2026-12-19',game(final)).context,'Offseason')
  assert.equal(calendar('2026-02-01').context,'Before the competitive season')
})
test('postponement, explicit labor evidence, unresolved games and incomplete schedule',()=>{
  assert.equal(calendar(final,game(final,'Postponed')).context,'Schedule interruption reported by MLB')
  assert.equal(calendar(final,game(final,'Postponed','Labor dispute')).context,'MLB reports a labor interruption')
  assert.equal(calendar('2026-12-19',game(final,'Suspended')).context,'Earlier scheduled game status unresolved')
  assert.equal(summarizeCalendar(final,season,{totalGames:1,dates:[]}).context,'Calendar unconfirmed')
  assert.equal(summarizeCalendar(final,null,{}).context,'Calendar unconfirmed')
})
test('Eastern baseball dates preserve winter and daylight-saving boundaries',()=>{
  assert.equal(easternDay(new Date('2026-12-19T04:59:59Z')),'2026-12-18')
  assert.equal(easternDay(new Date('2026-12-19T05:00:00Z')),'2026-12-19')
  assert.equal(easternDay(new Date('2026-06-19T03:59:59Z')),'2026-06-18')
})
const slate={games_final:1,games_fully_ingested:1,coverage_known:true,validations_passed:true,complete_enough_to_publish:true,slate_date:final}
const payload={status:'success',last_checked:'2026-12-19T05:00:00Z',slate_coverage:slate,data:{game_logs:12,latest_game_date:final,latest_workload_date:final}}
const winter=calendar('2026-12-19',game(final))
test('calendar inactivity never overrides processing or publication evidence',()=>{
  const state=(diff={},cal=winter)=>processingStatus({data:{...payload,...diff}},cal)
  assert.equal(state(),'Latest completed slate verified')
  assert.equal(state({status:'failed'}),'Processing failure reported')
  assert.equal(state({slate_coverage:{...slate,games_failed:1}}),'Processing failure reported')
  assert.equal(state({slate_coverage:{...slate,games_incomplete:1}}),'Processing incomplete')
  assert.equal(state({slate_coverage:{...slate,validations_passed:false}}),'Latest completed slate is not fully verified')
  assert.equal(state({}, {...winter,finalCount:2}),'Schedule and processing evidence do not reconcile')
  assert.equal(state({data:{...payload.data,latest_game_date:'2026-10-27'}}),'Completed games awaiting ingestion')
  assert.equal(state({data:{...payload.data,latest_game_date:'2026-10-27'}},calendar(final,game(final))),'New final games awaiting processing')
  assert.equal(state({last_checked:'2026-10-27T14:00:00Z'}),'Completion is newer than the recorded system check')
  assert.equal(state({data:{game_logs:0,latest_game_date:null}}),'No game logs in the checked dataset')
  assert.equal(state({},{}),'Processing status unknown')
  assert.equal(processingStatus({loading:true},winter),'Checking data status')
  assert.equal(processingStatus({data:payload,error:'offline'},winter),'System check unavailable')
})

test('a failed metadata service, never-synced empty database and zero-write check stay distinct',()=>{
  assert.equal(processingStatus({data:{status:'never',data:{game_logs:0,latest_game_date:null}}},winter),'No game logs in the checked dataset')
  assert.equal(processingStatus({data:{status:'metadata_unavailable',data:{game_logs:null,latest_game_date:null}}},winter),'System check unavailable')
  const older='2026-10-29T00:30:00Z',later='2026-12-19T00:30:00'
  const run={completed_at:later,status:'success',records_failed:0,errors:0,new_logs_added:1}
  assert.equal(latestVerifiedUpdate(older,{data:{sync:run}}),later+'Z')
  assert.equal(latestVerifiedUpdate(older,{data:{sync:{...run,new_logs_added:0}}}),older)
  assert.equal(latestVerifiedUpdate(older,{data:{sync:{...run,status:'failed'}}}),older)
})
