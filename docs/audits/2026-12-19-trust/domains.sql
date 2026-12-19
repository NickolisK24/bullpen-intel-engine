-- Independently group records by date before reducing dates and totals.
-- Pitches count distinct games, including multi-session games, only once.
with observations as (
  select 'team' as domain, id as identity, game_date as first_day, game_date as last_day from team_game_pitching_splits
    where game_type in ('R','F','D','L','W') and split_completeness_status='complete'
  union all select 'relief',id,game_date,game_date from game_logs
    where games_started=0 and appearance_team_status='resolved' and length(source_revision)=64 and game_type in ('R','F','D','L','W')
  union all select 'pitches',mlb_game_pk,min(game_date),max(game_date) from game_pitch_events
    where is_current and length(source_revision)=64 and game_type in ('R','F','D','L','W') group by mlb_game_pk
  union all select 'rosters',id,snapshot_date,snapshot_date from roster_status_snapshots where active_roster_observation_id is not null and active_roster is not null
  union all select 'transactions',id,transaction_date,transaction_date from player_transactions where source_observation_id is not null and transaction_date is not null
  union all select 'editions',id,product_date,product_date from share_artifacts where lifecycle_state in ('published','superseded') and published_at is not null and length(integrity_hash)=64
), days as (
  select domain,first_day,max(last_day) last_day,count(*) n from observations group by domain,first_day
)
select domain,sum(n),min(first_day),max(last_day) from days group by domain order by domain
