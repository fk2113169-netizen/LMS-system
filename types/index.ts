// Types and Domain Models for EduPulse LMS

export type UserRole = 'admin' | 'teacher' | 'student';
export type UserStatus = 'active' | 'suspended' | 'inactive';
export type CourseStatus = 'active' | 'draft' | 'archived';
export type EnrollmentStatus = 'active' | 'completed' | 'dropped' | 'pending';
export type ModuleStatus = 'draft' | 'published' | 'archived';
export type LessonContentType = 'video' | 'document' | 'interactive' | 'assignment';
export type LessonStatus = 'draft' | 'published';
export type SubmissionStatus = 'submitted' | 'graded' | 'late';
export type AnnouncementPriority = 'low' | 'normal' | 'high' | 'urgent';
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  role: UserRole;
  status: UserStatus;
  phone?: string;
  created_at: string;
  updated_at: string;
  last_login?: string;
  mfa_enabled: boolean;
  mfa_secret?: string;
  password_changed_at?: string;
  password_setup_completed: boolean;
}

export interface Student {
  id: string; // User ID
  student_id: string; // Format: STU-XXXXX-XXXXXX
  enrollment_date: string;
  gpa: number;
  total_credits: number;
  date_of_birth?: string;
  address?: string;
  city?: string;
  country?: string;
  bio?: string;
  learning_preferences?: {
    visual?: boolean;
    auditory?: boolean;
    reading_writing?: boolean;
    kinesthetic?: boolean;
    languages?: string[];
  };
  created_at: string;
  updated_at: string;
}

export interface Teacher {
  id: string; // User ID
  employee_id?: string;
  department?: string;
  qualification?: string;
  bio?: string;
  specializations?: string[]; // Array of subjects
  office_location?: string;
  office_hours?: {
    days: string[];
    time: string;
  };
  rating: number;
  total_students: number;
  created_at: string;
  updated_at: string;
}

export interface Admin {
  id: string; // User ID
  employee_id?: string;
  department?: string;
  permissions?: string[]; // permissions array
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  code: string;
  title: string;
  description?: string;
  teacher_id: string;
  credits: number;
  max_students: number;
  status: CourseStatus;
  start_date?: string;
  end_date?: string;
  syllabus_url?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  
  // Joined fields for display
  teacher_name?: string;
  student_count?: number;
  enrolled_status?: EnrollmentStatus;
}

export interface Enrollment {
  id: string;
  student_id: string;
  course_id: string;
  enrollment_date: string;
  status: EnrollmentStatus;
  grade?: string;
  final_score?: number;
  attendance_percentage: number;

  // Joined fields
  student_name?: string;
  student_id_code?: string;
  course_code?: string;
  course_title?: string;
}

export interface Module {
  id: string;
  course_id: string;
  title: string;
  description?: string;
  order_number: number;
  released_date?: string;
  status: ModuleStatus;
  created_at: string;
  updated_at: string;
}

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  content?: string;
  content_type: LessonContentType;
  content_url?: string;
  order_number: number;
  duration_minutes: number;
  status: LessonStatus;
  created_at: string;
  updated_at: string;
}

export interface Assignment {
  id: string;
  course_id: string;
  title: string;
  description?: string;
  due_date: string;
  created_by: string;
  total_points: number;
  pass_percentage: number;
  allow_late_submission: boolean;
  late_submission_penalty: number;
  created_at: string;
  updated_at: string;

  // Joined fields
  course_code?: string;
  course_title?: string;
}

export interface Submission {
  id: string;
  assignment_id: string;
  student_id: string;
  file_url?: string;
  submission_date: string;
  status: SubmissionStatus;
  points_earned?: number;
  feedback?: string;
  graded_by?: string;
  graded_date?: string;

  // Joined fields
  student_name?: string;
  student_id_code?: string;
  assignment_title?: string;
  assignment_total_points?: number;
  course_code?: string;
  course_title?: string;
}

export interface Announcement {
  id: string;
  course_id?: string; // null = system-wide
  created_by: string;
  title: string;
  content: string;
  priority: AnnouncementPriority;
  scheduled_at?: string;
  published_at: string;
  expires_at?: string;
  created_at: string;
  updated_at: string;

  // Joined fields
  author_name?: string;
  author_avatar?: string;
  course_code?: string;
}

export interface Message {
  id: string;
  sender_id: string;
  recipient_id: string;
  subject?: string;
  content: string;
  is_read: boolean;
  read_at?: string;
  created_at: string;

  // Joined fields
  sender_name?: string;
  sender_avatar?: string;
  recipient_name?: string;
}

export interface AuditLog {
  id: string;
  admin_id: string;
  action: string;
  entity_type?: string;
  entity_id?: string;
  old_values?: any;
  new_values?: any;
  ip_address?: string;
  user_agent?: string;
  created_at: string;

  // Joined fields
  admin_name?: string;
}

export interface Gradebook {
  id: string;
  course_id: string;
  student_id: string;
  assignment_id?: string;
  score?: number;
  feedback?: string;
  graded_at?: string;
}

export interface StudentProgress {
  id: string;
  student_id: string;
  course_id: string;
  module_id?: string;
  lesson_id?: string;
  completion_percentage: number;
  last_accessed?: string;
  time_spent_minutes: number;
  created_at: string;
  updated_at: string;
}

export interface DiscussionForum {
  id: string;
  course_id: string;
  title: string;
  description?: string;
  created_by: string;
  created_at: string;
}

export interface ForumPost {
  id: string;
  forum_id: string;
  user_id: string;
  title: string;
  content: string;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;

  // Joined fields
  author_name?: string;
  author_role?: UserRole;
  author_avatar?: string;
  reply_count?: number;
}

export interface ForumReply {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;

  // Joined fields
  author_name?: string;
  author_role?: UserRole;
  author_avatar?: string;
}

export interface Attendance {
  id: string;
  course_id: string;
  student_id: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  marked_by: string;
  marked_at: string;

  // Joined fields
  student_name?: string;
  student_id_code?: string;
}
