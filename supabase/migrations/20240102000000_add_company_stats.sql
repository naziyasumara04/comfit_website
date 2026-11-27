-- 6. COMPANY STATS / MILESTONES TABLE
CREATE TABLE IF NOT EXISTS company_stats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  value TEXT NOT NULL,
  label TEXT NOT NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE company_stats ENABLE ROW LEVEL SECURITY;

-- Public can view active stats
CREATE POLICY "Public can view active stats"
  ON company_stats FOR SELECT
  TO public
  USING (is_active = true);

-- Elevated full access for backend service and management
CREATE POLICY "Full access to company_stats"
  ON company_stats FOR ALL
  TO public
  USING (true)
  WITH CHECK (true);

-- Seed initial records from video
INSERT INTO company_stats (value, label, display_order) VALUES
  ('4+', 'Years of Experience', 1),
  ('850+', 'Happy Clients Served', 2),
  ('210+', 'Active Distributors', 3),
  ('10+', 'Premium Products', 4),
  ('6+', 'States Covered', 5);
