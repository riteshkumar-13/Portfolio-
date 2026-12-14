-- SQLite Local Development Schema for Ritesh Kumar Portfolio Platform

CREATE TABLE IF NOT EXISTS admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS profile (
  id INTEGER PRIMARY KEY DEFAULT 1,
  full_name TEXT NOT NULL,
  headline TEXT NOT NULL,
  short_intro TEXT NOT NULL,
  current_education_status TEXT NOT NULL,
  technical_interests TEXT NOT NULL,
  career_goal TEXT NOT NULL,
  career_roles TEXT NOT NULL DEFAULT '[]',
  willing_to_work_on TEXT NOT NULL DEFAULT '[]',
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
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS education_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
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
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS semester_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  education_id INTEGER NOT NULL REFERENCES education_records(id) ON DELETE CASCADE,
  semester_label TEXT NOT NULL,
  sgpa REAL NOT NULL,
  cgpa REAL DEFAULT NULL,
  credits REAL DEFAULT NULL,
  marksheet_url TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS academic_courses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  education_id INTEGER NOT NULL REFERENCES education_records(id) ON DELETE CASCADE,
  course_code TEXT NOT NULL DEFAULT '',
  course_name TEXT NOT NULL,
  semester TEXT NOT NULL,
  credits REAL DEFAULT NULL,
  marks_obtained REAL DEFAULT NULL,
  max_marks REAL DEFAULT 100.0,
  grade TEXT NOT NULL DEFAULT '',
  grade_points REAL DEFAULT NULL,
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'established',
  notes TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS experiences (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  company TEXT NOT NULL,
  role TEXT NOT NULL,
  employment_type TEXT NOT NULL DEFAULT 'Internship',
  location TEXT NOT NULL DEFAULT '',
  duration TEXT NOT NULL DEFAULT '',
  work_description TEXT NOT NULL DEFAULT '',
  responsibilities TEXT NOT NULL DEFAULT '[]',
  tech_stack TEXT NOT NULL DEFAULT '[]',
  certificate_url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  tagline TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Machine Learning',
  status TEXT NOT NULL DEFAULT 'completed',
  problem_statement TEXT NOT NULL DEFAULT '',
  objectives TEXT NOT NULL DEFAULT '[]',
  tech_stack TEXT NOT NULL DEFAULT '[]',
  features TEXT NOT NULL DEFAULT '[]',
  development_process TEXT NOT NULL DEFAULT '',
  challenges TEXT NOT NULL DEFAULT '',
  solutions TEXT NOT NULL DEFAULT '',
  results TEXT NOT NULL DEFAULT '',
  screenshot_urls TEXT NOT NULL DEFAULT '[]',
  github_url TEXT NOT NULL DEFAULT '',
  live_url TEXT NOT NULL DEFAULT '',
  featured INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS certifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Course',
  issuer TEXT NOT NULL,
  issue_date TEXT NOT NULL DEFAULT '',
  document_url TEXT NOT NULL DEFAULT '',
  verification_url TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  doc_type TEXT NOT NULL DEFAULT 'marksheet',
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  storage_key TEXT NOT NULL,
  public_url TEXT NOT NULL,
  is_public INTEGER NOT NULL DEFAULT 1,
  uploaded_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS contact_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sender_name TEXT NOT NULL,
  sender_email TEXT NOT NULL,
  company TEXT NOT NULL DEFAULT '',
  inquiry_type TEXT NOT NULL DEFAULT 'Job Opportunity',
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'unread',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
