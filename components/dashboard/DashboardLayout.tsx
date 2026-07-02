'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

interface DashboardLayoutProps {
  children: React.ReactNode;
  allowedRole: 'student' | 'teacher' | 'admin';
  title: string;
}

export default function DashboardLayout({ children, allowedRole, title }: DashboardLayoutProps) {
  const router = useRouter();
  const { isAuthenticated, user, loading } = useAuthStore();

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated || !user) {
        router.push('/');
      } else if (user.role !== allowedRole) {
        // Mismatch role redirect
        router.push(`/dashboard/${user.role}`);
      }
    }
  }, [isAuthenticated, user, loading, allowedRole, router]);

  if (loading || !isAuthenticated || !user || user.role !== allowedRole) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="flex flex-col items-center gap-md">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-body-sm text-on-surface-variant dark:text-slate-400">Verifying session permissions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-background-dark text-on-surface transition-colors duration-200">
      {/* Fixed Navigation Sidebar */}
      <Sidebar role={allowedRole} />

      {/* Main Content Layout Wrapper */}
      <div className="pl-64 flex flex-col min-h-screen">
        {/* Fixed Top Bar */}
        <TopBar title={title} />

        {/* Dynamic page contents */}
        <main className="pt-16 p-lg flex-grow max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
