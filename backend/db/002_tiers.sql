-- Widen tiers to 5 levels: 1 Hut, 2 House, 3 Tower, 4 Skyscraper, 5 Landmark
ALTER TABLE submissions DROP CONSTRAINT IF EXISTS submissions_tier_check;
ALTER TABLE submissions ADD CONSTRAINT submissions_tier_check CHECK (tier BETWEEN 0 AND 5);
ALTER TABLE buildings DROP CONSTRAINT IF EXISTS buildings_best_tier_check;
ALTER TABLE buildings ADD CONSTRAINT buildings_best_tier_check CHECK (best_tier BETWEEN 1 AND 5);