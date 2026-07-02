import { 
  User, Student, Teacher, Admin, Course, Enrollment, Module, Lesson, 
  Assignment, Submission, Announcement, Message, AuditLog, 
  DiscussionForum, ForumPost, ForumReply, Attendance 
} from '@/types';

// Helper for simulating api delay
const delay = (ms: number = 200) => new Promise(resolve => setTimeout(resolve, ms));

// LocalStorage Keys
const KEYS = {
  USERS: 'edupulse_users',
  STUDENTS: 'edupulse_students',
  TEACHERS: 'edupulse_teachers',
  ADMINS: 'edupulse_admins',
  COURSES: 'edupulse_courses',
  ENROLLMENTS: 'edupulse_enrollments',
  MODULES: 'edupulse_modules',
  LESSONS: 'edupulse_lessons',
  ASSIGNMENTS: 'edupulse_assignments',
  SUBMISSIONS: 'edupulse_submissions',
  ANNOUNCEMENTS: 'edupulse_announcements',
  MESSAGES: 'edupulse_messages',
  AUDIT_LOGS: 'edupulse_audit_logs',
  DISCUSSION_FORUMS: 'edupulse_forums',
  FORUM_POSTS: 'edupulse_forum_posts',
  FORUM_REPLIES: 'edupulse_forum_replies',
  ATTENDANCE: 'edupulse_attendance',
  SETTINGS: 'edupulse_settings',
};

// Seed Data
const SEED_USERS: User[] = [
  {
    id: 'user-admin-1',
    email: 'admin@hayat.edu',
    full_name: 'Dr. Sarah Jenkins',
    role: 'admin',
    status: 'active',
    phone: '+1 (555) 019-2834',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    mfa_enabled: true,
    password_setup_completed: true,
  },
  {
    id: 'user-teacher-1',
    email: 'teacher@hayat.edu',
    full_name: 'Prof. Alexander Wright',
    role: 'teacher',
    status: 'active',
    phone: '+1 (555) 014-9988',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    mfa_enabled: false,
    password_setup_completed: true,
  },
  {
    id: 'user-student-1',
    email: 'student@hayat.edu',
    full_name: 'Emma Watson',
    role: 'student',
    status: 'active',
    phone: '+1 (555) 012-3456',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    mfa_enabled: false,
    password_setup_completed: true,
  },
  {
    id: 'user-student-2',
    email: 'newstudent@hayat.edu',
    full_name: 'Marcus Aurelius',
    role: 'student',
    status: 'active',
    phone: '+1 (555) 011-8822',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    mfa_enabled: false,
    password_setup_completed: false, // For first-time onboarding
  }
];

const SEED_STUDENTS: Student[] = [
  {
    id: 'user-student-1',
    student_id: 'STU-12345-678901',
    enrollment_date: new Date().toISOString(),
    gpa: 3.85,
    total_credits: 12,
    date_of_birth: '2004-04-15',
    address: '123 Academic Way',
    city: 'Boston',
    country: 'United States',
    bio: 'Computer Science sophomore specializing in human-computer interaction and design systems.',
    learning_preferences: { visual: true, reading_writing: true },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'user-student-2',
    student_id: 'STU-99999-999999',
    enrollment_date: new Date().toISOString(),
    gpa: 0,
    total_credits: 0,
    date_of_birth: '2005-09-22',
    address: '456 Novice St',
    city: 'Rome',
    country: 'Italy',
    bio: 'Incoming freshman excited to study classical algorithms and philosophy.',
    learning_preferences: { kinesthetic: true },
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

const SEED_TEACHERS: Teacher[] = [
  {
    id: 'user-teacher-1',
    employee_id: 'EMP-TCH-001',
    department: 'Computer Science & Design',
    qualification: 'Ph.D. in Human-Computer Interaction, MIT',
    bio: 'Alexander has 12 years of teaching experience. His research focuses on responsive interface frameworks and digital learning spaces.',
    specializations: ['UI/UX Design', 'Advanced Frontend Development', 'Software Architecture'],
    office_location: 'Science Building, Hall C, Room 304',
    office_hours: { days: ['Mon', 'Wed'], time: '14:00 - 16:00' },
    rating: 4.92,
    total_students: 84,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

const SEED_ADMINS: Admin[] = [
  {
    id: 'user-admin-1',
    employee_id: 'EMP-ADM-001',
    department: 'Office of the Registrar',
    permissions: ['all'],
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

const SEED_COURSES: Course[] = [
  {
    id: 'course-1',
    code: 'CS101',
    title: 'Introduction to Computer Science',
    description: 'Foundational concepts in computing, programming logic, loops, datatypes, and procedural coding using Python.',
    teacher_id: 'user-teacher-1',
    credits: 3,
    max_students: 45,
    status: 'active',
    start_date: '2026-09-01',
    end_date: '2026-12-15',
    syllabus_url: '#',
    created_by: 'user-admin-1',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'course-2',
    code: 'DS201',
    title: 'Data Structures & Algorithms',
    description: 'Analysis of sorting and searching algorithms, linear lists, stacks, queues, hash tables, binary trees, and graphs.',
    teacher_id: 'user-teacher-1',
    credits: 4,
    max_students: 35,
    status: 'active',
    start_date: '2026-09-01',
    end_date: '2026-12-15',
    syllabus_url: '#',
    created_by: 'user-admin-1',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'course-3',
    code: 'DESIGN101',
    title: 'Stitch Creative Design & UI Foundations',
    description: 'Learn modern UI styling methods, typography alignment, grid models, colorspaces, tonal minimalism, and layouts.',
    teacher_id: 'user-teacher-1',
    credits: 3,
    max_students: 30,
    status: 'active',
    start_date: '2026-09-01',
    end_date: '2026-12-15',
    syllabus_url: '#',
    created_by: 'user-admin-1',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

const SEED_ENROLLMENTS: Enrollment[] = [
  {
    id: 'enr-1',
    student_id: 'user-student-1',
    course_id: 'course-1',
    enrollment_date: new Date().toISOString(),
    status: 'active',
    attendance_percentage: 95.0,
  },
  {
    id: 'enr-2',
    student_id: 'user-student-1',
    course_id: 'course-3',
    enrollment_date: new Date().toISOString(),
    status: 'active',
    attendance_percentage: 100.0,
  }
];

const SEED_MODULES: Module[] = [
  {
    id: 'mod-1',
    course_id: 'course-3',
    title: 'Module 1: Introduction to Tonal Systems',
    description: 'Exploring surface hierarchies, borders, and ambient styling.',
    order_number: 1,
    status: 'published',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'mod-2',
    course_id: 'course-3',
    title: 'Module 2: Layout & Typography Rhythms',
    description: 'Implementing Inter, Poppins, spacing structures, and grid gutters.',
    order_number: 2,
    status: 'published',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

const SEED_LESSONS: Lesson[] = [
  {
    id: 'les-1',
    module_id: 'mod-1',
    title: 'Lesson 1.1: Color Rules & Chromatic Balance',
    content: 'Tonal minimalism centers on using monochromatic surfaces combined with subtle accent points to draw eye guidance. Our primary Teal #00685f acts as the main beacon of interaction.',
    content_type: 'document',
    order_number: 1,
    duration_minutes: 20,
    status: 'published',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'les-2',
    module_id: 'mod-1',
    title: 'Lesson 1.2: Interactive Elevations',
    content_url: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800&auto=format&fit=crop&q=60',
    content: 'A video overview illustrating elevation levels from 0 (background slate) up to level 3 (modal drop shadows).',
    content_type: 'video',
    order_number: 2,
    duration_minutes: 15,
    status: 'published',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

const SEED_ASSIGNMENTS: Assignment[] = [
  {
    id: 'asg-1',
    course_id: 'course-3',
    title: 'Assignment 1: Portfolio Tonal Mockup',
    description: 'Design a clean portfolio splash landing using the exact palette defined in DESIGN.md. Ensure proper contrast ratio (4.5:1 minimum) and semantic indicator layouts.',
    due_date: new Date(Date.now() + 1000 * 60 * 60 * 24 * 5).toISOString(), // 5 days from now
    created_by: 'user-teacher-1',
    total_points: 100,
    pass_percentage: 60,
    allow_late_submission: true,
    late_submission_penalty: 5,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'asg-2',
    course_id: 'course-3',
    title: 'Assignment 2: Typography Scale Exercise',
    description: 'Write a responsive web page containing headings, labels, and paragraph components conforming to the 8px grid alignment and Inter spacing definitions.',
    due_date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days ago
    created_by: 'user-teacher-1',
    total_points: 100,
    pass_percentage: 60,
    allow_late_submission: false,
    late_submission_penalty: 0,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 10).toISOString()
  }
];

const SEED_SUBMISSIONS: Submission[] = [
  {
    id: 'sub-2',
    assignment_id: 'asg-2',
    student_id: 'user-student-1',
    file_url: 'typography_exercise.pdf',
    submission_date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(),
    status: 'graded',
    points_earned: 92,
    feedback: 'Excellent typographic visual rhythm! Text contrast is compliant. Try tightening the line spacing on sub-labels.',
    graded_by: 'user-teacher-1',
    graded_date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1).toISOString(),
  }
];

const SEED_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    course_id: undefined, // system wide
    created_by: 'user-admin-1',
    title: 'Hayat Public School System Maintenance',
    content: 'The LMS database will undergo a security audit and routine updates on Saturday at 2:00 AM UTC. Expect up to 10 minutes of read-only state.',
    priority: 'high',
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  },
  {
    id: 'ann-2',
    course_id: 'course-3',
    created_by: 'user-teacher-1',
    title: 'Welcome to Stitch Foundations!',
    content: 'Please make sure you have read through DESIGN.md in the academic_precision folder before starting module 1. The color tokens will be referenced daily.',
    priority: 'normal',
    published_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  }
];

const SEED_MESSAGES: Message[] = [
  {
    id: 'msg-1',
    sender_id: 'user-teacher-1',
    recipient_id: 'user-student-1',
    subject: 'Feedback on Class Engagement',
    content: 'Hi Emma, I noticed you have been doing very well in Module 1. Would you be interested in assisting in the student review board next semester?',
    is_read: false,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
  }
];

const SEED_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-1',
    admin_id: 'user-admin-1',
    action: 'CREATE_USER',
    entity_type: 'user',
    entity_id: 'user-student-2',
    new_values: { email: 'newstudent@hayat.edu', role: 'student' },
    ip_address: '192.168.1.5' as any,
    user_agent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0',
    created_at: new Date().toISOString(),
  }
];

const SEED_DISCUSSION_FORUMS = [
  {
    id: 'frm-1',
    course_id: 'course-3',
    title: 'Stitch Design Q&A Forum',
    description: 'Post design inquiries, UI comparisons, and tool tips here.',
    created_by: 'user-teacher-1',
    created_at: new Date().toISOString(),
  }
];

const SEED_FORUM_POSTS: ForumPost[] = [
  {
    id: 'pst-1',
    forum_id: 'frm-1',
    user_id: 'user-student-1',
    title: 'Is secondary-fixed color used for main text or borders?',
    content: 'Referring to DESIGN.md, secondary-fixed is #d8e3fb. Should we reserve this primarily for container overlays or does it serve well as text labels?',
    is_pinned: true,
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
  }
];

const SEED_FORUM_REPLIES: ForumReply[] = [
  {
    id: 'rep-1',
    post_id: 'pst-1',
    user_id: 'user-teacher-1',
    content: 'Excellent query Emma. Secondary-fixed is designed as a background/overlay fill. For text labels, stick to on-secondary-fixed or on-surface-variant to ensure readability.',
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    updated_at: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
  }
];

const SEED_ATTENDANCE: Attendance[] = [
  {
    id: 'att-1',
    course_id: 'course-3',
    student_id: 'user-student-1',
    date: new Date().toISOString().split('T')[0],
    status: 'present',
    marked_by: 'user-teacher-1',
    marked_at: new Date().toISOString(),
  }
];

// Helper to initialize and retrieve items
function getCollection<T>(key: string, seed: T[]): T[] {
  if (typeof window === 'undefined') return seed;
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(seed));
    return seed;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return seed;
  }
}

function saveCollection<T>(key: string, data: T[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(key, JSON.stringify(data));
}

// Database Mock Engine Export
export const MockDB = {
  // Initialization
  init: () => {
    getCollection(KEYS.USERS, SEED_USERS);
    getCollection(KEYS.STUDENTS, SEED_STUDENTS);
    getCollection(KEYS.TEACHERS, SEED_TEACHERS);
    getCollection(KEYS.ADMINS, SEED_ADMINS);
    getCollection(KEYS.COURSES, SEED_COURSES);
    getCollection(KEYS.ENROLLMENTS, SEED_ENROLLMENTS);
    getCollection(KEYS.MODULES, SEED_MODULES);
    getCollection(KEYS.LESSONS, SEED_LESSONS);
    getCollection(KEYS.ASSIGNMENTS, SEED_ASSIGNMENTS);
    getCollection(KEYS.SUBMISSIONS, SEED_SUBMISSIONS);
    getCollection(KEYS.ANNOUNCEMENTS, SEED_ANNOUNCEMENTS);
    getCollection(KEYS.MESSAGES, SEED_MESSAGES);
    getCollection(KEYS.AUDIT_LOGS, SEED_AUDIT_LOGS);
    getCollection(KEYS.DISCUSSION_FORUMS, SEED_DISCUSSION_FORUMS);
    getCollection(KEYS.FORUM_POSTS, SEED_FORUM_POSTS);
    getCollection(KEYS.FORUM_REPLIES, SEED_FORUM_REPLIES);
    getCollection(KEYS.ATTENDANCE, SEED_ATTENDANCE);
  },

  // USERS / PROFILE API
  getUsers: async () => {
    await delay();
    return getCollection(KEYS.USERS, SEED_USERS);
  },

  getUserById: async (id: string) => {
    await delay();
    const users = getCollection(KEYS.USERS, SEED_USERS);
    return users.find(u => u.id === id) || null;
  },

  getStudentByIdCode: async (studentIdCode: string) => {
    await delay();
    const students = getCollection(KEYS.STUDENTS, SEED_STUDENTS);
    const stu = students.find(s => s.student_id === studentIdCode);
    if (!stu) return null;
    const users = getCollection(KEYS.USERS, SEED_USERS);
    const usr = users.find(u => u.id === stu.id);
    return usr ? { ...usr, student: stu } : null;
  },

  createUser: async (user: User, details: any) => {
    await delay();
    const users = getCollection(KEYS.USERS, SEED_USERS);
    users.push(user);
    saveCollection(KEYS.USERS, users);

    if (user.role === 'student') {
      const students = getCollection(KEYS.STUDENTS, SEED_STUDENTS);
      students.push({
        id: user.id,
        student_id: details.student_id || `STU-${Math.floor(10000 + Math.random() * 90000)}-${Math.floor(100000 + Math.random() * 900000)}`,
        enrollment_date: new Date().toISOString(),
        gpa: 0,
        total_credits: 0,
        bio: details.bio || '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      saveCollection(KEYS.STUDENTS, students);
    } else if (user.role === 'teacher') {
      const teachers = getCollection(KEYS.TEACHERS, SEED_TEACHERS);
      teachers.push({
        id: user.id,
        employee_id: details.employee_id || `EMP-TCH-${Math.floor(100 + Math.random() * 900)}`,
        department: details.department || 'General Education',
        qualification: details.qualification || '',
        rating: 5.0,
        total_students: 0,
        specializations: details.specializations || [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      saveCollection(KEYS.TEACHERS, teachers);
    } else if (user.role === 'admin') {
      const admins = getCollection(KEYS.ADMINS, SEED_ADMINS);
      admins.push({
        id: user.id,
        employee_id: details.employee_id || `EMP-ADM-${Math.floor(100 + Math.random() * 900)}`,
        department: details.department || 'Administration',
        permissions: ['all'],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
      saveCollection(KEYS.ADMINS, admins);
    }
    return user;
  },

  updateUser: async (id: string, updates: Partial<User>) => {
    await delay();
    const users = getCollection(KEYS.USERS, SEED_USERS);
    const idx = users.findIndex(u => u.id === id);
    if (idx === -1) throw new Error('User not found');
    users[idx] = { ...users[idx], ...updates, updated_at: new Date().toISOString() };
    saveCollection(KEYS.USERS, users);
    return users[idx];
  },

  deleteUser: async (id: string) => {
    await delay();
    let users = getCollection(KEYS.USERS, SEED_USERS);
    users = users.filter(u => u.id !== id);
    saveCollection(KEYS.USERS, users);

    let students = getCollection(KEYS.STUDENTS, SEED_STUDENTS);
    saveCollection(KEYS.STUDENTS, students.filter(s => s.id !== id));

    let teachers = getCollection(KEYS.TEACHERS, SEED_TEACHERS);
    saveCollection(KEYS.TEACHERS, teachers.filter(t => t.id !== id));

    let admins = getCollection(KEYS.ADMINS, SEED_ADMINS);
    saveCollection(KEYS.ADMINS, admins.filter(a => a.id !== id));
    return true;
  },

  // STUDENTS DETAILED
  getStudentProfile: async (id: string) => {
    await delay();
    const students = getCollection(KEYS.STUDENTS, SEED_STUDENTS);
    return students.find(s => s.id === id) || null;
  },

  updateStudentProfile: async (id: string, updates: Partial<Student>) => {
    await delay();
    const students = getCollection(KEYS.STUDENTS, SEED_STUDENTS);
    const idx = students.findIndex(s => s.id === id);
    if (idx === -1) throw new Error('Student profile not found');
    students[idx] = { ...students[idx], ...updates, updated_at: new Date().toISOString() };
    saveCollection(KEYS.STUDENTS, students);
    return students[idx];
  },

  // TEACHERS DETAILED
  getTeachers: async () => {
    await delay();
    const teachers = getCollection(KEYS.TEACHERS, SEED_TEACHERS);
    const users = getCollection(KEYS.USERS, SEED_USERS);
    return teachers.map(t => {
      const u = users.find(usr => usr.id === t.id);
      return { ...t, full_name: u?.full_name || 'Unknown Teacher', email: u?.email || '' };
    });
  },

  // COURSES
  getCourses: async (filters?: { status?: string; teacherId?: string; studentId?: string }) => {
    await delay();
    let courses = getCollection(KEYS.COURSES, SEED_COURSES);
    const enrollments = getCollection(KEYS.ENROLLMENTS, SEED_ENROLLMENTS);
    const users = getCollection(KEYS.USERS, SEED_USERS);

    if (filters?.status) {
      courses = courses.filter(c => c.status === filters.status);
    }
    if (filters?.teacherId) {
      courses = courses.filter(c => c.teacher_id === filters.teacherId);
    }
    if (filters?.studentId) {
      const courseIds = enrollments.filter(e => e.student_id === filters.studentId && e.status === 'active').map(e => e.course_id);
      courses = courses.filter(c => courseIds.includes(c.id));
    }

    return courses.map(c => {
      const t = users.find(u => u.id === c.teacher_id);
      const ec = enrollments.filter(e => e.course_id === c.id && e.status === 'active').length;
      return {
        ...c,
        teacher_name: t?.full_name || 'Prof. Faculty Member',
        student_count: ec,
      };
    });
  },

  getCourseById: async (id: string, userId?: string) => {
    await delay();
    const courses = getCollection(KEYS.COURSES, SEED_COURSES);
    const course = courses.find(c => c.id === id);
    if (!course) return null;

    const users = getCollection(KEYS.USERS, SEED_USERS);
    const enrollments = getCollection(KEYS.ENROLLMENTS, SEED_ENROLLMENTS);
    const t = users.find(u => u.id === course.teacher_id);
    const studentCount = enrollments.filter(e => e.course_id === id && e.status === 'active').length;
    
    let enrolledStatus = undefined;
    if (userId) {
      const enr = enrollments.find(e => e.course_id === id && e.student_id === userId);
      enrolledStatus = enr?.status;
    }

    return {
      ...course,
      teacher_name: t?.full_name || 'Prof. Faculty Member',
      student_count: studentCount,
      enrolled_status: enrolledStatus,
    };
  },

  createCourse: async (course: Course) => {
    await delay();
    const courses = getCollection(KEYS.COURSES, SEED_COURSES);
    courses.push(course);
    saveCollection(KEYS.COURSES, courses);
    return course;
  },

  updateCourse: async (id: string, updates: Partial<Course>) => {
    await delay();
    const courses = getCollection(KEYS.COURSES, SEED_COURSES);
    const idx = courses.findIndex(c => c.id === id);
    if (idx === -1) throw new Error('Course not found');
    courses[idx] = { ...courses[idx], ...updates, updated_at: new Date().toISOString() };
    saveCollection(KEYS.COURSES, courses);
    return courses[idx];
  },

  deleteCourse: async (id: string) => {
    await delay();
    let courses = getCollection(KEYS.COURSES, SEED_COURSES);
    courses = courses.filter(c => c.id !== id);
    saveCollection(KEYS.COURSES, courses);
    return true;
  },

  // ENROLLMENTS
  getEnrollments: async (courseId: string) => {
    await delay();
    const enrollments = getCollection(KEYS.ENROLLMENTS, SEED_ENROLLMENTS);
    const users = getCollection(KEYS.USERS, SEED_USERS);
    const students = getCollection(KEYS.STUDENTS, SEED_STUDENTS);

    return enrollments
      .filter(e => e.course_id === courseId)
      .map(e => {
        const u = users.find(usr => usr.id === e.student_id);
        const s = students.find(st => st.id === e.student_id);
        return {
          ...e,
          student_name: u?.full_name || 'Student User',
          student_id_code: s?.student_id || 'STU-XXXXX',
        };
      });
  },

  enrollStudent: async (studentId: string, courseId: string) => {
    await delay();
    const enrollments = getCollection(KEYS.ENROLLMENTS, SEED_ENROLLMENTS);
    
    // Check if already enrolled
    const exists = enrollments.find(e => e.student_id === studentId && e.course_id === courseId);
    if (exists) {
      if (exists.status !== 'active') {
        exists.status = 'active';
        saveCollection(KEYS.ENROLLMENTS, enrollments);
      }
      return exists;
    }

    const newEnr: Enrollment = {
      id: `enr-${Math.floor(Math.random() * 100000)}`,
      student_id: studentId,
      course_id: courseId,
      enrollment_date: new Date().toISOString(),
      status: 'active',
      attendance_percentage: 100,
    };
    
    enrollments.push(newEnr);
    saveCollection(KEYS.ENROLLMENTS, enrollments);
    return newEnr;
  },

  dropStudent: async (studentId: string, courseId: string) => {
    await delay();
    const enrollments = getCollection(KEYS.ENROLLMENTS, SEED_ENROLLMENTS);
    const idx = enrollments.findIndex(e => e.student_id === studentId && e.course_id === courseId);
    if (idx !== -1) {
      enrollments[idx].status = 'dropped';
      saveCollection(KEYS.ENROLLMENTS, enrollments);
      return true;
    }
    return false;
  },

  // MODULES & LESSONS
  getModules: async (courseId: string) => {
    await delay();
    const modules = getCollection(KEYS.MODULES, SEED_MODULES);
    return modules
      .filter(m => m.course_id === courseId)
      .sort((a, b) => a.order_number - b.order_number);
  },

  createModule: async (module: Module) => {
    await delay();
    const modules = getCollection(KEYS.MODULES, SEED_MODULES);
    modules.push(module);
    saveCollection(KEYS.MODULES, modules);
    return module;
  },

  updateModule: async (id: string, updates: Partial<Module>) => {
    await delay();
    const modules = getCollection(KEYS.MODULES, SEED_MODULES);
    const idx = modules.findIndex(m => m.id === id);
    if (idx === -1) throw new Error('Module not found');
    modules[idx] = { ...modules[idx], ...updates, updated_at: new Date().toISOString() };
    saveCollection(KEYS.MODULES, modules);
    return modules[idx];
  },

  deleteModule: async (id: string) => {
    await delay();
    let modules = getCollection(KEYS.MODULES, SEED_MODULES);
    modules = modules.filter(m => m.id !== id);
    saveCollection(KEYS.MODULES, modules);
    return true;
  },

  getLessons: async (moduleId: string) => {
    await delay();
    const lessons = getCollection(KEYS.LESSONS, SEED_LESSONS);
    return lessons
      .filter(l => l.module_id === moduleId)
      .sort((a, b) => a.order_number - b.order_number);
  },

  createLesson: async (lesson: Lesson) => {
    await delay();
    const lessons = getCollection(KEYS.LESSONS, SEED_LESSONS);
    lessons.push(lesson);
    saveCollection(KEYS.LESSONS, lessons);
    return lesson;
  },

  updateLesson: async (id: string, updates: Partial<Lesson>) => {
    await delay();
    const lessons = getCollection(KEYS.LESSONS, SEED_LESSONS);
    const idx = lessons.findIndex(l => l.id === id);
    if (idx === -1) throw new Error('Lesson not found');
    lessons[idx] = { ...lessons[idx], ...updates, updated_at: new Date().toISOString() };
    saveCollection(KEYS.LESSONS, lessons);
    return lessons[idx];
  },

  deleteLesson: async (id: string) => {
    await delay();
    let lessons = getCollection(KEYS.LESSONS, SEED_LESSONS);
    lessons = lessons.filter(l => l.id !== id);
    saveCollection(KEYS.LESSONS, lessons);
    return true;
  },

  // ASSIGNMENTS & SUBMISSIONS
  getAssignments: async (courseId?: string) => {
    await delay();
    let assignments = getCollection(KEYS.ASSIGNMENTS, SEED_ASSIGNMENTS);
    if (courseId) {
      assignments = assignments.filter(a => a.course_id === courseId);
    }
    const courses = getCollection(KEYS.COURSES, SEED_COURSES);
    return assignments.map(a => {
      const c = courses.find(course => course.id === a.course_id);
      return {
        ...a,
        course_code: c?.code || '',
        course_title: c?.title || '',
      };
    });
  },

  createAssignment: async (assignment: Assignment) => {
    await delay();
    const assignments = getCollection(KEYS.ASSIGNMENTS, SEED_ASSIGNMENTS);
    assignments.push(assignment);
    saveCollection(KEYS.ASSIGNMENTS, assignments);
    return assignment;
  },

  updateAssignment: async (id: string, updates: Partial<Assignment>) => {
    await delay();
    const assignments = getCollection(KEYS.ASSIGNMENTS, SEED_ASSIGNMENTS);
    const idx = assignments.findIndex(a => a.id === id);
    if (idx === -1) throw new Error('Assignment not found');
    assignments[idx] = { ...assignments[idx], ...updates, updated_at: new Date().toISOString() };
    saveCollection(KEYS.ASSIGNMENTS, assignments);
    return assignments[idx];
  },

  deleteAssignment: async (id: string) => {
    await delay();
    let assignments = getCollection(KEYS.ASSIGNMENTS, SEED_ASSIGNMENTS);
    assignments = assignments.filter(a => a.id !== id);
    saveCollection(KEYS.ASSIGNMENTS, assignments);
    return true;
  },

  getSubmissionsByAssignment: async (assignmentId: string) => {
    await delay();
    const submissions = getCollection(KEYS.SUBMISSIONS, SEED_SUBMISSIONS);
    const users = getCollection(KEYS.USERS, SEED_USERS);
    const students = getCollection(KEYS.STUDENTS, SEED_STUDENTS);

    return submissions
      .filter(s => s.assignment_id === assignmentId)
      .map(s => {
        const u = users.find(usr => usr.id === s.student_id);
        const st = students.find(student => student.id === s.student_id);
        return {
          ...s,
          student_name: u?.full_name || 'Student Name',
          student_id_code: st?.student_id || 'STU-XXXXX',
        };
      });
  },

  getStudentSubmissions: async (studentId: string) => {
    await delay();
    const submissions = getCollection(KEYS.SUBMISSIONS, SEED_SUBMISSIONS);
    const assignments = getCollection(KEYS.ASSIGNMENTS, SEED_ASSIGNMENTS);
    const courses = getCollection(KEYS.COURSES, SEED_COURSES);

    return submissions
      .filter(s => s.student_id === studentId)
      .map(s => {
        const a = assignments.find(asg => asg.id === s.assignment_id);
        const c = courses.find(course => course.id === a?.course_id);
        return {
          ...s,
          assignment_title: a?.title || 'Unknown Assignment',
          assignment_total_points: a?.total_points || 100,
          course_code: c?.code || '',
          course_title: c?.title || '',
        };
      });
  },

  submitAssignment: async (submission: Submission) => {
    await delay();
    const submissions = getCollection(KEYS.SUBMISSIONS, SEED_SUBMISSIONS);
    const idx = submissions.findIndex(s => s.assignment_id === submission.assignment_id && s.student_id === submission.student_id);
    
    if (idx !== -1) {
      submissions[idx] = { ...submissions[idx], ...submission, submission_date: new Date().toISOString() };
    } else {
      submissions.push(submission);
    }
    
    saveCollection(KEYS.SUBMISSIONS, submissions);
    return submission;
  },

  gradeSubmission: async (submissionId: string, points: number, feedback: string, teacherId: string) => {
    await delay();
    const submissions = getCollection(KEYS.SUBMISSIONS, SEED_SUBMISSIONS);
    const idx = submissions.findIndex(s => s.id === submissionId);
    if (idx === -1) throw new Error('Submission not found');

    submissions[idx] = {
      ...submissions[idx],
      points_earned: points,
      feedback: feedback,
      status: 'graded',
      graded_by: teacherId,
      graded_date: new Date().toISOString(),
    };
    
    saveCollection(KEYS.SUBMISSIONS, submissions);
    return submissions[idx];
  },

  // ANNOUNCEMENTS
  getAnnouncements: async (courseId?: string) => {
    await delay();
    const announcements = getCollection(KEYS.ANNOUNCEMENTS, SEED_ANNOUNCEMENTS);
    const users = getCollection(KEYS.USERS, SEED_USERS);
    const courses = getCollection(KEYS.COURSES, SEED_COURSES);

    let filtered = announcements;
    if (courseId !== undefined) {
      filtered = announcements.filter(a => a.course_id === courseId);
    }

    return filtered.map(a => {
      const u = users.find(usr => usr.id === a.created_by);
      const c = a.course_id ? courses.find(course => course.id === a.course_id) : undefined;
      return {
        ...a,
        author_name: u?.full_name || 'System Admin',
        author_avatar: u?.avatar_url || '',
        course_code: c?.code,
      };
    }).sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());
  },

  createAnnouncement: async (announcement: Announcement) => {
    await delay();
    const announcements = getCollection(KEYS.ANNOUNCEMENTS, SEED_ANNOUNCEMENTS);
    announcements.push(announcement);
    saveCollection(KEYS.ANNOUNCEMENTS, announcements);
    return announcement;
  },

  deleteAnnouncement: async (id: string) => {
    await delay();
    let announcements = getCollection(KEYS.ANNOUNCEMENTS, SEED_ANNOUNCEMENTS);
    announcements = announcements.filter(a => a.id !== id);
    saveCollection(KEYS.ANNOUNCEMENTS, announcements);
    return true;
  },

  // MESSAGES
  getMessagesForUser: async (userId: string) => {
    await delay();
    const messages = getCollection(KEYS.MESSAGES, SEED_MESSAGES);
    const users = getCollection(KEYS.USERS, SEED_USERS);

    return messages
      .filter(m => m.sender_id === userId || m.recipient_id === userId)
      .map(m => {
        const s = users.find(usr => usr.id === m.sender_id);
        const r = users.find(usr => usr.id === m.recipient_id);
        return {
          ...m,
          sender_name: s?.full_name || 'Sender',
          sender_avatar: s?.avatar_url || '',
          recipient_name: r?.full_name || 'Recipient',
        };
      })
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  sendMessage: async (message: Message) => {
    await delay();
    const messages = getCollection(KEYS.MESSAGES, SEED_MESSAGES);
    messages.push(message);
    saveCollection(KEYS.MESSAGES, messages);
    return message;
  },

  markMessageAsRead: async (messageId: string) => {
    await delay();
    const messages = getCollection(KEYS.MESSAGES, SEED_MESSAGES);
    const idx = messages.findIndex(m => m.id === messageId);
    if (idx !== -1) {
      messages[idx].is_read = true;
      messages[idx].read_at = new Date().toISOString();
      saveCollection(KEYS.MESSAGES, messages);
      return true;
    }
    return false;
  },

  // DISCUSSION FORUMS
  getForums: async (courseId: string) => {
    await delay();
    const forums = getCollection(KEYS.DISCUSSION_FORUMS, SEED_DISCUSSION_FORUMS);
    return forums.filter(f => f.course_id === courseId);
  },

  getForumPosts: async (forumId: string) => {
    await delay();
    const posts = getCollection(KEYS.FORUM_POSTS, SEED_FORUM_POSTS);
    const users = getCollection(KEYS.USERS, SEED_USERS);
    const replies = getCollection(KEYS.FORUM_REPLIES, SEED_FORUM_REPLIES);

    return posts
      .filter(p => p.forum_id === forumId)
      .map(p => {
        const u = users.find(usr => usr.id === p.user_id);
        const repCount = replies.filter(r => r.post_id === p.id).length;
        return {
          ...p,
          author_name: u?.full_name || 'Anonymous User',
          author_role: u?.role || 'student',
          author_avatar: u?.avatar_url || '',
          reply_count: repCount,
        };
      })
      .sort((a, b) => {
        if (a.is_pinned && !b.is_pinned) return -1;
        if (!a.is_pinned && b.is_pinned) return 1;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
  },

  createForumPost: async (post: ForumPost) => {
    await delay();
    const posts = getCollection(KEYS.FORUM_POSTS, SEED_FORUM_POSTS);
    posts.push(post);
    saveCollection(KEYS.FORUM_POSTS, posts);
    return post;
  },

  getForumReplies: async (postId: string) => {
    await delay();
    const replies = getCollection(KEYS.FORUM_REPLIES, SEED_FORUM_REPLIES);
    const users = getCollection(KEYS.USERS, SEED_USERS);

    return replies
      .filter(r => r.post_id === postId)
      .map(r => {
        const u = users.find(usr => usr.id === r.user_id);
        return {
          ...r,
          author_name: u?.full_name || 'Anonymous User',
          author_role: u?.role || 'student',
          author_avatar: u?.avatar_url || '',
        };
      })
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  },

  createForumReply: async (reply: ForumReply) => {
    await delay();
    const replies = getCollection(KEYS.FORUM_REPLIES, SEED_FORUM_REPLIES);
    replies.push(reply);
    saveCollection(KEYS.FORUM_REPLIES, replies);
    return reply;
  },

  // ATTENDANCE
  getAttendance: async (courseId: string, date: string) => {
    await delay();
    const attendance = getCollection(KEYS.ATTENDANCE, SEED_ATTENDANCE);
    const users = getCollection(KEYS.USERS, SEED_USERS);
    const students = getCollection(KEYS.STUDENTS, SEED_STUDENTS);

    return attendance
      .filter(a => a.course_id === courseId && a.date === date)
      .map(a => {
        const u = users.find(usr => usr.id === a.student_id);
        const s = students.find(st => st.id === a.student_id);
        return {
          ...a,
          student_name: u?.full_name || 'Student Name',
          student_id_code: s?.student_id || 'STU-XXXXX',
        };
      });
  },

  markAttendance: async (records: Attendance[]) => {
    await delay();
    const attendance = getCollection(KEYS.ATTENDANCE, SEED_ATTENDANCE);
    
    records.forEach(newRec => {
      const idx = attendance.findIndex(a => a.course_id === newRec.course_id && a.student_id === newRec.student_id && a.date === newRec.date);
      if (idx !== -1) {
        attendance[idx] = newRec;
      } else {
        attendance.push(newRec);
      }
    });

    saveCollection(KEYS.ATTENDANCE, attendance);
    return true;
  },

  // AUDIT LOGGING
  getAuditLogs: async () => {
    await delay();
    const logs = getCollection(KEYS.AUDIT_LOGS, SEED_AUDIT_LOGS);
    const users = getCollection(KEYS.USERS, SEED_USERS);

    return logs.map(l => {
      const u = users.find(usr => usr.id === l.admin_id);
      return {
        ...l,
        admin_name: u?.full_name || 'Admin Officer',
      };
    }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  writeAuditLog: async (log: Omit<AuditLog, 'id' | 'created_at'>) => {
    const logs = getCollection(KEYS.AUDIT_LOGS, SEED_AUDIT_LOGS);
    const newLog: AuditLog = {
      ...log,
      id: `log-${Math.floor(Math.random() * 1000000)}`,
      created_at: new Date().toISOString(),
    };
    logs.push(newLog);
    saveCollection(KEYS.AUDIT_LOGS, logs);
    return newLog;
  },

  // ANALYTICS & SYSTEM HEALTH
  getAnalyticsDashboard: async () => {
    await delay();
    const users = getCollection(KEYS.USERS, SEED_USERS);
    const courses = getCollection(KEYS.COURSES, SEED_COURSES);
    const enrollments = getCollection(KEYS.ENROLLMENTS, SEED_ENROLLMENTS);

    const totalStudents = users.filter(u => u.role === 'student').length;
    const totalTeachers = users.filter(u => u.role === 'teacher').length;
    const activeCourses = courses.filter(c => c.status === 'active').length;
    const totalEnrollments = enrollments.filter(e => e.status === 'active').length;

    return {
      totalStudents,
      totalTeachers,
      activeCourses,
      totalEnrollments,
      systemHealth: '99.8%',
      dbLatency: '42ms',
      uptime: '30d 12h',
      userActivity: [
        { name: 'Mon', active: 120 },
        { name: 'Tue', active: 145 },
        { name: 'Wed', active: 202 },
        { name: 'Thu', active: 189 },
        { name: 'Fri', active: 167 },
        { name: 'Sat', active: 62 },
        { name: 'Sun', active: 75 },
      ],
      completionRates: [
        { code: 'CS101', rate: 94 },
        { code: 'DS201', rate: 88 },
        { code: 'DESIGN101', rate: 97 },
      ],
    };
  }
};
