'use client';

import React from 'react';
import Link from 'next/link';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-50 dark:bg-background-dark p-md sm:p-lg relative overflow-hidden">
      {/* Ambient backgrounds */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-30">
        <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] rounded-full bg-primary/20 blur-[150px]"></div>
        <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] rounded-full bg-secondary/15 blur-[150px]"></div>
      </div>

      {/* Header */}
      <header className="relative z-10 max-w-7xl mx-auto w-full flex items-center justify-between py-md">
        <Link href="/" className="flex items-center gap-md text-primary dark:text-primary-fixed hover:opacity-85 transition-opacity">
          <img src="/logo.jpeg" alt="HAYAT SCHOOL SYSTEM Logo" className="w-10 h-10 object-contain rounded-lg" />
          <span className="text-xl font-extrabold tracking-tight">HAYAT SCHOOL SYSTEM</span>
        </Link>
        <Link href="/" className="flex items-center gap-xs text-body-sm text-on-surface-variant hover:text-primary dark:text-slate-300 dark:hover:text-primary-fixed transition-colors">
          <span className="material-symbols-outlined text-[18px]">home</span>
          <span>Portal Hub</span>
        </Link>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 flex items-center justify-center flex-grow py-lg">
        <div className="w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-outline-variant dark:border-slate-700 p-xl relative overflow-hidden">
          {children}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 text-center text-xs text-on-surface-variant dark:text-slate-500 py-md">
        <p>© {new Date().getFullYear()} HAYAT SCHOOL SYSTEM LMS. All security policies active.</p>
      </footer>
    </div>
  );
}
