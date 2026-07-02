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

export default function AdminLoginPage() {
  const router = useRouter();
  const { loginStaff, error, clearError } = useAuthStore();
  const [localErr, setLocalErr] = useState('');
  const [mfaStep, setMfaStep] = useState(false);
  const [isSubmitLoading, setIsSubmitLoading] = useState(false);
  const [savedCredentials, setSavedCredentials] = useState({ email: '', password: '' });
  const [mfaCode, setMfaCode] = useState('');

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
        router.push('/dashboard/admin');
      }
    } catch (e: any) {
      if (e.message === 'MFA_REQUIRED' || (useAuthStore.getState().error === 'MFA_REQUIRED')) {
        setSavedCredentials({ email: values.email, password: values.password });
        setMfaStep(true);
        clearError();
      } else {
        setLocalErr(e.message || 'Authentication error. Please verify credentials.');
      }
    } finally {
      setIsSubmitLoading(false);
    }
  };

  const onMfaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalErr('');
    clearError();
    if (!mfaCode) {
      setLocalErr('MFA verification code is required');
      return;
    }
    setIsSubmitLoading(true);

    try {
      const ok = await loginStaff(savedCredentials.email, savedCredentials.password, mfaCode);
      if (ok) {
        router.push('/dashboard/admin');
      }
    } catch (e: any) {
      setLocalErr(e.message || 'MFA validation failed');
    } finally {
      setIsSubmitLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center mb-xl">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-xs">Admin Portal</h2>
        <p className="text-body-sm text-on-surface-variant dark:text-slate-400">
          {mfaStep ? 'Multi-factor authentication check' : 'Sign in using your administrator credentials'}
        </p>
      </div>

      {(error || localErr) && (
        <div className="mb-md p-md bg-error/10 border border-error/20 rounded-lg text-body-sm text-error flex items-start gap-xs">
          <span className="material-symbols-outlined text-[20px] shrink-0">error</span>
          <span>{error === 'MFA_REQUIRED' ? 'MFA verification required' : (error || localErr)}</span>
        </div>
      )}

      {!mfaStep ? (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-md">
          <div>
            <label className="block text-body-sm font-semibold text-slate-700 dark:text-slate-300 mb-xs">
              Email Address
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                admin_panel_settings
              </span>
              <input
                {...register('email')}
                type="email"
                placeholder="admin@hayat.edu"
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
            <Link href="/auth/forgot-password" className="text-primary hover:underline font-semibold dark:text-primary-fixed">
              Forgot Password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitLoading}
            className="w-full bg-primary text-white py-md rounded-lg font-semibold hover:bg-opacity-90 active:scale-[0.99] transition-all flex items-center justify-center gap-xs disabled:opacity-50"
          >
            {isSubmitLoading ? 'Authenticating...' : 'Sign In'}
            <span className="material-symbols-outlined text-[18px]">login</span>
          </button>
        </form>
      ) : (
        <form onSubmit={onMfaSubmit} className="space-y-md">
          <div className="p-md bg-slate-50 dark:bg-slate-700/50 rounded-lg text-xs mb-sm">
            <p className="text-on-surface-variant dark:text-slate-300">
              For local testing, enter the sandbox authenticator passcode <b>123456</b>.
            </p>
          </div>

          <div>
            <label className="block text-body-sm font-semibold text-slate-700 dark:text-slate-300 mb-xs">
              2FA Verification Code
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                security
              </span>
              <input
                type="text"
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                placeholder="Enter 6-digit code"
                maxLength={6}
                className="w-full pl-xl pr-md py-md border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-body-sm font-mono text-center tracking-widest text-lg"
              />
            </div>
          </div>

          <div className="flex items-center justify-start text-xs">
            <button
              type="button"
              onClick={() => setMfaStep(false)}
              className="text-on-surface-variant hover:text-slate-700 dark:text-slate-400 font-semibold flex items-center gap-xs"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              Back to Credentials
            </button>
          </div>

          <button
            type="submit"
            disabled={isSubmitLoading || mfaCode.length !== 6}
            className="w-full bg-primary text-white py-md rounded-lg font-semibold hover:bg-opacity-90 active:scale-[0.99] transition-all flex items-center justify-center gap-xs disabled:opacity-50"
          >
            {isSubmitLoading ? 'Validating...' : 'Verify Code'}
            <span className="material-symbols-outlined text-[18px]">verified_user</span>
          </button>
        </form>
      )}
    </div>
  );
}
