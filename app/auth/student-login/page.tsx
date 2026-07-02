'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/store/authStore';
import { studentIdSchema } from '@/lib/validators';
import Link from 'next/link';

const formSchema = z.object({
  studentId: studentIdSchema,
});

export default function StudentLoginPage() {
  const router = useRouter();
  const { verifyStudentId, loginStudent, error, clearError } = useAuthStore();
  const [step, setStep] = useState<1 | 2>(1);
  const [verifiedId, setVerifiedId] = useState('');
  const [password, setPassword] = useState('');
  const [localErr, setLocalErr] = useState('');
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      studentId: '',
    }
  });

  const onVerifyId = async (values: z.infer<typeof formSchema>) => {
    setLocalErr('');
    clearError();
    setIsSubmitLoading(true);
    
    try {
      const ok = await verifyStudentId(values.studentId);
      if (ok) {
        // Need to check if they have password setup completed
        // Let's get user details via mock db/db directly
        const db = (await import('@/lib/db')).db;
        const studentUser = await db.getStudentByIdCode(values.studentId);
        
        if (studentUser && !studentUser.password_setup_completed) {
          router.push(`/auth/student-setup-password?studentId=${values.studentId}`);
        } else {
          setVerifiedId(values.studentId);
          setStep(2);
        }
      }
    } catch (e: any) {
      setLocalErr(e.message || 'System verification failed');
    } finally {
      setIsSubmitLoading(false);
    }
  };

  const onPasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalErr('');
    clearError();
    if (!password) {
      setLocalErr('Password is required');
      return;
    }
    setIsSubmitLoading(true);

    try {
      const ok = await loginStudent(verifiedId, password);
      if (ok) {
        router.push('/dashboard/student');
      }
    } catch (e: any) {
      setLocalErr(e.message || 'Login failed');
    } finally {
      setIsSubmitLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center mb-xl">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-xs">Student Portal</h2>
        <p className="text-body-sm text-on-surface-variant dark:text-slate-400">
          {step === 1 ? 'Enter your student identity code to proceed' : `Logging in as ${verifiedId}`}
        </p>
      </div>

      {(error || localErr) && (
        <div className="mb-md p-md bg-error/10 border border-error/20 rounded-lg text-body-sm text-error flex items-start gap-xs">
          <span className="material-symbols-outlined text-[20px] shrink-0">error</span>
          <span>{error || localErr}</span>
        </div>
      )}

      {step === 1 ? (
        <form onSubmit={handleSubmit(onVerifyId)} className="space-y-md">
          <div>
            <label className="block text-body-sm font-semibold text-slate-700 dark:text-slate-300 mb-xs">
              Student ID
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                badge
              </span>
              <input
                {...register('studentId')}
                type="text"
                placeholder="STU-XXXXX-XXXXXX"
                className="w-full pl-xl pr-md py-md border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-mono"
              />
            </div>
            {errors.studentId && (
              <p className="mt-xs text-xs text-error font-semibold">{errors.studentId.message}</p>
            )}
            <p className="mt-sm text-xs text-on-surface-variant dark:text-slate-400">
              Format: STU-XXXXX-XXXXXX (Check your registration letter).
            </p>
          </div>

          <button
            type="submit"
            disabled={isSubmitLoading}
            className="w-full bg-student-accent text-white py-md rounded-lg font-semibold hover:bg-opacity-90 active:scale-[0.99] transition-all flex items-center justify-center gap-xs disabled:opacity-50 disabled:pointer-events-none"
          >
            {isSubmitLoading ? 'Verifying...' : 'Verify Student ID'}
            <span className="material-symbols-outlined text-[18px]">verified</span>
          </button>
        </form>
      ) : (
        <form onSubmit={onPasswordLogin} className="space-y-md">
          <div>
            <label className="block text-body-sm font-semibold text-slate-700 dark:text-slate-300 mb-xs">
              Password
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                lock
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-xl pr-md py-md border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="text-on-surface-variant hover:text-slate-700 dark:text-slate-400 font-semibold flex items-center gap-xs"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              Change Student ID
            </button>
            <Link href="/auth/forgot-password" className="text-student-accent hover:underline font-semibold">
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitLoading}
            className="w-full bg-student-accent text-white py-md rounded-lg font-semibold hover:bg-opacity-90 active:scale-[0.99] transition-all flex items-center justify-center gap-xs disabled:opacity-50"
          >
            {isSubmitLoading ? 'Authenticating...' : 'Sign In'}
            <span className="material-symbols-outlined text-[18px]">login</span>
          </button>
        </form>
      )}

      {/* Onboarding helper links */}
      <div className="mt-xl pt-lg border-t border-slate-100 dark:border-slate-700 text-center">
        <p className="text-xs text-on-surface-variant dark:text-slate-400">
          First-time student login? Use ID code above to setup.
        </p>
      </div>
    </div>
  );
}
