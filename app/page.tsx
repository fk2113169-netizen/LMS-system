'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

export default function PortalSelectionPage() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      router.push(`/dashboard/${user.role}`);
    }
  }, [isAuthenticated, user, router]);

  return (
    <main className="min-h-screen flex-grow flex items-center justify-center p-lg relative overflow-hidden bg-slate-50 dark:bg-background-dark">
      {/* Ambient Background Decoration */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-40">
        <div className="absolute top-[-10%] left-[-10%] w-[45%] h-[40%] rounded-full bg-primary/20 blur-[100px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-secondary/10 blur-[120px]"></div>
      </div>

      <div className="relative z-10 w-full max-w-6xl mx-auto flex flex-col items-center">
        {/* Branding Header */}
        <div className="text-center mb-xl">
          <div className="inline-flex items-center justify-center bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-outline-variant dark:border-slate-700 mb-lg w-20 h-20 overflow-hidden">
            <img src="/logo.jpeg" alt="Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="font-sans font-bold text-4xl text-primary mb-sm tracking-tight dark:text-primary-fixed">HAYAT SCHOOL SYSTEM</h1>
          <p className="text-body-lg text-on-surface-variant dark:text-slate-300 max-w-2xl mx-auto">
            Select your portal to access personalized learning tools, course management resources, and administrative controls.
          </p>
        </div>

        {/* Portal Selection Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg w-full px-md">
          {/* Admin Portal Card */}
          <Link 
            href="/auth/admin-login" 
            className="portal-card group relative bg-white dark:bg-slate-800 border border-outline-variant dark:border-slate-700 rounded-xl p-xl flex flex-col items-start overflow-hidden hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-slate-100 dark:bg-slate-700/50 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
            
            <div className="w-14 h-14 rounded-lg bg-primary/10 dark:bg-primary/20 flex items-center justify-center mb-lg relative z-10 text-primary dark:text-primary-fixed group-hover:bg-primary group-hover:text-white transition-colors duration-300">
              <span className="material-symbols-outlined text-[28px]">admin_panel_settings</span>
            </div>
            
            <h2 className="text-xl font-bold text-primary dark:text-primary-fixed mb-md relative z-10">Admin Dashboard</h2>
            <p className="text-body-sm text-on-surface-variant dark:text-slate-300 mb-xl relative z-10 flex-grow">
              Configure system parameters, manage teacher/student roles, audit platform access logs, and generate unique IDs.
            </p>
            
            <div className="flex items-center text-primary dark:text-primary-fixed font-semibold text-xs tracking-wider mt-auto relative z-10 group-hover:translate-x-1 transition-transform">
              <span>ACCESS PORTAL</span>
              <span className="material-symbols-outlined ml-1 text-[18px]">arrow_forward</span>
            </div>
          </Link>

          {/* Teacher Portal Card */}
          <Link 
            href="/auth/teacher-login" 
            className="portal-card group relative bg-white dark:bg-slate-800 border border-outline-variant dark:border-slate-700 rounded-xl p-xl flex flex-col items-start overflow-hidden hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-slate-100 dark:bg-slate-700/50 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
            
            <div className="w-14 h-14 rounded-lg bg-tertiary/10 dark:bg-tertiary/20 flex items-center justify-center mb-lg relative z-10 text-tertiary dark:text-tertiary-fixed group-hover:bg-tertiary group-hover:text-white transition-colors duration-300">
              <span className="material-symbols-outlined text-[28px]">cast_for_education</span>
            </div>
            
            <h2 className="text-xl font-bold text-tertiary dark:text-tertiary-fixed mb-md relative z-10">Teacher Portal</h2>
            <p className="text-body-sm text-on-surface-variant dark:text-slate-300 mb-xl relative z-10 flex-grow">
              Build curriculum plans, design modules, post assignments, mark daily rosters, and evaluate student submissions.
            </p>
            
            <div className="flex items-center text-tertiary dark:text-tertiary-fixed font-semibold text-xs tracking-wider mt-auto relative z-10 group-hover:translate-x-1 transition-transform">
              <span>ACCESS PORTAL</span>
              <span className="material-symbols-outlined ml-1 text-[18px]">arrow_forward</span>
            </div>
          </Link>

          {/* Student Portal Card */}
          <Link 
            href="/auth/student-login" 
            className="portal-card group relative bg-white dark:bg-slate-800 border border-outline-variant dark:border-slate-700 rounded-xl p-xl flex flex-col items-start overflow-hidden hover:-translate-y-1 hover:shadow-lg transition-all duration-300"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-slate-100 dark:bg-slate-700/50 rounded-bl-full -mr-16 -mt-16 transition-transform group-hover:scale-110"></div>
            
            <div className="w-14 h-14 rounded-lg bg-student-accent/10 dark:bg-student-accent/20 flex items-center justify-center mb-lg relative z-10 text-student-accent group-hover:bg-student-accent group-hover:text-white transition-colors duration-300">
              <span className="material-symbols-outlined text-[28px]">local_library</span>
            </div>
            
            <h2 className="text-xl font-bold text-student-accent mb-md relative z-10">Student Portal</h2>
            <p className="text-body-sm text-on-surface-variant dark:text-slate-300 mb-xl relative z-10 flex-grow">
              Access digital classrooms, review grading sheets, message instructors, take quizzes, and track course syllabus progress.
            </p>
            
            <div className="flex items-center text-student-accent font-semibold text-xs tracking-wider mt-auto relative z-10 group-hover:translate-x-1 transition-transform">
              <span>ACCESS PORTAL</span>
              <span className="material-symbols-outlined ml-1 text-[18px]">arrow_forward</span>
            </div>
            {/* Student Accent bottom stripe */}
            <div className="absolute bottom-0 left-0 w-full h-[4px] bg-slate-200 dark:bg-slate-700 group-hover:bg-student-accent transition-colors duration-300"></div>
          </Link>
        </div>

        {/* Footer links */}
        <div className="mt-2xl flex items-center justify-center gap-lg text-xs text-on-surface-variant dark:text-slate-400">
          <a className="hover:text-primary dark:hover:text-primary-fixed transition-colors" href="#">Help Center</a>
          <span className="w-1 h-1 rounded-full bg-outline-variant dark:bg-slate-600"></span>
          <a className="hover:text-primary dark:hover:text-primary-fixed transition-colors" href="#">System Status</a>
          <span className="w-1 h-1 rounded-full bg-outline-variant dark:bg-slate-600"></span>
          <a className="hover:text-primary dark:hover:text-primary-fixed transition-colors" href="#">Privacy Policy</a>
        </div>
      </div>
    </main>
  );
}
