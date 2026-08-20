export type Role = "admin" | "student";

export interface DbUser {
  id: number;
  email: string;
  password: string | null;
  role: Role;
  google_id: string | null;
  first_name: string | null;
  last_name: string | null;
  student_code: string | null;
  profile_complete: boolean;
  created_at: string;
}

export interface Unit {
  id: number;
  title: string;
  description: string | null;
  sort_order: number;
  created_at: string;
}

export interface Media {
  id: number;
  unit_id: number;
  title: string;
  description: string | null;
  media_type: "youtube" | "link" | "file" | "pdf" | "docx" | "doc";
  media_url: string;
  youtube_id: string | null;
  file_path: string | null;
  sort_order: number;
  created_at: string;
}

export interface Test {
  id: number;
  unit_id: number;
  test_type: "pre" | "post";
  title: string;
  created_at: string;
}

export interface Question {
  id: number;
  test_id: number;
  question_text: string;
  option_a: string | null;
  option_b: string | null;
  option_c: string | null;
  option_d: string | null;
  correct_answer: "a" | "b" | "c" | "d";
  sort_order: number;
  points: number;
}

export interface TestResult {
  id: number;
  user_id: number;
  test_id: number;
  score: number;
  max_score: number;
  total_questions: number;
  correct_answers: number;
  percentage: number;
  status: "pass" | "fail";
  taken_at: string;
}

export interface UnitProgress {
  id: number;
  user_id: number;
  unit_id: number;
  pre_test_done: boolean;
  content_viewed: boolean;
  post_test_done: boolean;
  completed_at: string | null;
}

export interface NewsItem {
  id: number;
  title: string;
  content: string;
  cover_image: string | null;
  start_date: string;
  end_date: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface RetakeSetting {
  id: number;
  user_id: number;
  test_id: number;
  penalty_percent: number;
  created_at: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}
