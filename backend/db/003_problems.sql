-- Problem bank. Dev-safe: tables are rebuilt from db/problems.json by the import script.
DROP TABLE IF EXISTS test_cases;
DROP TABLE IF EXISTS problems;

CREATE TABLE problems (
  slug                TEXT PRIMARY KEY,
  title               TEXT NOT NULL,
  difficulty          TEXT NOT NULL CHECK (difficulty IN ('Easy','Medium','Hard')),
  category            TEXT NOT NULL,           -- Foundations | Data Structures | Algorithms & Patterns
  topic               TEXT NOT NULL,           -- Array, String, Hash Map, ... (one city district each)
  technique           TEXT NOT NULL,
  builds_name         TEXT NOT NULL,
  statement           TEXT NOT NULL,
  constraints         JSONB NOT NULL DEFAULT '[]',
  kind                TEXT NOT NULL DEFAULT 'function' CHECK (kind IN ('function','class')),
  class_name          TEXT,                    -- class problems only
  fn_name             TEXT,                    -- function problems only
  params              JSONB NOT NULL DEFAULT '[]',
  param_types         JSONB NOT NULL DEFAULT '[]',   -- int, int[], int[][], string, string[], bool, tree, list, ...
  compare             TEXT NOT NULL DEFAULT 'exact'  CHECK (compare IN ('exact','unordered','unordered_nested')),
  expected_complexity TEXT,
  time_limit_ms       INTEGER NOT NULL DEFAULT 2000,
  starter             JSONB NOT NULL,          -- {"python": "...", "javascript": "..."}
  sort_order          INTEGER NOT NULL DEFAULT 0,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX problems_topic_idx ON problems (category, topic, sort_order);

CREATE TABLE test_cases (
  id            BIGSERIAL PRIMARY KEY,
  problem_slug  TEXT NOT NULL REFERENCES problems(slug) ON DELETE CASCADE,
  position      INTEGER NOT NULL,
  input         JSONB NOT NULL,   -- function: list of arguments | class: {"ops": [...], "args": [[...], ...]}
  expected      JSONB NOT NULL,   -- function: return value     | class: list of results per op (null for void)
  hidden        BOOLEAN NOT NULL DEFAULT true
);
CREATE INDEX test_cases_problem_idx ON test_cases (problem_slug, position);