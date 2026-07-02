'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/store/authStore';
import { staffLoginSchema } from '@/lib/validators';
import Link from 'next/link';

type FormFields = z.infer<typeof staffLoginSchema>;

export default function TeacherLoginPage() {
  const router = useRouter();
  const { loginStaff, error, clearError } = useAuthStore();
  const [localErr, setLocalErr] = useState('');
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormFields>({
    resolver: zodResolver(staffLoginSchema),
    defaultValues: {
      email: '',
      password: '',
    }
  });

  const onSubmit = async (values: FormFields) => {
    setLocalErr('');
    clearError();
    setIsSubmitLoading(true);

    try {
      const ok = await loginStaff(values.email, values.password);
      if (ok) {
        router.push('/dashboard/teacher');
      }
    } catch (e: any) {
      setLocalErr(e.message || 'Login failed. Please verify credentials.');
    } finally {
      setIsSubmitLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center mb-xl">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-xs">Teacher Portal</h2>
        <p className="text-body-sm text-on-surface-variant dark:text-slate-400">
          Sign in using your faculty email address
        </p>
      </div>

      {(error || localErr) && (
        <div className="mb-md p-md bg-error/10 border border-error/20 rounded-lg text-body-sm text-error flex items-start gap-xs">
          <span className="material-symbols-outlined text-[20px] shrink-0">error</span>
          <span>{error || localErr}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-md">
        <div>
          <label className="block text-body-sm font-semibold text-slate-700 dark:text-slate-300 mb-xs">
            Faculty Email
          </label>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
              mail
            </span>
            <input
              {...register('email')}
              type="email"
              placeholder="name@hayat.edu"
              className="w-full pl-xl pr-md py-md border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-body-sm"
            />
          </div>
          {errors.email && (
            <p className="mt-xs text-xs text-error font-semibold">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="block text-body-sm font-semibold text-slate-700 dark:text-slate-300 mb-xs">
            Password
          </label>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
              lock
            </span>
            <input
              {...register('password')}
              type="password"
              placeholder="••••••••"
              className="w-full pl-xl pr-md py-md border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-body-sm"
            />
          </div>
          {errors.password && (
            <p className="mt-xs text-xs text-error font-semibold">{errors.password.message}</p>
          )}
        </div>

        <div className="flex items-center justify-end text-xs">
          <Link href="/auth/forgot-password" className="text-tertiary hover:underline font-semibold">
            Forgot Password?
          </Link>
        </div>

        <button
          type="submit"
          disabled={isSubmitLoading}
          className="w-full bg-tertiary text-white py-md rounded-lg font-semibold hover:bg-opacity-90 active:scale-[0.99] transition-all flex items-center justify-center gap-xs disabled:opacity-50"
        >
          {isSubmitLoading ? 'Signing In...' : 'Sign In'}
          <span className="material-symbols-outlined text-[18px]">login</span>
        </button>
      </form>
    </div>
  );
}
