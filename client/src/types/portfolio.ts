export interface Profile {
  id: number;
  full_name: string;
  headline: string;
  short_intro: string;
  current_education_status: string;
  technical_interests: string;
  career_goal: string;
  career_roles: string[];
  willing_to_work_on: string[];
  about_academic_background: string;
  about_programming_journey: string;
  about_technical_interests: string;
  about_problem_solving: string;
  about_learning_journey: string;
  about_professional_ambitions: string;
  about_philosophy: string;
  location: string;
  email: string;
  phone: string;
  github_url: string;
  linkedin_url: string;
  website_url: string;
  availability_status: string;
  avatar_url: string;
}

export interface EducationRecord {
  id: number;
  level: 'class_10' | 'class_12' | 'btech' | 'other';
  institution: string;
  board_or_university: string;
  degree_or_stream: string;
  admission_year: string;
  passing_year: string;
  percentage: string;
  marks_obtained: string;
  total_marks: string;
  current_cgpa: string;
  cgpa_scale: string;
  marksheet_url: string;
  notes: string;
  sort_order: number;
}

export interface SemesterResult {
  id: number;
  education_id: number;
  semester_label: string;
  sgpa: number;
  cgpa: number | null;
  credits: number | null;
  marksheet_url: string;
  notes: string;
  sort_order: number;
}

export interface AcademicCourse {
  id: number;
  education_id: number;
  course_code: string;
  course_name: string;
  semester: string;
  credits: number | null;
  marks_obtained: number | null;
  max_marks: number;
  grade: string;
  grade_points: number | null;
  notes: string;
}

export interface Skill {
  id: number;
  name: string;
  category: string;
  status: 'established' | 'learning';
  notes: string;
  sort_order: number;
}

export interface Experience {
  id: number;
  company: string;
  role: string;
  employment_type: string;
  location: string;
  duration: string;
  work_description: string;
  responsibilities: string[];
  tech_stack: string[];
  certificate_url: string;
  sort_order: number;
}

export interface Project {
  id: number;
  slug: string;
  title: string;
  tagline: string;
  category:
    | 'Artificial Intelligence'
    | 'Machine Learning'
    | 'Data Science'
    | 'Web Development'
    | 'Other';
  status: 'completed' | 'in_progress' | 'planned';
  problem_statement: string;
  objectives: string[];
  tech_stack: string[];
  features: string[];
  development_process: string;
  challenges: string;
  solutions: string;
  results: string;
  screenshot_urls: string[];
  github_url: string;
  live_url: string;
  featured: boolean;
  sort_order: number;
}

export interface Certification {
  id: number;
  title: string;
  category: string;
  issuer: string;
  issue_date: string;
  document_url: string;
  verification_url: string;
  description: string;
  sort_order: number;
}

export interface PortfolioDocument {
  id: number;
  title: string;
  doc_type:
    | 'marksheet'
    | 'certificate'
    | 'project_screenshot'
    | 'profile_photo'
    | 'resume_override'
    | 'other';
  file_name: string;
  mime_type: string;
  file_size: number;
  storage_key: string;
  public_url: string;
  is_public: boolean;
  uploaded_at: string;
}

export interface ContactMessage {
  id: number;
  sender_name: string;
  sender_email: string;
  company: string;
  inquiry_type: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  created_at: string;
}

export interface AdminUser {
  id: number;
  email: string;
  name: string;
}

export interface AdminStats {
  projects: number;
  education: number;
  semesters: number;
  experiences: number;
  certifications: number;
  documents: number;
  unreadMessages: number;
}
