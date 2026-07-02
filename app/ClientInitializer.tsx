'use client';

import React, { useEffect } from 'react';
import { useAuthStore } from '@/store/authStore';

export default function ClientInitializer({
  children,
}: {
  children: React.ReactNode;
}) {
  const { initialize, loading } = useAuthStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="flex flex-col items-center gap-md">
          {/* Pulsing loading icon */}
          <div className="w-16 h-16 rounded-2xl bg-white dark:bg-slate-800 shadow-sm border border-slate-200 dark:border-slate-700 flex items-center justify-center overflow-hidden animate-pulse">
            <img src="/logo.jpeg" alt="Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-display-lg font-bold text-primary animate-pulse text-2xl">HAYAT SCHOOL SYSTEM</h1>
          <p className="text-body-sm text-on-surface-variant animate-pulse">Initializing learning portal...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
