import { z } from 'zod';

// Student ID format validation: STU-XXXXX-XXXXXX
// e.g. STU-12345-678901
export const studentIdSchema = z
  .string()
  .regex(/^STU-\d{5}-\d{6}$/, 'Invalid Student ID format. Must be STU-XXXXX-XXXXXX');

// Password requirement validation: min 8 characters, uppercase, number, special char
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/, 'Password must contain at least one special character');

// User Login Schemas
export const studentLoginSchema = z.object({
  studentId: studentIdSchema,
  password: z.string().min(1, 'Password is required'),
});

export const staffLoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
  mfaCode: z.string().optional(),
});

// Student Password Setup Schema
export const passwordSetupSchema = z.object({
  studentId: studentIdSchema,
  password: passwordSchema,
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword']
});

// Course Creation Schema
export const createCourseSchema = z.object({
  code: z.string().min(3, 'Course code must be at least 3 characters').max(20, 'Course code too long'),
  title: z.string().min(3, 'Title must be at least 3 characters').max(255, 'Title too long'),
  description: z.string().optional(),
  teacherId: z.string().uuid('Please select a valid teacher'),
  credits: z.coerce.number().int().min(1, 'Credits must be at least 1').max(10, 'Credits cannot exceed 10'),
  maxStudents: z.coerce.number().int().min(1, 'Maximum students must be at least 1'),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().min(1, 'End date is required'),
  status: z.enum(['draft', 'active', 'archived']).default('draft'),
  syllabusUrl: z.string().optional(),
}).refine(data => new Date(data.endDate) >= new Date(data.startDate), {
  message: "End date must be greater than or equal to start date",
  path: ['endDate'],
});

// Module Creation Schema
export const createModuleSchema = z.object({
  title: z.string().min(2, 'Module title is too short').max(255),
  description: z.string().optional(),
  orderNumber: z.coerce.number().int().min(1),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  releasedDate: z.string().optional(),
});

// Lesson Creation Schema
export const createLessonSchema = z.object({
  title: z.string().min(2, 'Lesson title is too short').max(255),
  content: z.string().optional(),
  contentType: z.enum(['video', 'document', 'interactive', 'assignment']).default('document'),
  contentUrl: z.string().optional(),
  orderNumber: z.coerce.number().int().min(1),
  durationMinutes: z.coerce.number().int().min(1),
  status: z.enum(['draft', 'published']).default('draft'),
});

// Assignment Creation Schema
export const createAssignmentSchema = z.object({
  title: z.string().min(3, 'Assignment title is too short').max(255),
  description: z.string().optional(),
  dueDate: z.string().min(1, 'Due date is required'),
  totalPoints: z.coerce.number().int().min(1, 'Total points must be at least 1'),
  passPercentage: z.coerce.number().int().min(1).max(100),
  allowLateSubmission: z.boolean().default(false),
  lateSubmissionPenalty: z.coerce.number().int().min(0).default(0),
});

// Submission Verification Schema
export const submissionSchema = z.object({
  fileUrl: z.string().url('Invalid submission file URL').or(z.string().min(1, 'File is required')),
});

// Grading Schema
export const gradingSchema = z.object({
  pointsEarned: z.coerce.number().int().min(0),
  feedback: z.string().min(1, 'Feedback is required to grade submissions'),
});

// Announcement Schema
export const createAnnouncementSchema = z.object({
  courseId: z.string().uuid('Invalid course ID').optional().nullable(),
  title: z.string().min(3, 'Title is too short').max(255),
  content: z.string().min(5, 'Content is too short'),
  priority: z.enum(['low', 'normal', 'high', 'urgent']).default('normal'),
  scheduledAt: z.string().optional(),
  expiresAt: z.string().optional(),
});

// User Creation (Admin only) Schema
export const createUserSchema = z.object({
  email: z.string().email('Invalid email address'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  role: z.enum(['admin', 'teacher', 'student']),
  phone: z.string().optional(),
  
  // Role specific fields
  studentId: z.string().optional(), // If student, can supply or auto-gen
  employeeId: z.string().optional(), // If teacher/admin
  department: z.string().optional(), // If teacher/admin
  qualification: z.string().optional(), // If teacher
  officeLocation: z.string().optional(), // If teacher
});
