-- Onboarding across six dimensions (interests, personality, social energy, intentions, lifestyle,
-- experiences), decided 2026-11-28. Adds the new answers to `profiles`; access stays owner-only
-- (the policies in the create migration are unchanged).
--
-- Every list of options mirrors one in src/lib/profile.ts or src/lib/interests.ts.

-- "You're at an event where you don't know anyone": four scenario answers replace the old three.
-- 'daunting' has no equivalent among them, so it is cleared and the person can answer again (the
-- answer is optional, and no pilot has run yet).
update public.profiles set approach = null where approach = 'daunting';
alter table public.profiles drop constraint profiles_approach_allowed;
alter table public.profiles add constraint profiles_approach_allowed
  check (approach in ('easy', 'warm-up', 'one-good', 'with-someone'));

alter table public.profiles
  -- Interests: the 1-3 that matter most, always among the person's own interests.
  add column top_interests text[] not null default '{}',
  -- Personality: "When you're making plans, you're usually..."
  add column planning text,
  -- Social energy: "Your ideal Saturday with new people looks like..."
  add column saturday text,
  -- Intentions: "What kind of connections are you hoping to build?"
  add column connection_shape text,
  -- Experiences: up to 5 kinds of event they'd try with new people in the next month, and an
  -- optional "I've always wanted to ___, but ___." in their own words.
  add column try_activities text[] not null default '{}',
  add column wish_try text not null default '',
  add column wish_but text not null default '';

alter table public.profiles
  add constraint profiles_top_interests_allowed
    check (cardinality(top_interests) <= 3 and top_interests <@ interests),
  add constraint profiles_planning_allowed
    check (planning in ('organiser', 'joiner', 'spontaneous', 'planner')),
  add constraint profiles_saturday_allowed
    check (saturday in ('explore', 'cafe', 'adventure', 'spontaneous')),
  add constraint profiles_connection_shape_allowed
    check (connection_shape in ('close', 'circle', 'hobbies', 'community')),
  add constraint profiles_try_activities_allowed
    check (
      cardinality(try_activities) <= 5
      and try_activities <@ array[
        'startup-meetups', 'hackathons', 'tech-talks',
        'networking-nights', 'career-talks',
        'gallery-openings', 'film-screenings', 'open-mics',
        'run-clubs', 'climbing', 'yoga',
        'board-games', 'trivia',
        'pottery', 'drawing', 'writing',
        'supper-clubs', 'coffee-meetups',
        'language-exchange', 'book-clubs', 'workshops',
        'hiking', 'walking-groups',
        'volunteering', 'newcomer-meetups'
      ]
    ),
  add constraint profiles_wish_try_length
    check (wish_try = btrim(wish_try) and char_length(wish_try) <= 80),
  add constraint profiles_wish_but_length
    check (wish_but = btrim(wish_but) and char_length(wish_but) <= 80);

comment on column public.profiles.wish_try is
  'Private, in the person''s own words. Shown back only to them; never sent to an AI provider.';
comment on column public.profiles.wish_but is
  'Private, in the person''s own words. Shown back only to them; never sent to an AI provider.';
