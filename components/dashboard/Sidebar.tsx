'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';

interface SidebarProps {
  role: 'student' | 'teacher' | 'admin';
}

interface NavItem {
  label: string;
  href: string;
  icon: string;
}

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const { logout, user } = useAuthStore();

  const getNavItems = (): NavItem[] => {
    switch (role) {
      case 'admin':
        return [
          { label: 'Dashboard', href: '/dashboard/admin', icon: 'dashboard' },
          { label: 'User Management', href: '/dashboard/admin/users', icon: 'group' },
          { label: 'Course Management', href: '/dashboard/admin/courses', icon: 'book' },
          { label: 'System Analytics', href: '/dashboard/admin/analytics', icon: 'analytics' },
          { label: 'Audit Logs', href: '/dashboard/admin/audit-logs', icon: 'history_toggle_off' },
          { label: 'System Settings', href: '/dashboard/admin/settings', icon: 'settings' },
        ];
      case 'teacher':
        return [
          { label: 'Dashboard', href: '/dashboard/teacher', icon: 'dashboard' },
          { label: 'My Courses', href: '/dashboard/teacher/courses', icon: 'auto_stories' },
          { label: 'Class Students', href: '/dashboard/teacher/students', icon: 'groups' },
          { label: 'Assignments', href: '/dashboard/teacher/assignments', icon: 'assignment' },
          { label: 'Grading Hub', href: '/dashboard/teacher/grading', icon: 'assignment_turned_in' },
          { label: 'Announcements', href: '/dashboard/teacher/announcements', icon: 'campaign' },
          { label: 'Class Analytics', href: '/dashboard/teacher/analytics', icon: 'monitoring' },
        ];
      case 'student':
        return [
          { label: 'Dashboard', href: '/dashboard/student', icon: 'dashboard' },
          { label: 'My Courses', href: '/dashboard/student/courses', icon: 'school' },
          { label: 'Assignments', href: '/dashboard/student/assignments', icon: 'edit_calendar' },
          { label: 'Grades & GPA', href: '/dashboard/student/grades', icon: 'grade' },
          { label: 'Progress Analytics', href: '/dashboard/student/progress', icon: 'donut_large' },
          { label: 'Messages', href: '/dashboard/student/messages', icon: 'mail' },
          { label: 'My Profile', href: '/dashboard/student/profile', icon: 'person' },
        ];
      default:
        return [];
    }
  };

  const items = getNavItems();

  // Colors depending on active roles
  const getThemeClass = (active: boolean) => {
    if (active) {
      if (role === 'student') return 'bg-purple-50 text-student-accent border-l-4 border-student-accent font-semibold dark:bg-purple-950/20';
      if (role === 'teacher') return 'bg-cyan-50 text-tertiary border-l-4 border-tertiary font-semibold dark:bg-cyan-950/20';
      return 'bg-primary/10 text-primary border-l-4 border-primary font-semibold dark:bg-primary/15';
    }
    return 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900';
  };

  return (
    <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between shrink-0 h-screen fixed left-0 top-0 z-30">
      <div className="flex flex-col overflow-y-auto flex-grow">
        {/* Brand Header */}
        <div className="p-lg border-b border-slate-200 dark:border-slate-800 flex items-center gap-sm">
          <img src="/logo.jpeg" alt="Logo" className="w-10 h-10 object-contain rounded-lg shrink-0" />
          <div>
            <span className="text-sm font-bold text-slate-800 dark:text-white block leading-tight">HAYAT SCHOOL SYSTEM</span>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              {role} Portal
            </span>
          </div>
        </div>

        {/* User Card */}
        <div className="p-md mx-md my-sm bg-slate-50 dark:bg-slate-800/50 rounded-xl flex items-center gap-sm">
          <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center font-bold text-slate-700 dark:text-white shrink-0 uppercase">
            {user?.full_name?.charAt(0) || 'U'}
          </div>
          <div className="min-w-0">
            <p className="text-body-sm font-semibold text-slate-800 dark:text-white truncate">{user?.full_name}</p>
            <p className="text-[10px] text-on-surface-variant dark:text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="mt-md px-sm space-y-xs flex-grow">
          {items.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-md px-lg py-md text-sm rounded-lg transition-all duration-150 ${getThemeClass(isActive)}`}
              >
                <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Logout button */}
      <div className="p-md border-t border-slate-200 dark:border-slate-800">
        <button
          onClick={logout}
          className="w-full flex items-center gap-md px-lg py-md text-sm text-error rounded-lg hover:bg-error/10 transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]">logout</span>
          <span>Logout Session</span>
        </button>
      </div>
    </aside>
  );
}
