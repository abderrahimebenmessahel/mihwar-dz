CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY,
  service_id TEXT NOT NULL,
  path TEXT NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN ('link_broken','redirects_elsewhere','info_outdated','wrong_requirements','other')),
  field TEXT CHECK (field IN ('who','requirements','steps','cost','delay','url') OR field IS NULL),
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS reports_created_at ON reports(created_at);
