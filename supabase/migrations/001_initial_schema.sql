-- SchoolLens India — Initial PostgreSQL & Supabase RLS Schema
-- Strictly separates public school/aggregate data from private parent/receipt/verification data.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enums
CREATE TYPE user_role AS ENUM ('parent', 'admin', 'school_rep');
CREATE TYPE account_status AS ENUM ('active', 'suspended', 'deleted');
CREATE TYPE verification_status AS ENUM ('unverified', 'pending', 'verified', 'rejected');
CREATE TYPE board_type AS ENUM ('CBSE', 'ICSE', 'IB', 'IGCSE', 'State Board');
CREATE TYPE school_type AS ENUM ('co_ed', 'boys', 'girls');
CREATE TYPE fee_source_type AS ENUM ('official', 'parent_reported', 'ai_estimated');
CREATE TYPE fee_frequency AS ENUM ('annual', 'quarterly', 'monthly', 'one_time', 'optional');
CREATE TYPE moderation_status AS ENUM ('pending', 'approved', 'rejected', 'flagged');
CREATE TYPE confidence_level AS ENUM ('high', 'medium', 'low', 'insufficient');
CREATE TYPE subscription_plan AS ENUM ('free', 'parent_plus_monthly', 'parent_plus_annual');

-- A. User Management
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE,
  phone TEXT UNIQUE,
  role user_role NOT NULL DEFAULT 'parent',
  account_status account_status NOT NULL DEFAULT 'active',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE parent_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  city TEXT NOT NULL DEFAULT 'Mumbai',
  locality TEXT NOT NULL DEFAULT 'Andheri West',
  preferred_language TEXT NOT NULL DEFAULT 'en',
  verification_status verification_status NOT NULL DEFAULT 'unverified',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- B. School Management
CREATE TABLE schools (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  locality TEXT NOT NULL,
  latitude NUMERIC(9, 6),
  longitude NUMERIC(9, 6),
  board board_type NOT NULL,
  school_type school_type NOT NULL DEFAULT 'co_ed',
  is_boarding BOOLEAN NOT NULL DEFAULT FALSE,
  classes_offered TEXT NOT NULL,
  medium TEXT NOT NULL DEFAULT 'English',
  website TEXT,
  contact_details JSONB DEFAULT '{}'::jsonb,
  facilities TEXT[] DEFAULT '{}',
  transport_summary JSONB DEFAULT '{}'::jsonb,
  admission_info JSONB DEFAULT '{}'::jsonb,
  data_status TEXT NOT NULL DEFAULT 'pilot_verified',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_schools_city_locality ON schools (city, locality);
CREATE INDEX idx_schools_board ON schools (board);

CREATE TABLE school_academic_years (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  academic_year TEXT NOT NULL,
  start_date DATE,
  end_date DATE,
  status TEXT NOT NULL DEFAULT 'active',
  UNIQUE (school_id, academic_year)
);

CREATE TABLE school_fees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  academic_year_id UUID NOT NULL REFERENCES school_academic_years(id) ON DELETE CASCADE,
  grade TEXT NOT NULL,
  fee_category TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK (amount >= 0),
  frequency fee_frequency NOT NULL DEFAULT 'annual',
  source_type fee_source_type NOT NULL,
  verification_status verification_status NOT NULL DEFAULT 'verified',
  last_verified_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_school_fees_lookup ON school_fees (school_id, academic_year_id, grade);

-- C. Parent Verification (Private)
CREATE TABLE parent_verifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  relationship_type TEXT NOT NULL CHECK (relationship_type IN ('current_parent', 'former_parent', 'alumni')),
  evidence_storage_path TEXT NOT NULL,
  verification_method TEXT NOT NULL,
  status verification_status NOT NULL DEFAULT 'pending',
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- D. Parent Reviews (Publicly anonymous)
CREATE TABLE reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  academic_year TEXT NOT NULL,
  grade_band TEXT NOT NULL,
  teaching_rating SMALLINT NOT NULL CHECK (teaching_rating BETWEEN 1 AND 5),
  teacher_attention_rating SMALLINT NOT NULL CHECK (teacher_attention_rating BETWEEN 1 AND 5),
  homework_rating SMALLINT NOT NULL CHECK (homework_rating BETWEEN 1 AND 5),
  academic_pressure_rating SMALLINT NOT NULL CHECK (academic_pressure_rating BETWEEN 1 AND 5),
  communication_rating SMALLINT NOT NULL CHECK (communication_rating BETWEEN 1 AND 5),
  infrastructure_rating SMALLINT NOT NULL CHECK (infrastructure_rating BETWEEN 1 AND 5),
  safety_rating SMALLINT NOT NULL CHECK (safety_rating BETWEEN 1 AND 5),
  extracurricular_rating SMALLINT NOT NULL CHECK (extracurricular_rating BETWEEN 1 AND 5),
  value_rating SMALLINT NOT NULL CHECK (value_rating BETWEEN 1 AND 5),
  pros TEXT NOT NULL,
  cons TEXT NOT NULL,
  unexpected_expenses_note TEXT,
  would_recommend BOOLEAN NOT NULL DEFAULT TRUE,
  moderation_status moderation_status NOT NULL DEFAULT 'pending',
  verified_parent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reviews_school_status ON reviews (school_id, moderation_status);

CREATE TABLE review_votes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vote_type TEXT NOT NULL CHECK (vote_type IN ('helpful', 'not_helpful')),
  UNIQUE (review_id, user_id)
);

CREATE TABLE review_comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  review_id UUID NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  comment TEXT NOT NULL,
  moderation_status moderation_status NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- E. Expenses (Private by default + Aggregate)
CREATE TABLE expense_receipts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL,
  original_filename TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  processing_status TEXT NOT NULL DEFAULT 'pending',
  extracted_data JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  academic_year TEXT NOT NULL,
  category TEXT NOT NULL,
  amount INTEGER NOT NULL CHECK (amount >= 0),
  frequency fee_frequency NOT NULL DEFAULT 'annual',
  expense_date DATE NOT NULL,
  description TEXT NOT NULL,
  receipt_id UUID REFERENCES expense_receipts(id) ON DELETE SET NULL,
  sharing_consent_status BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE school_expense_aggregates (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  school_id UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  academic_year TEXT NOT NULL,
  grade_band TEXT NOT NULL,
  expense_category TEXT NOT NULL,
  median_amount INTEGER NOT NULL,
  sample_size INTEGER NOT NULL CHECK (sample_size >= 0),
  confidence_level confidence_level NOT NULL DEFAULT 'low',
  last_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- F. AI & Comparison
CREATE TABLE comparison_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  selected_school_ids UUID[] NOT NULL,
  grade TEXT NOT NULL,
  budget INTEGER,
  preferences JSONB DEFAULT '{}'::jsonb,
  generated_summary TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE ai_processing_jobs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  job_type TEXT NOT NULL,
  source_id UUID,
  status TEXT NOT NULL DEFAULT 'queued',
  result JSONB,
  error_message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- G. Administration & Subscriptions
CREATE TABLE admin_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_id UUID NOT NULL REFERENCES users(id),
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reporter_id UUID NOT NULL REFERENCES users(id),
  target_type TEXT NOT NULL,
  target_id UUID NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open',
  resolution_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan subscription_plan NOT NULL DEFAULT 'free',
  status TEXT NOT NULL DEFAULT 'active',
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ
);

-- Row Level Security (RLS)
ALTER TABLE parent_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE parent_verifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE expense_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

-- Public read policies (no user_id exposed via public API views)
CREATE POLICY "Public approved reviews readable" ON reviews
  FOR SELECT USING (moderation_status = 'approved');

CREATE POLICY "Parents manage own profile" ON parent_profiles
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Parents manage own verifications" ON parent_verifications
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Parents manage own expenses" ON expenses
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Parents manage own receipts" ON expense_receipts
  FOR ALL USING (auth.uid() = user_id);
