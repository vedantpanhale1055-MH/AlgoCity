-- AlgoCity catalog schema (safe to run repeatedly)

create table if not exists districts (
  id          text primary key,
  name        text not null,
  subtitle    text not null default '',
  total_plots int  not null,
  sort_order  int  not null default 0
);

create table if not exists algorithms (
  id           text primary key,
  name         text not null,
  district_id  text not null references districts(id),
  problem_slug text
);

create table if not exists problems (
  slug               text primary key,
  title              text not null,
  difficulty         text not null check (difficulty in ('Easy','Medium','Hard')),
  district_id        text not null references districts(id),
  topic_tag          text not null,
  short_desc         text not null,
  statement          text not null,
  example_input      text not null,
  example_output     text not null,
  constraints        jsonb not null default '[]',
  hint               text not null default '',
  builds_name        text not null,
  algorithm_id       text not null references algorithms(id),
  target_tier        text not null check (target_tier in ('Hut','House','Tower','Skyscraper','Landmark')),
  starter_python     text not null,
  optimal_python     text not null,
  starter_js         text not null,
  optimal_js         text not null,
  fn_name_js         text not null,
  fn_name_py         text not null,
  test_cases         jsonb not null default '[]',
  total_judge_cases  int  not null default 0
);

create table if not exists concept_edges (
  id          text primary key,
  from_algo   text not null references algorithms(id),
  to_algo     text not null references algorithms(id),
  title       text not null,
  description text not null
);

create table if not exists badges (
  id          text primary key,
  title       text not null,
  description text not null,
  icon        text not null,
  accent      text not null,
  locked_hint text
);

create index if not exists problems_district_idx   on problems (district_id);
create index if not exists problems_difficulty_idx on problems (difficulty);

-- Users and sessions (GitHub login)
create table if not exists users (
  id           uuid primary key default gen_random_uuid(),
  github_id    bigint not null unique,
  handle       text not null unique,
  display_name text not null,
  avatar_url   text,
  created_at   timestamptz not null default now()
);

create table if not exists sessions (
  id         text primary key,
  user_id    uuid not null references users(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create index if not exists sessions_user_idx on sessions (user_id);