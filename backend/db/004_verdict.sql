-- Store the judge verdict on every submission
ALTER TABLE submissions ADD COLUMN IF NOT EXISTS verdict TEXT;