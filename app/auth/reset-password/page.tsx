'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { passwordSchema } from '@/lib/validators';

const formSchema = z.object({
  password: passwordSchema,
  confirmPassword: z.string().min(1, 'Please confirm your password'),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword']
});

type FormFields = z.infer<typeof formSchema>;

export default function ResetPasswordPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<FormFields>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    }
  });

  const onSubmit = async (values: FormFields) => {
    setLoading(true);
    // Simulate updating password via API
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setTimeout(() => {
        router.push('/');
      }, 2500);
    }, 1500);
  };

  return (
    <div>
      <div className="text-center mb-xl">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-xs">Reset Password</h2>
        <p className="text-body-sm text-on-surface-variant dark:text-slate-400">
          Establish a new secure passcode for your account
        </p>
      </div>

      {success ? (
        <div className="text-center space-y-md py-sm">
          <span className="material-symbols-outlined text-[64px] text-success" style={{ fontVariationSettings: "'FILL' 1" }}>
            check_circle
          </span>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">Password Updated!</h3>
          <p className="text-body-sm text-on-surface-variant dark:text-slate-300">
            Your credentials have been updated successfully. Redirecting to home portal...
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-md">
          <div>
            <label className="block text-body-sm font-semibold text-slate-700 dark:text-slate-300 mb-xs">
              New Password
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                lock
              </span>
              <input
                {...register('password')}
                type="password"
                placeholder="New password"
                className="w-full pl-xl pr-md py-md border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-body-sm"
              />
            </div>
            {errors.password && (
              <p className="mt-xs text-xs text-error font-semibold">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label className="block text-body-sm font-semibold text-slate-700 dark:text-slate-300 mb-xs">
              Confirm New Password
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
            disabled={loading}
            className="w-full bg-primary text-white py-md rounded-lg font-semibold hover:bg-opacity-90 active:scale-[0.99] transition-all flex items-center justify-center gap-xs disabled:opacity-50"
          >
            {loading ? 'Updating password...' : 'Update Password'}
            <span className="material-symbols-outlined text-[18px]">lock_open</span>
          </button>
        </form>
      )}
    </div>
  );
}
