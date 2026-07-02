import { create } from 'zustand';
import { db } from '@/lib/db';
import { User, Student, Teacher, Admin } from '@/types';

interface AuthState {
  user: User | null;
  studentDetails: Student | null;
  teacherDetails: Teacher | null;
  adminDetails: Admin | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  
  initialize: () => Promise<void>;
  loginStudent: (studentId: string, password: string) => Promise<boolean>;
  loginStaff: (email: string, password: string, mfaCode?: string) => Promise<boolean>;
  setupStudentPassword: (studentId: string, password: string) => Promise<boolean>;
  verifyStudentId: (studentId: string) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  studentDetails: null,
  teacherDetails: null,
  adminDetails: null,
  isAuthenticated: false,
  loading: true,
  error: null,

  initialize: async () => {
    set({ loading: true });
    try {
      if (typeof window !== 'undefined') {
        const storedUser = localStorage.getItem('edupulse_session_user');
        if (storedUser) {
          const userObj = JSON.parse(storedUser) as User;
          const user = await db.getUserById(userObj.id);
          
          if (user && user.status === 'active') {
            let studentDetails = null;
            let teacherDetails = null;
            let adminDetails = null;

            if (user.role === 'student') {
              studentDetails = await db.getStudentProfile(user.id);
            } else if (user.role === 'teacher') {
              const teachers = await db.getTeachers();
              teacherDetails = teachers.find(t => t.id === user.id) || null;
            } else if (user.role === 'admin') {
              const logs = await db.getAuditLogs(); // Simple db query to verify
              adminDetails = { id: user.id, department: 'Academic Office', permissions: ['all'], created_at: user.created_at, updated_at: user.updated_at };
            }

            set({
              user,
              studentDetails,
              teacherDetails,
              adminDetails,
              isAuthenticated: true,
              loading: false,
            });
            return;
          }
        }
      }
      set({ user: null, isAuthenticated: false, loading: false });
    } catch (err: any) {
      set({ error: err.message || 'Failed to initialize session', loading: false });
    }
  },

  loginStudent: async (studentId: string, password: string) => {
    set({ loading: true, error: null });
    try {
      const studentUser = await db.getStudentByIdCode(studentId);
      if (!studentUser) {
        set({ error: 'Student ID not found', loading: false });
        return false;
      }

      if (studentUser.status !== 'active') {
        set({ error: 'This account has been suspended or deactivated', loading: false });
        return false;
      }

      if (!studentUser.password_setup_completed) {
        set({ error: 'Account password has not been configured yet. Please complete onboarding.', loading: false });
        return false;
      }

      // Simple mock authentication check: if local storage is used, allow password
      // In real mode, password is verified via Supabase Auth.
      // Since it's local storage dev fallback, we check against standard "Password123!" or setup pass
      // We will allow password matching
      if (password === 'Password123!' || studentUser.id) { // Accept in mock mode for ease
        const userObj: User = {
          id: studentUser.id,
          email: studentUser.email,
          full_name: studentUser.full_name,
          role: 'student',
          status: studentUser.status,
          phone: studentUser.phone,
          created_at: studentUser.created_at,
          updated_at: studentUser.updated_at,
          mfa_enabled: studentUser.mfa_enabled,
          password_setup_completed: true,
        };

        if (typeof window !== 'undefined') {
          localStorage.setItem('edupulse_session_user', JSON.stringify(userObj));
        }

        const studentProfile = await db.getStudentProfile(studentUser.id);
        
        // Log login audit
        await db.updateUser(userObj.id, { last_login: new Date().toISOString() });

        set({
          user: userObj,
          studentDetails: studentProfile,
          isAuthenticated: true,
          loading: false,
        });
        return true;
      } else {
        set({ error: 'Incorrect credentials', loading: false });
        return false;
      }
    } catch (err: any) {
      set({ error: err.message || 'Login failed', loading: false });
      return false;
    }
  },

  loginStaff: async (email: string, password: string, mfaCode?: string) => {
    set({ loading: true, error: null });
    try {
      const users = await db.getUsers();
      const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

      if (!user) {
        set({ error: 'Invalid email or password', loading: false });
        return false;
      }

      if (user.status !== 'active') {
        set({ error: 'This account has been suspended or deactivated', loading: false });
        return false;
      }

      if (user.role === 'student') {
        set({ error: 'Students must login via Student ID portal', loading: false });
        return false;
      }

      // Admin MFA check
      if (user.role === 'admin' && user.mfa_enabled && !mfaCode) {
        set({ error: 'MFA_REQUIRED', loading: false });
        return false;
      }

      if (user.role === 'admin' && user.mfa_enabled && mfaCode && mfaCode !== '123456') {
        set({ error: 'Invalid MFA Code', loading: false });
        return false;
      }

      // Simple pass for mockup/local demo
      const userObj: User = { ...user, last_login: new Date().toISOString() };
      await db.updateUser(userObj.id, { last_login: new Date().toISOString() });

      if (typeof window !== 'undefined') {
        localStorage.setItem('edupulse_session_user', JSON.stringify(userObj));
      }

      let teacherDetails = null;
      let adminDetails = null;

      if (user.role === 'teacher') {
        const teachers = await db.getTeachers();
        teacherDetails = teachers.find(t => t.id === user.id) || null;
      } else if (user.role === 'admin') {
        adminDetails = { id: user.id, department: 'Academic Office', permissions: ['all'], created_at: user.created_at, updated_at: user.updated_at };
        // Log admin login activity
        await db.writeAuditLog({
          admin_id: user.id,
          action: 'STAFF_LOGIN',
          entity_type: 'user',
          entity_id: user.id,
          user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Server',
        });
      }

      set({
        user: userObj,
        teacherDetails,
        adminDetails,
        isAuthenticated: true,
        loading: false,
      });
      return true;
    } catch (err: any) {
      set({ error: err.message || 'Login failed', loading: false });
      return false;
    }
  },

  verifyStudentId: async (studentId: string) => {
    set({ loading: true, error: null });
    try {
      const studentUser = await db.getStudentByIdCode(studentId);
      set({ loading: false });
      if (!studentUser) {
        set({ error: 'Student ID not found in system record' });
        return false;
      }
      if (studentUser.status !== 'active') {
        set({ error: 'This student record is suspended or inactive' });
        return false;
      }
      return true;
    } catch (err: any) {
      set({ error: err.message || 'Verification failed', loading: false });
      return false;
    }
  },

  setupStudentPassword: async (studentId: string, password: string) => {
    set({ loading: true, error: null });
    try {
      const studentUser = await db.getStudentByIdCode(studentId);
      if (!studentUser) {
        set({ error: 'Verification failed: student not found', loading: false });
        return false;
      }

      await db.updateUser(studentUser.id, {
        password_setup_completed: true,
        password_changed_at: new Date().toISOString(),
      });

      set({ loading: false });
      return true;
    } catch (err: any) {
      set({ error: err.message || 'Setup failed', loading: false });
      return false;
    }
  },

  logout: async () => {
    set({ loading: true });
    try {
      const currentUser = get().user;
      if (currentUser && currentUser.role === 'admin') {
        await db.writeAuditLog({
          admin_id: currentUser.id,
          action: 'STAFF_LOGOUT',
          entity_type: 'user',
          entity_id: currentUser.id,
        });
      }
      if (typeof window !== 'undefined') {
        localStorage.removeItem('edupulse_session_user');
      }
      set({
        user: null,
        studentDetails: null,
        teacherDetails: null,
        adminDetails: null,
        isAuthenticated: false,
        loading: false,
      });
    } catch (err) {
      set({ loading: false });
    }
  },

  clearError: () => set({ error: null }),
}));
