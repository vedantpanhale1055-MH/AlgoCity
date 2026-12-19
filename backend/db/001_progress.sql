-- AlgoCity saved progress
CREATE TABLE IF NOT EXISTS submissions (
  id          BIGSERIAL PRIMARY KEY,
  user_id     UUID   NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  problem_id  TEXT   NOT NULL,
  language    TEXT   NOT NULL,
  code        TEXT   NOT NULL,
  tier        SMALLINT NOT NULL CHECK (tier BETWEEN 0 AND 3), -- 0 = failed
  runtime_ms  INTEGER,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS submissions_user_problem_idx ON submissions (user_id, problem_id);

-- one row per user + problem, holds best tier
CREATE TABLE IF NOT EXISTS buildings (
  user_id     UUID   NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  problem_id  TEXT   NOT NULL,
  technique   TEXT   NOT NULL,            -- BFS, DFS, ...
  best_tier   SMALLINT NOT NULL CHECK (best_tier BETWEEN 1 AND 3),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, problem_id)
);