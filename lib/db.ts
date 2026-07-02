// Unified database switching layer
import { hasSupabaseConfig, supabase } from './supabase';
import { MockDB } from './mock-db';
import { 
  User, Student, Teacher, Admin, Course, Enrollment, Module, Lesson, 
  Assignment, Submission, Announcement, Message, AuditLog, Attendance,
  ForumPost, ForumReply
} from '@/types';

// Seed local storage mock DB on initial load in browser
if (typeof window !== 'undefined') {
  MockDB.init();
}

export const db = {
  // USERS
  getUsers: async (): Promise<User[]> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase.from('users').select('*');
      if (error) throw error;
      return data as User[];
    }
    return MockDB.getUsers();
  },

  getUserById: async (id: string): Promise<User | null> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase.from('users').select('*').eq('id', id).single();
      if (error) return null;
      return data as User;
    }
    return MockDB.getUserById(id);
  },

  getStudentByIdCode: async (studentIdCode: string): Promise<any | null> => {
    if (hasSupabaseConfig() && supabase) {
      const { data: student, error: sErr } = await supabase
        .from('students')
        .select('*')
        .eq('student_id', studentIdCode)
        .single();
      if (sErr || !student) return null;

      const { data: user, error: uErr } = await supabase
        .from('users')
        .select('*')
        .eq('id', student.id)
        .single();
      if (uErr || !user) return null;

      return { ...user, student };
    }
    return MockDB.getStudentByIdCode(studentIdCode);
  },

  createUser: async (user: User, details: any): Promise<User> => {
    if (hasSupabaseConfig() && supabase) {
      const { error: uErr } = await supabase.from('users').insert(user);
      if (uErr) throw uErr;

      if (user.role === 'student') {
        const student = {
          id: user.id,
          student_id: details.student_id || `STU-${Math.floor(10000 + Math.random() * 90000)}-${Math.floor(100000 + Math.random() * 900000)}`,
          enrollment_date: new Date().toISOString(),
          gpa: 0,
          total_credits: 0,
          bio: details.bio || '',
        };
        const { error: sErr } = await supabase.from('students').insert(student);
        if (sErr) throw sErr;
      } else if (user.role === 'teacher') {
        const teacher = {
          id: user.id,
          employee_id: details.employee_id || `EMP-TCH-${Math.floor(100 + Math.random() * 900)}`,
          department: details.department || 'General Education',
          qualification: details.qualification || '',
          rating: 5.0,
          total_students: 0,
          specializations: details.specializations || [],
        };
        const { error: tErr } = await supabase.from('teachers').insert(teacher);
        if (tErr) throw tErr;
      } else if (user.role === 'admin') {
        const admin = {
          id: user.id,
          employee_id: details.employee_id || `EMP-ADM-${Math.floor(100 + Math.random() * 900)}`,
          department: details.department || 'Administration',
          permissions: { all: true },
        };
        const { error: aErr } = await supabase.from('admins').insert(admin);
        if (aErr) throw aErr;
      }
      return user;
    }
    return MockDB.createUser(user, details);
  },

  updateUser: async (id: string, updates: Partial<User>): Promise<User> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('users')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as User;
    }
    return MockDB.updateUser(id, updates);
  },

  deleteUser: async (id: string): Promise<boolean> => {
    if (hasSupabaseConfig() && supabase) {
      const { error } = await supabase.from('users').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
    return MockDB.deleteUser(id);
  },

  // STUDENTS PROFILE
  getStudentProfile: async (id: string): Promise<Student | null> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase.from('students').select('*').eq('id', id).single();
      if (error) return null;
      return data as Student;
    }
    return MockDB.getStudentProfile(id);
  },

  updateStudentProfile: async (id: string, updates: Partial<Student>): Promise<Student> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('students')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as Student;
    }
    return MockDB.updateStudentProfile(id, updates);
  },

  // TEACHERS
  getTeachers: async (): Promise<any[]> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('teachers')
        .select('*, users(full_name, email)');
      if (error) throw error;
      return data.map((t: any) => ({
        ...t,
        full_name: t.users?.full_name || 'Teacher User',
        email: t.users?.email || '',
      }));
    }
    return MockDB.getTeachers();
  },

  // COURSES
  getCourses: async (filters?: { status?: string; teacherId?: string; studentId?: string }): Promise<Course[]> => {
    if (hasSupabaseConfig() && supabase) {
      let query = supabase.from('courses').select('*, teachers(users(full_name))');
      
      if (filters?.status) {
        query = query.eq('status', filters.status);
      }
      if (filters?.teacherId) {
        query = query.eq('teacher_id', filters.teacherId);
      }
      if (filters?.studentId) {
        // Enrolled courses only
        const { data: enrolls } = await supabase
          .from('enrollments')
          .select('course_id')
          .eq('student_id', filters.studentId)
          .eq('status', 'active');
        const courseIds = enrolls?.map(e => e.course_id) || [];
        query = query.in('id', courseIds);
      }

      const { data, error } = await query;
      if (error) throw error;

      return data.map((c: any) => ({
        ...c,
        teacher_name: c.teachers?.users?.full_name || 'Prof. Faculty Member',
      })) as Course[];
    }
    return MockDB.getCourses(filters);
  },

  getCourseById: async (id: string, userId?: string): Promise<Course | null> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('courses')
        .select('*, teachers(users(full_name))')
        .eq('id', id)
        .single();
      if (error || !data) return null;

      let enrolledStatus = undefined;
      if (userId) {
        const { data: enr } = await supabase
          .from('enrollments')
          .select('status')
          .eq('course_id', id)
          .eq('student_id', userId)
          .single();
        enrolledStatus = enr?.status;
      }

      return {
        ...data,
        teacher_name: data.teachers?.users?.full_name || 'Prof. Faculty Member',
        enrolled_status: enrolledStatus,
      } as Course;
    }
    return MockDB.getCourseById(id, userId);
  },

  createCourse: async (course: Course): Promise<Course> => {
    if (hasSupabaseConfig() && supabase) {
      const { error } = await supabase.from('courses').insert(course);
      if (error) throw error;
      return course;
    }
    return MockDB.createCourse(course);
  },

  updateCourse: async (id: string, updates: Partial<Course>): Promise<Course> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('courses')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as Course;
    }
    return MockDB.updateCourse(id, updates);
  },

  deleteCourse: async (id: string): Promise<boolean> => {
    if (hasSupabaseConfig() && supabase) {
      const { error } = await supabase.from('courses').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
    return MockDB.deleteCourse(id);
  },

  // ENROLLMENTS
  getEnrollments: async (courseId: string): Promise<Enrollment[]> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('enrollments')
        .select('*, students(student_id, users(full_name))')
        .eq('course_id', courseId);
      if (error) throw error;

      return data.map((e: any) => ({
        ...e,
        student_name: e.students?.users?.full_name || 'Student User',
        student_id_code: e.students?.student_id || 'STU-XXXXX',
      })) as Enrollment[];
    }
    return MockDB.getEnrollments(courseId);
  },

  enrollStudent: async (studentId: string, courseId: string): Promise<Enrollment> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('enrollments')
        .upsert({ student_id: studentId, course_id: courseId, status: 'active' }, { onConflict: 'student_id,course_id' })
        .select()
        .single();
      if (error) throw error;
      return data as Enrollment;
    }
    return MockDB.enrollStudent(studentId, courseId);
  },

  dropStudent: async (studentId: string, courseId: string): Promise<boolean> => {
    if (hasSupabaseConfig() && supabase) {
      const { error } = await supabase
        .from('enrollments')
        .update({ status: 'dropped' })
        .eq('student_id', studentId)
        .eq('course_id', courseId);
      if (error) throw error;
      return true;
    }
    return MockDB.dropStudent(studentId, courseId);
  },

  // MODULES & LESSONS
  getModules: async (courseId: string): Promise<Module[]> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('modules')
        .select('*')
        .eq('course_id', courseId)
        .order('order_number', { ascending: true });
      if (error) throw error;
      return data as Module[];
    }
    return MockDB.getModules(courseId);
  },

  createModule: async (module: Module): Promise<Module> => {
    if (hasSupabaseConfig() && supabase) {
      const { error } = await supabase.from('modules').insert(module);
      if (error) throw error;
      return module;
    }
    return MockDB.createModule(module);
  },

  updateModule: async (id: string, updates: Partial<Module>): Promise<Module> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('modules')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as Module;
    }
    return MockDB.updateModule(id, updates);
  },

  deleteModule: async (id: string): Promise<boolean> => {
    if (hasSupabaseConfig() && supabase) {
      const { error } = await supabase.from('modules').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
    return MockDB.deleteModule(id);
  },

  getLessons: async (moduleId: string): Promise<Lesson[]> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('lessons')
        .select('*')
        .eq('module_id', moduleId)
        .order('order_number', { ascending: true });
      if (error) throw error;
      return data as Lesson[];
    }
    return MockDB.getLessons(moduleId);
  },

  createLesson: async (lesson: Lesson): Promise<Lesson> => {
    if (hasSupabaseConfig() && supabase) {
      const { error } = await supabase.from('lessons').insert(lesson);
      if (error) throw error;
      return lesson;
    }
    return MockDB.createLesson(lesson);
  },

  updateLesson: async (id: string, updates: Partial<Lesson>): Promise<Lesson> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('lessons')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as Lesson;
    }
    return MockDB.updateLesson(id, updates);
  },

  deleteLesson: async (id: string): Promise<boolean> => {
    if (hasSupabaseConfig() && supabase) {
      const { error } = await supabase.from('lessons').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
    return MockDB.deleteLesson(id);
  },

  // ASSIGNMENTS & SUBMISSIONS
  getAssignments: async (courseId?: string): Promise<Assignment[]> => {
    if (hasSupabaseConfig() && supabase) {
      let query = supabase.from('assignments').select('*, courses(code, title)');
      if (courseId) {
        query = query.eq('course_id', courseId);
      }
      const { data, error } = await query;
      if (error) throw error;

      return data.map((a: any) => ({
        ...a,
        course_code: a.courses?.code || '',
        course_title: a.courses?.title || '',
      })) as Assignment[];
    }
    return MockDB.getAssignments(courseId);
  },

  createAssignment: async (assignment: Assignment): Promise<Assignment> => {
    if (hasSupabaseConfig() && supabase) {
      const { error } = await supabase.from('assignments').insert(assignment);
      if (error) throw error;
      return assignment;
    }
    return MockDB.createAssignment(assignment);
  },

  updateAssignment: async (id: string, updates: Partial<Assignment>): Promise<Assignment> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('assignments')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data as Assignment;
    }
    return MockDB.updateAssignment(id, updates);
  },

  deleteAssignment: async (id: string): Promise<boolean> => {
    if (hasSupabaseConfig() && supabase) {
      const { error } = await supabase.from('assignments').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
    return MockDB.deleteAssignment(id);
  },

  getSubmissionsByAssignment: async (assignmentId: string): Promise<Submission[]> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('submissions')
        .select('*, students(student_id, users(full_name))')
        .eq('assignment_id', assignmentId);
      if (error) throw error;

      return data.map((s: any) => ({
        ...s,
        student_name: s.students?.users?.full_name || 'Student Name',
        student_id_code: s.students?.student_id || 'STU-XXXXX',
      })) as Submission[];
    }
    return MockDB.getSubmissionsByAssignment(assignmentId);
  },

  getStudentSubmissions: async (studentId: string): Promise<Submission[]> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('submissions')
        .select('*, assignments(*, courses(*))')
        .eq('student_id', studentId);
      if (error) throw error;

      return data.map((s: any) => ({
        ...s,
        assignment_title: s.assignments?.title || 'Unknown Assignment',
        assignment_total_points: s.assignments?.total_points || 100,
        course_code: s.assignments?.courses?.code || '',
        course_title: s.assignments?.courses?.title || '',
      })) as Submission[];
    }
    return MockDB.getStudentSubmissions(studentId);
  },

  submitAssignment: async (submission: Submission): Promise<Submission> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('submissions')
        .upsert(submission, { onConflict: 'assignment_id,student_id' })
        .select()
        .single();
      if (error) throw error;
      return data as Submission;
    }
    return MockDB.submitAssignment(submission);
  },

  gradeSubmission: async (submissionId: string, points: number, feedback: string, teacherId: string): Promise<Submission> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('submissions')
        .update({
          points_earned: points,
          feedback: feedback,
          status: 'graded',
          graded_by: teacherId,
          graded_date: new Date().toISOString(),
        })
        .eq('id', submissionId)
        .select()
        .single();
      if (error) throw error;
      return data as Submission;
    }
    return MockDB.gradeSubmission(submissionId, points, feedback, teacherId);
  },

  // ANNOUNCEMENTS
  getAnnouncements: async (courseId?: string): Promise<Announcement[]> => {
    if (hasSupabaseConfig() && supabase) {
      let query = supabase.from('announcements').select('*, users(full_name, avatar_url), courses(code)');
      if (courseId !== undefined) {
        query = query.eq('course_id', courseId);
      }
      const { data, error } = await query.order('published_at', { ascending: false });
      if (error) throw error;

      return data.map((a: any) => ({
        ...a,
        author_name: a.users?.full_name || 'System Admin',
        author_avatar: a.users?.avatar_url || '',
        course_code: a.courses?.code,
      })) as Announcement[];
    }
    return MockDB.getAnnouncements(courseId);
  },

  createAnnouncement: async (announcement: Announcement): Promise<Announcement> => {
    if (hasSupabaseConfig() && supabase) {
      const { error } = await supabase.from('announcements').insert(announcement);
      if (error) throw error;
      return announcement;
    }
    return MockDB.createAnnouncement(announcement);
  },

  deleteAnnouncement: async (id: string): Promise<boolean> => {
    if (hasSupabaseConfig() && supabase) {
      const { error } = await supabase.from('announcements').delete().eq('id', id);
      if (error) throw error;
      return true;
    }
    return MockDB.deleteAnnouncement(id);
  },

  // MESSAGES
  getMessagesForUser: async (userId: string): Promise<Message[]> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('messages')
        .select('*, sender:users!messages_sender_id_fkey(full_name, avatar_url), recipient:users!messages_recipient_id_fkey(full_name)')
        .or(`sender_id.eq.${userId},recipient_id.eq.${userId}`)
        .order('created_at', { ascending: false });
      if (error) throw error;

      return data.map((m: any) => ({
        ...m,
        sender_name: m.sender?.full_name || 'Sender',
        sender_avatar: m.sender?.avatar_url || '',
        recipient_name: m.recipient?.full_name || 'Recipient',
      })) as Message[];
    }
    return MockDB.getMessagesForUser(userId);
  },

  sendMessage: async (message: Message): Promise<Message> => {
    if (hasSupabaseConfig() && supabase) {
      const { error } = await supabase.from('messages').insert(message);
      if (error) throw error;
      return message;
    }
    return MockDB.sendMessage(message);
  },

  markMessageAsRead: async (messageId: string): Promise<boolean> => {
    if (hasSupabaseConfig() && supabase) {
      const { error } = await supabase
        .from('messages')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq('id', messageId);
      if (error) throw error;
      return true;
    }
    return MockDB.markMessageAsRead(messageId);
  },

  // DISCUSSION FORUMS
  getForums: async (courseId: string): Promise<any[]> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase.from('discussion_forums').select('*').eq('course_id', courseId);
      if (error) throw error;
      return data;
    }
    return MockDB.getForums(courseId);
  },

  getForumPosts: async (forumId: string): Promise<ForumPost[]> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('forum_posts')
        .select('*, users(full_name, role, avatar_url)')
        .eq('forum_id', forumId);
      if (error) throw error;

      return data.map((p: any) => ({
        ...p,
        author_name: p.users?.full_name || 'Anonymous User',
        author_role: p.users?.role || 'student',
        author_avatar: p.users?.avatar_url || '',
      })) as ForumPost[];
    }
    return MockDB.getForumPosts(forumId);
  },

  createForumPost: async (post: ForumPost): Promise<ForumPost> => {
    if (hasSupabaseConfig() && supabase) {
      const { error } = await supabase.from('forum_posts').insert(post);
      if (error) throw error;
      return post;
    }
    return MockDB.createForumPost(post);
  },

  getForumReplies: async (postId: string): Promise<ForumReply[]> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('forum_replies')
        .select('*, users(full_name, role, avatar_url)')
        .eq('post_id', postId)
        .order('created_at', { ascending: true });
      if (error) throw error;

      return data.map((r: any) => ({
        ...r,
        author_name: r.users?.full_name || 'Anonymous User',
        author_role: r.users?.role || 'student',
        author_avatar: r.users?.avatar_url || '',
      })) as ForumReply[];
    }
    return MockDB.getForumReplies(postId);
  },

  createForumReply: async (reply: ForumReply): Promise<ForumReply> => {
    if (hasSupabaseConfig() && supabase) {
      const { error } = await supabase.from('forum_replies').insert(reply);
      if (error) throw error;
      return reply;
    }
    return MockDB.createForumReply(reply);
  },

  // ATTENDANCE
  getAttendance: async (courseId: string, date: string): Promise<Attendance[]> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('attendance')
        .select('*, students(student_id, users(full_name))')
        .eq('course_id', courseId)
        .eq('date', date);
      if (error) throw error;

      return data.map((a: any) => ({
        ...a,
        student_name: a.students?.users?.full_name || 'Student Name',
        student_id_code: a.students?.student_id || 'STU-XXXXX',
      })) as Attendance[];
    }
    return MockDB.getAttendance(courseId, date);
  },

  markAttendance: async (records: Attendance[]): Promise<boolean> => {
    if (hasSupabaseConfig() && supabase) {
      const { error } = await supabase.from('attendance').upsert(records, { onConflict: 'course_id,student_id,date' });
      if (error) throw error;
      return true;
    }
    return MockDB.markAttendance(records);
  },

  // AUDIT LOGS
  getAuditLogs: async (): Promise<AuditLog[]> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase
        .from('audit_logs')
        .select('*, admins(users(full_name))')
        .order('created_at', { ascending: false });
      if (error) throw error;

      return data.map((l: any) => ({
        ...l,
        admin_name: l.admins?.users?.full_name || 'Admin Officer',
      })) as AuditLog[];
    }
    return MockDB.getAuditLogs();
  },

  writeAuditLog: async (log: Omit<AuditLog, 'id' | 'created_at'>): Promise<AuditLog> => {
    if (hasSupabaseConfig() && supabase) {
      const { data, error } = await supabase.from('audit_logs').insert(log).select().single();
      if (error) throw error;
      return data as AuditLog;
    }
    return MockDB.writeAuditLog(log);
  },

  // ANALYTICS
  getAnalyticsDashboard: async (): Promise<any> => {
    if (hasSupabaseConfig() && supabase) {
      // Gather stats via supabase RPC or queries
      const { count: totalStudents } = await supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'student');
      const { count: totalTeachers } = await supabase.from('users').select('*', { count: 'exact', head: true }).eq('role', 'teacher');
      const { count: activeCourses } = await supabase.from('courses').select('*', { count: 'exact', head: true }).eq('status', 'active');
      const { count: totalEnrollments } = await supabase.from('enrollments').select('*', { count: 'exact', head: true }).eq('status', 'active');

      return {
        totalStudents: totalStudents || 0,
        totalTeachers: totalTeachers || 0,
        activeCourses: activeCourses || 0,
        totalEnrollments: totalEnrollments || 0,
        systemHealth: '100%',
        dbLatency: '12ms',
        uptime: '99.9%',
        userActivity: [
          { name: 'Mon', active: 15 },
          { name: 'Tue', active: 22 },
          { name: 'Wed', active: 43 },
          { name: 'Thu', active: 31 },
          { name: 'Fri', active: 28 },
          { name: 'Sat', active: 5 },
          { name: 'Sun', active: 9 },
        ],
        completionRates: [
          { code: 'CS101', rate: 95 },
        ],
      };
    }
    return MockDB.getAnalyticsDashboard();
  }
};
export default db;
