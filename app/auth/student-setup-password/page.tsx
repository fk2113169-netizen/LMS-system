'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/store/authStore';
import { passwordSetupSchema } from '@/lib/validators';

type FormFields = z.infer<typeof passwordSetupSchema>;

export default function StudentPasswordSetupPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const studentIdParam = searchParams.get('studentId') || '';
  
  const { setupStudentPassword, error, clearError } = useAuthStore();
  const [localErr, setLocalErr] = useState('');
  const [success, setSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Real-time password inspection states
  const [passwordVal, setPasswordVal] = useState('');
  const [checks, setChecks] = useState({
    length: false,
    upper: false,
    number: false,
    special: false
  });

  const { register, handleSubmit, setValue, formState: { errors } } = useForm<FormFields>({
    resolver: zodResolver(passwordSetupSchema),
    defaultValues: {
      studentId: studentIdParam,
      password: '',
      confirmPassword: ''
    }
  });

  // Keep studentId synced if param shifts
  useEffect(() => {
    if (studentIdParam) {
      setValue('studentId', studentIdParam);
    }
  }, [studentIdParam, setValue]);

  // Real-time rule checking
  useEffect(() => {
    setChecks({
      length: passwordVal.length >= 8,
      upper: /[A-Z]/.test(passwordVal),
      number: /[0-9]/.test(passwordVal),
      special: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(passwordVal)
    });
  }, [passwordVal]);

  const strengthCount = Object.values(checks).filter(Boolean).length;
  
  const getStrengthMeta = () => {
    switch (strengthCount) {
      case 0:
      case 1:
        return { label: 'Weak', color: 'bg-red-500', width: 'w-1/4' };
      case 2:
        return { label: 'Fair', color: 'bg-orange-500', width: 'w-2/4' };
      case 3:
        return { label: 'Strong', color: 'bg-yellow-500', width: 'w-3/4' };
      case 4:
        return { label: 'Very Strong', color: 'bg-primary', width: 'w-full' };
      default:
        return { label: 'Weak', color: 'bg-red-500', width: 'w-1/4' };
    }
  };

  const strength = getStrengthMeta();

  const onSubmit = async (values: FormFields) => {
    setLocalErr('');
    clearError();
    setIsSubmitting(true);

    try {
      const ok = await setupStudentPassword(values.studentId, values.password);
      if (ok) {
        setSuccess(true);
        setTimeout(() => {
          router.push('/auth/student-login');
        }, 3000);
      }
    } catch (e: any) {
      setLocalErr(e.message || 'Setup password failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="text-center py-lg">
        <span className="material-symbols-outlined text-[64px] text-success mb-md" style={{ fontVariationSettings: "'FILL' 1" }}>
          check_circle
        </span>
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-sm">Password Configured!</h2>
        <p className="text-body-sm text-on-surface-variant dark:text-slate-300 mb-lg">
          Your credentials have been successfully updated. Redirecting to student portal login page...
        </p>
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="text-center mb-lg">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-xs">Configure Password</h2>
        <p className="text-body-sm text-on-surface-variant dark:text-slate-400">
          Complete first-time student onboarding for ID <b>{studentIdParam}</b>
        </p>
      </div>

      {(error || localErr) && (
        <div className="mb-md p-md bg-error/10 border border-error/20 rounded-lg text-body-sm text-error flex items-start gap-xs">
          <span className="material-symbols-outlined text-[20px] shrink-0">error</span>
          <span>{error || localErr}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-md">
        {/* Student ID Hidden but bound */}
        <input type="hidden" {...register('studentId')} />

        {/* Password */}
        <div>
          <label className="block text-body-sm font-semibold text-slate-700 dark:text-slate-300 mb-xs">
            New Password
          </label>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
              lock_reset
            </span>
            <input
              {...register('password')}
              type="password"
              placeholder="Enter new password"
              onChange={(e) => {
                register('password').onChange(e);
                setPasswordVal(e.target.value);
              }}
              className="w-full pl-xl pr-md py-md border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-body-sm"
            />
          </div>
          {errors.password && (
            <p className="mt-xs text-xs text-error font-semibold">{errors.password.message}</p>
          )}

          {/* Strength visual bar */}
          <div className="mt-md">
            <div className="flex justify-between text-xs font-semibold mb-xs text-on-surface-variant dark:text-slate-400">
              <span>Password Strength</span>
              <span>{strength.label}</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-700 h-[6px] rounded-full overflow-hidden">
              <div className={`h-full ${strength.color} ${strength.width} transition-all duration-300`}></div>
            </div>
          </div>

          {/* Checklist */}
          <div className="mt-md p-md bg-slate-50 dark:bg-slate-700/50 rounded-lg space-y-xs text-xs">
            <div className="flex items-center gap-xs text-on-surface-variant dark:text-slate-300">
              <span className={`material-symbols-outlined text-[16px] ${checks.length ? 'text-success' : 'text-slate-400'}`}>
                {checks.length ? 'check_circle' : 'circle'}
              </span>
              <span>At least 8 characters long</span>
            </div>
            <div className="flex items-center gap-xs text-on-surface-variant dark:text-slate-300">
              <span className={`material-symbols-outlined text-[16px] ${checks.upper ? 'text-success' : 'text-slate-400'}`}>
                {checks.upper ? 'check_circle' : 'circle'}
              </span>
              <span>At least one uppercase letter (A-Z)</span>
            </div>
            <div className="flex items-center gap-xs text-on-surface-variant dark:text-slate-300">
              <span className={`material-symbols-outlined text-[16px] ${checks.number ? 'text-success' : 'text-slate-400'}`}>
                {checks.number ? 'check_circle' : 'circle'}
              </span>
              <span>At least one number (0-9)</span>
            </div>
            <div className="flex items-center gap-xs text-on-surface-variant dark:text-slate-300">
              <span className={`material-symbols-outlined text-[16px] ${checks.special ? 'text-success' : 'text-slate-400'}`}>
                {checks.special ? 'check_circle' : 'circle'}
              </span>
              <span>At least one special character (!@#$%)</span>
            </div>
          </div>
        </div>

        {/* Confirm password */}
        <div>
          <label className="block text-body-sm font-semibold text-slate-700 dark:text-slate-300 mb-xs">
            Confirm Password
          </label>
          <div className="relative">
            <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
              lock
            </span>
            <input
              {...register('confirmPassword')}
              type="password"
              placeholder="Confirm password"
              className="w-full pl-xl pr-md py-md border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-body-sm"
            />
          </div>
          {errors.confirmPassword && (
            <p className="mt-xs text-xs text-error font-semibold">{errors.confirmPassword.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || strengthCount < 4}
          className="w-full bg-student-accent text-white py-md rounded-lg font-semibold hover:bg-opacity-90 active:scale-[0.99] transition-all flex items-center justify-center gap-xs disabled:opacity-50 disabled:pointer-events-none"
        >
          {isSubmitting ? 'Saving Password...' : 'Save & Onboard'}
          <span className="material-symbols-outlined text-[18px]">vpn_key</span>
        </button>
      </form>
    </div>
  );
}
