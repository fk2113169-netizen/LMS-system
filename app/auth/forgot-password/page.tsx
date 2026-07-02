'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);

    // Simulate sending recovery email
    setTimeout(() => {
      setLoading(false);
      setSent(true);
    }, 1500);
  };

  return (
    <div>
      <div className="text-center mb-xl">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-xs">Recover Password</h2>
        <p className="text-body-sm text-on-surface-variant dark:text-slate-400">
          Receive a secure password reset link (valid for 24 hours)
        </p>
      </div>

      {!sent ? (
        <form onSubmit={handleSubmit} className="space-y-md">
          <div>
            <label className="block text-body-sm font-semibold text-slate-700 dark:text-slate-300 mb-xs">
              Email Address
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
                mail
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="registered@hayat.edu"
                className="w-full pl-xl pr-md py-md border border-slate-300 dark:border-slate-600 dark:bg-slate-700 dark:text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-body-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white py-md rounded-lg font-semibold hover:bg-opacity-90 active:scale-[0.99] transition-all flex items-center justify-center gap-xs disabled:opacity-50"
          >
            {loading ? 'Sending link...' : 'Send Recovery Link'}
            <span className="material-symbols-outlined text-[18px]">send</span>
          </button>

          <div className="text-center text-xs pt-md">
            <Link href="/" className="text-on-surface-variant hover:text-slate-700 dark:text-slate-400 font-semibold flex items-center justify-center gap-xs">
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              Back to Portal Selection
            </Link>
          </div>
        </form>
      ) : (
        <div className="text-center space-y-md py-sm">
          <span className="material-symbols-outlined text-[64px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
            mark_email_read
          </span>
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">Email Sent!</h3>
          <p className="text-body-sm text-on-surface-variant dark:text-slate-300">
            A password reset email has been dispatched to <b>{email}</b>. Follow the link to establish a new password.
          </p>
          <div className="pt-md">
            <Link href="/" className="w-full inline-block bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-on-surface py-md rounded-lg font-semibold transition-all">
              Return Home
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
