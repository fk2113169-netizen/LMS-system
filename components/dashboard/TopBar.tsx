'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { db } from '@/lib/db';

interface TopBarProps {
  title: string;
}

export default function TopBar({ title }: TopBarProps) {
  const router = useRouter();
  const { user } = useAuthStore();
  const [dark, setDark] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifs, setNotifs] = useState<any[]>([]);

  // Synchronize system preference for dark mode
  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark');
    setDark(isDark);
  }, []);

  const toggleDarkMode = () => {
    if (dark) {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      setDark(false);
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
      setDark(true);
    }
  };

  // Fetch unread announcements/messages in mock environment
  useEffect(() => {
    if (!user) return;
    const fetchNotifs = async () => {
      try {
        const list = await db.getAnnouncements(user.role === 'student' ? undefined : undefined);
        setNotifs(list.slice(0, 4));
        setUnreadCount(list.length > 0 ? 2 : 0); // Seed 2 unread for UI display
      } catch (e) {
        // fail silent
      }
    };
    fetchNotifs();
  }, [user]);

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-xl fixed top-0 right-0 left-64 z-20">
      {/* Page Title */}
      <h2 className="text-lg font-bold text-slate-800 dark:text-white capitalize">
        {title}
      </h2>

      {/* Quick Action Controls */}
      <div className="flex items-center gap-md">
        {/* Dark/Light mode toggle */}
        <button
          onClick={toggleDarkMode}
          className="w-10 h-10 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors"
          title="Toggle appearance"
        >
          <span className="material-symbols-outlined text-[20px]">
            {dark ? 'light_mode' : 'dark_mode'}
          </span>
        </button>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-10 h-10 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300 transition-colors relative"
          >
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            {unreadCount > 0 && (
              <span className="absolute top-[8px] right-[8px] w-2 h-2 bg-error rounded-full ring-2 ring-white dark:ring-slate-900 animate-pulse"></span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-xs w-80 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg py-sm z-50">
              <div className="px-md py-sm border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                <span className="text-xs font-bold text-slate-800 dark:text-white">Recent Announcements</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={() => setUnreadCount(0)} 
                    className="text-[10px] text-primary hover:underline font-semibold"
                  >
                    Clear All
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifs.length === 0 ? (
                  <div className="p-lg text-center text-xs text-on-surface-variant dark:text-slate-400">
                    No new announcements.
                  </div>
                ) : (
                  notifs.map((n) => (
                    <div key={n.id} className="px-md py-md hover:bg-slate-50 dark:hover:bg-slate-700/50 border-b border-slate-50 dark:border-slate-700/30 last:border-none">
                      <div className="flex justify-between mb-xs">
                        <span className={`text-[10px] font-bold px-sm py-[2px] rounded-full uppercase ${
                          n.priority === 'urgent' ? 'bg-red-100 text-red-700' :
                          n.priority === 'high' ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {n.priority}
                        </span>
                        <span className="text-[10px] text-slate-400">Just now</span>
                      </div>
                      <h4 className="text-xs font-semibold text-slate-800 dark:text-white truncate">{n.title}</h4>
                      <p className="text-[11px] text-on-surface-variant dark:text-slate-400 line-clamp-2 mt-xs">{n.content}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Audit Log / Last Login details */}
        <div className="hidden lg:flex flex-col items-end text-[10px] text-slate-400 pr-sm border-r border-slate-200 dark:border-slate-800">
          <span>Active Session</span>
          <span className="font-semibold text-slate-600 dark:text-slate-300">
            {user?.last_login ? new Date(user.last_login).toLocaleTimeString() : 'Just now'}
          </span>
        </div>

        {/* Miniature Action Avatar */}
        <div 
          onClick={() => {
            if (user?.role === 'student') router.push('/dashboard/student/profile');
          }}
          className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-700 dark:text-slate-300 text-xs shrink-0 cursor-pointer hover:ring-2 hover:ring-primary/20"
        >
          {user?.full_name?.charAt(0) || 'U'}
        </div>
      </div>
    </header>
  );
}
