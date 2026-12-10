-- Production scalar/grouped inputs. Join exported aggregates to the qualified PP-02 context as described in the census.
BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;
SET LOCAL statement_timeout = '55s';

-- pitch-groups
select e.mlb_game_pk,e.game_date,e.game_type,e.pitcher_mlb_id,e.fielding_team_id,bool_and(p.mlb_id=e.pitcher_mlb_id and e.pitcher_id is not null),count(*),array[count(e.mlb_game_pk),count(e.at_bat_index),count(e.play_event_index),count(e.source_play_id),count(e.pitch_number),count(e.game_date),count(e.game_type),count(e.inning),count(e.half_inning),count(e.outs_after_pitch),count(e.balls_after_pitch),count(e.strikes_after_pitch),count(e.pitcher_mlb_id),count(e.pitcher_id),count(e.batter_mlb_id),count(e.batting_team_id),count(e.fielding_team_id),count(e.pitch_type_code),count(e.pitch_type_description),count(e.call_code),count(e.call_description),count(e.is_ball),count(e.is_strike),count(e.is_in_play),count(e.is_out),count(e.start_speed),count(e.end_speed),count(e.spin_rate),count(e.spin_direction),count(e.extension),count(e.plate_time),count(e.zone),count(e.plate_x),count(e.plate_z),count(e.strike_zone_top),count(e.strike_zone_bottom),count(e.release_position_x),count(e.release_position_y),count(e.release_position_z),count(e.initial_velocity_x),count(e.initial_velocity_y),count(e.initial_velocity_z),count(e.acceleration_x),count(e.acceleration_y),count(e.acceleration_z),count(e.pfx_x),count(e.pfx_z),count(e.break_angle),count(e.break_horizontal),count(e.break_length),count(e.break_vertical),count(e.break_vertical_induced),count(e.batted_ball_event_type),count(e.batted_ball_trajectory),count(e.batted_ball_hardness),count(e.launch_speed),count(e.launch_angle),count(e.total_distance),count(e.hit_location)],count(*) filter(where start_speed>0 and start_speed<'Infinity'::float),count(*) filter(where is_in_play) from public.game_pitch_events e left join public.pitchers p on p.id=e.pitcher_id where is_current group by 1,2,3,4,5;

-- markers
with pitch as (select mlb_game_pk,count(*) n,encode(sha256(convert_to('['||string_agg(to_json(event_fingerprint)::text,',' order by at_bat_index,play_event_index) filter(where source_revision=event_fingerprint)||']','UTF8')),'hex') fingerprint from public.game_pitch_events where is_current group by 1), plays as(select mlb_game_pk,count(*) n from public.game_play_by_play_events group by 1) select m.mlb_game_pk,m.game_date,m.game_type,m.home_team_id,m.away_team_id,(m.processing_status='fully_processed' and m.final_state='final_and_usable' and m.events_stored=plays.n and m.events_stored>0 and m.unresolved_pitcher_count=0 and m.reconciliation_mismatch_count=0 and m.event_fingerprint is not null),m.current_pitch_count=pitch.n and m.pitches_seen=m.pitches_stored and m.pitches_stored=pitch.n and m.pitch_fingerprint=pitch.fingerprint and pitch.n>0 from public.play_by_play_processed_games m left join plays using(mlb_game_pk) left join pitch using(mlb_game_pk);

-- pa
select mlb_game_pk,game_date,game_type,pitcher_mlb_id,fielding_team_id,count(*) filter(where at_bat_index is not null and batter_mlb_id is not null) from public.game_play_by_play_events group by 1,2,3,4,5;

-- checkpoints
select mlb_game_pk,game_date,game_type,home_team_id,away_team_id,source_revision,rows_expected,rows_reconciled,completion_proof->'performance_lines' is not null from public.game_ingestion_work_items where status='completed' and finality_state='final' and represented_date=game_date;

-- context
select extract(year from a.baseball_date)::int,game_type,count(*),count(entry_inning),count(entry_outs),count(entry_home_score),count(entry_base_state) from public.final_pitching_appearance_versions a join public.final_game_versions g on g.id=a.final_game_version_id where a.is_current and g.is_current group by 1,2;

ROLLBACK;
