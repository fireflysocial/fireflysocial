-- Profiles: the answers added for the six-dimension onboarding. Checks every new constraint
-- accepts what the app offers and rejects anything else, and that the new columns stay owner-only
-- like the rest of the row.
begin;

create extension if not exists pgtap with schema extensions;

select plan(17);

insert into auth.users (id, aud, role, email)
values
  ('11111111-1111-4111-8111-111111111111', 'authenticated', 'authenticated', 'owner@example.test'),
  ('22222222-2222-4222-8222-222222222222', 'authenticated', 'authenticated', 'other@example.test');

create function pg_temp.act_as(who uuid)
returns void
language sql
as $$
  select set_config('role', 'authenticated', true),
         set_config('request.jwt.claims', json_build_object('sub', who, 'role', 'authenticated')::text, true);
$$;

-- Inserts the owner's profile with extra columns, so each check can try one bad value.
create function pg_temp.insert_owner(extra_columns text, extra_values text)
returns void
language plpgsql
as $$
begin
  execute format(
    'insert into public.profiles (id, first_name, city_id, interests, pledged_at %s)
     values (%L, %L, %L, %L::text[], now() %s)',
    extra_columns, '11111111-1111-4111-8111-111111111111', 'Sam', 'vancouver',
    '{board-games,pottery,trivia}', extra_values
  );
end;
$$;

select has_column('public', 'profiles', 'top_interests', 'profiles store the interests that matter most');
select has_column('public', 'profiles', 'wish_try', 'profiles store what the person wants to try');

select pg_temp.act_as('11111111-1111-4111-8111-111111111111');

-- ---------- Rejected ----------

select throws_ok(
  $$ select pg_temp.insert_owner(', top_interests', ', ''{hiking}''::text[]') $$,
  '23514', null,
  'top interests must be among the person''s own interests'
);

select throws_ok(
  $$ insert into public.profiles (id, first_name, city_id, interests, top_interests, pledged_at)
     values ('11111111-1111-4111-8111-111111111111', 'Sam', 'vancouver',
             array['board-games', 'pottery', 'trivia', 'hiking'],
             array['board-games', 'pottery', 'trivia', 'hiking'], now()) $$,
  '23514', null,
  'at most three top interests'
);

select throws_ok(
  $$ select pg_temp.insert_owner(', approach', ', ''daunting''') $$,
  '23514', null,
  'the retired approach answer is no longer accepted'
);

select throws_ok(
  $$ select pg_temp.insert_owner(', planning', ', ''chaotic''') $$,
  '23514', null,
  'planning must come from the list'
);

select throws_ok(
  $$ select pg_temp.insert_owner(', saturday', ', ''sleeping''') $$,
  '23514', null,
  'saturday must come from the list'
);

select throws_ok(
  $$ select pg_temp.insert_owner(', connection_shape', ', ''romance''') $$,
  '23514', null,
  'connection_shape must come from the list'
);

select throws_ok(
  $$ select pg_temp.insert_owner(', try_activities', ', ''{skydiving}''::text[]') $$,
  '23514', null,
  'try_activities must come from the interest list'
);

select throws_ok(
  $$ select pg_temp.insert_owner(
       ', try_activities', ', ''{hiking,yoga,climbing,trivia,drawing,writing}''::text[]'
     ) $$,
  '23514', null,
  'at most five things to try'
);

select throws_ok(
  $$ select pg_temp.insert_owner(', wish_try', ', repeat(''x'', 81)') $$,
  '23514', null,
  'wish_try is at most 80 characters'
);

select throws_ok(
  $$ select pg_temp.insert_owner(', wish_but', ', '' padded ''') $$,
  '23514', null,
  'wish_but is stored trimmed'
);

-- ---------- Accepted ----------

select lives_ok(
  $$ select pg_temp.insert_owner(
       ', approach, top_interests, planning, saturday, connection_shape, try_activities, wish_try, wish_but',
       ', ''one-good'', ''{pottery,trivia}''::text[], ''organiser'', ''cafe'', ''community'',
          ''{hiking,climbing,yoga,writing,drawing}''::text[], ''learn to ski'', ''nobody I know skis'''
     ) $$,
  'every new option the app offers is accepted'
);

select is(
  (select wish_try from public.profiles where id = '11111111-1111-4111-8111-111111111111'),
  'learn to ski',
  'the owner reads their own wish back'
);

select lives_ok(
  $$ update public.profiles
     set approach = 'with-someone', planning = 'spontaneous', saturday = 'spontaneous',
         connection_shape = 'close', top_interests = '{}', try_activities = '{}',
         wish_try = '', wish_but = ''
     where id = '11111111-1111-4111-8111-111111111111' $$,
  'the owner can clear and change the new answers'
);

-- ---------- Someone else ----------

select pg_temp.act_as('22222222-2222-4222-8222-222222222222');

select is_empty(
  $$ select wish_try, wish_but, top_interests from public.profiles
     where id = '11111111-1111-4111-8111-111111111111' $$,
  'another user cannot read someone''s new answers'
);

select results_eq(
  $$ with changed as (
       update public.profiles set wish_try = 'hijacked'
       where id = '11111111-1111-4111-8111-111111111111' returning 1
     ) select count(*)::int from changed $$,
  array[0],
  'another user cannot change someone''s new answers'
);

select * from finish();

rollback;
