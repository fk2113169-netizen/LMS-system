'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { db } from '@/lib/db';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend
} from 'recharts';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsData = await db.getAnalyticsDashboard();
        const logsData = await db.getAuditLogs();
        setStats(statsData);
        setLogs(logsData.slice(0, 5));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <DashboardLayout allowedRole="admin" title="Dashboard" >
        <div className="animate-pulse space-y-md">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-md">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
            ))}
          </div>
          <div className="h-80 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout allowedRole="admin" title="Overview">
      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-md mb-lg">
        <div className="bg-white dark:bg-slate-800 p-md border border-slate-200 dark:border-slate-700 rounded-xl flex items-center gap-md">
          <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
            <span className="material-symbols-outlined text-[28px]">group</span>
          </div>
          <div>
            <span className="text-xs text-on-surface-variant dark:text-slate-400 block font-semibold uppercase tracking-wider">Total Students</span>
            <span className="text-2xl font-bold text-slate-800 dark:text-white">{stats?.totalStudents}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-md border border-slate-200 dark:border-slate-700 rounded-xl flex items-center gap-md">
          <div className="w-12 h-12 bg-cyan-100 dark:bg-cyan-900/30 rounded-lg flex items-center justify-center text-cyan-600 dark:text-cyan-400">
            <span className="material-symbols-outlined text-[28px]">groups</span>
          </div>
          <div>
            <span className="text-xs text-on-surface-variant dark:text-slate-400 block font-semibold uppercase tracking-wider">Total Teachers</span>
            <span className="text-2xl font-bold text-slate-800 dark:text-white">{stats?.totalTeachers}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-md border border-slate-200 dark:border-slate-700 rounded-xl flex items-center gap-md">
          <div className="w-12 h-12 bg-student-accent/10 rounded-lg flex items-center justify-center text-student-accent">
            <span className="material-symbols-outlined text-[28px]">auto_stories</span>
          </div>
          <div>
            <span className="text-xs text-on-surface-variant dark:text-slate-400 block font-semibold uppercase tracking-wider">Active Courses</span>
            <span className="text-2xl font-bold text-slate-800 dark:text-white">{stats?.activeCourses}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 p-md border border-slate-200 dark:border-slate-700 rounded-xl flex items-center gap-md">
          <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center text-emerald-600 dark:text-emerald-400">
            <span className="material-symbols-outlined text-[28px]">dns</span>
          </div>
          <div>
            <span className="text-xs text-on-surface-variant dark:text-slate-400 block font-semibold uppercase tracking-wider">System Health</span>
            <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats?.systemHealth}</span>
          </div>
        </div>
      </div>

      {/* Main Charts & Activity Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
        {/* Left 2 cols - Charts */}
        <div className="lg:col-span-2 space-y-lg">
          {/* User Activity Area Chart */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-md uppercase tracking-wider">Daily Platform Usage</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats?.userActivity}>
                  <defs>
                    <linearGradient id="colorActive" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00685f" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#00685f" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Area type="monotone" dataKey="active" stroke="#00685f" fillOpacity={1} fill="url(#colorActive)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Performance Rate */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-md uppercase tracking-wider">Course Performance Ratios</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats?.completionRates}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="code" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="rate" fill="#8B5CF6" radius={[4, 4, 0, 0]} name="Completion %" maxBarSize={45} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Right 1 col - Recent Activities & Uptime */}
        <div className="space-y-lg">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-md uppercase tracking-wider">Institution Audit Trail</h3>
            <div className="space-y-md">
              {logs.map((log) => (
                <div key={log.id} className="flex gap-sm items-start text-xs border-b border-slate-100 dark:border-slate-700/50 pb-sm last:border-none last:pb-0">
                  <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 shrink-0">
                    <span className="material-symbols-outlined text-[16px]">info</span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800 dark:text-white">
                      {log.admin_name} performed <span className="text-primary font-mono">{log.action}</span>
                    </p>
                    <p className="text-on-surface-variant dark:text-slate-400 text-[10px] mt-[2px]">
                      {new Date(log.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* System status details */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg space-y-md">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Server Diagnostics</h3>
            <div className="grid grid-cols-2 gap-sm text-xs">
              <div className="p-sm bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <span className="text-slate-400 block">DB Latency</span>
                <span className="font-bold text-slate-700 dark:text-white">{stats?.dbLatency}</span>
              </div>
              <div className="p-sm bg-slate-50 dark:bg-slate-700/50 rounded-lg">
                <span className="text-slate-400 block">Server Uptime</span>
                <span className="font-bold text-slate-700 dark:text-white">{stats?.uptime}</span>
              </div>
            </div>
            <div className="flex items-center gap-xs text-xs text-success bg-green-50 dark:bg-green-950/20 p-md rounded-lg font-semibold border border-success/10">
              <span className="material-symbols-outlined text-[20px]">check_circle</span>
              <span>All nodes online. SSL configuration active.</span>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
