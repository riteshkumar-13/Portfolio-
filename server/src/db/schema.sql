-- PostgreSQL / Supabase Schema for Ritesh Kumar Portfolio Platform

CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS profile (
  id INTEGER PRIMARY KEY DEFAULT 1,
  full_name TEXT NOT NULL,
  headline TEXT NOT NULL,
  short_intro TEXT NOT NULL,
  current_education_status TEXT NOT NULL,
  technical_interests TEXT NOT NULL,
  career_goal TEXT NOT NULL,
  career_roles JSONB NOT NULL DEFAULT '[]'::jsonb,
  willing_to_work_on JSONB NOT NULL DEFAULT '[]'::jsonb,
  about_academic_background TEXT NOT NULL DEFAULT '',
  about_programming_journey TEXT NOT NULL DEFAULT '',
  about_technical_interests TEXT NOT NULL DEFAULT '',
  about_problem_solving TEXT NOT NULL DEFAULT '',
  about_learning_journey TEXT NOT NULL DEFAULT '',
  about_professional_ambitions TEXT NOT NULL DEFAULT '',
  about_philosophy TEXT NOT NULL DEFAULT '',
  location TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  github_url TEXT NOT NULL DEFAULT '',
  linkedin_url TEXT NOT NULL DEFAULT '',
  website_url TEXT NOT NULL DEFAULT '',
  availability_status TEXT NOT NULL DEFAULT 'Open to AI/ML, Data Science & Software Internships',
  avatar_url TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS education_records (
  id SERIAL PRIMARY KEY,
  level TEXT NOT NULL DEFAULT 'other',
  institution TEXT NOT NULL,
  board_or_university TEXT NOT NULL DEFAULT '',
  degree_or_stream TEXT NOT NULL,
  admission_year TEXT NOT NULL DEFAULT '',
  passing_year TEXT NOT NULL DEFAULT '',
  percentage TEXT NOT NULL DEFAULT '',
  marks_obtained TEXT NOT NULL DEFAULT '',
  total_marks TEXT NOT NULL DEFAULT '',
  current_cgpa TEXT NOT NULL DEFAULT '',
  cgpa_scale TEXT NOT NULL DEFAULT '10.0',
  marksheet_url TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS semester_results (
  id SERIAL PRIMARY KEY,
  education_id INTEGER NOT NULL REFERENCES education_records(id) ON DELETE CASCADE,
  semester_label TEXT NOT NULL,
  sgpa NUMERIC(4, 2) NOT NULL,
  cgpa NUMERIC(4, 2) DEFAULT NULL,
  credits NUMERIC(5, 1) DEFAULT NULL,
  marksheet_url TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS academic_courses (
  id SERIAL PRIMARY KEY,
  education_id INTEGER NOT NULL REFERENCES education_records(id) ON DELETE CASCADE,
  course_code TEXT NOT NULL DEFAULT '',
  course_name TEXT NOT NULL,
  semester TEXT NOT NULL,
  credits NUMERIC(4, 1) DEFAULT NULL,
  marks_obtained NUMERIC(6, 2) DEFAULT NULL,
  max_marks NUMERIC(6, 2) DEFAULT 100.00,
  grade TEXT NOT NULL DEFAULT '',
  grade_points NUMERIC(4, 2) DEFAULT NULL,
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS skills (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'established',
  notes TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS experiences (
  id SERIAL PRIMARY KEY,
  company TEXT NOT NULL,
  role TEXT NOT NULL,
  employment_type TEXT NOT NULL DEFAULT 'Internship',
  location TEXT NOT NULL DEFAULT '',
  duration TEXT NOT NULL DEFAULT '',
  work_description TEXT NOT NULL DEFAULT '',
  responsibilities JSONB NOT NULL DEFAULT '[]'::jsonb,
  tech_stack JSONB NOT NULL DEFAULT '[]'::jsonb,
  certificate_url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  tagline TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Machine Learning',
  status TEXT NOT NULL DEFAULT 'completed',
  problem_statement TEXT NOT NULL DEFAULT '',
  objectives JSONB NOT NULL DEFAULT '[]'::jsonb,
  tech_stack JSONB NOT NULL DEFAULT '[]'::jsonb,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  development_process TEXT NOT NULL DEFAULT '',
  challenges TEXT NOT NULL DEFAULT '',
  solutions TEXT NOT NULL DEFAULT '',
  results TEXT NOT NULL DEFAULT '',
  screenshot_urls JSONB NOT NULL DEFAULT '[]'::jsonb,
  github_url TEXT NOT NULL DEFAULT '',
  live_url TEXT NOT NULL DEFAULT '',
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS certifications (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Course',
  issuer TEXT NOT NULL,
  issue_date TEXT NOT NULL DEFAULT '',
  document_url TEXT NOT NULL DEFAULT '',
  verification_url TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS documents (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  doc_type TEXT NOT NULL DEFAULT 'marksheet',
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  storage_key TEXT NOT NULL,
  public_url TEXT NOT NULL,
  is_public BOOLEAN NOT NULL DEFAULT TRUE,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id SERIAL PRIMARY KEY,
  sender_name TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  company TEXT NOT NULL DEFAULT '',
  inquiry_type TEXT NOT NULL DEFAULT 'Job Opportunity',
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unread',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
