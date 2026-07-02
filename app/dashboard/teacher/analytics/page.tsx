'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { db } from '@/lib/db';
import { useAuthStore } from '@/store/authStore';
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function TeacherAnalyticsPage() {
  const teacher = useAuthStore((state) => state.user);
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!teacher) return;
    const fetchAnalytics = async () => {
      try {
        const list = await db.getCourses({ teacherId: teacher.id });
        setData(list.map(c => ({
          name: c.code,
          students: c.student_count || 0,
        })));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [teacher]);

  return (
    <DashboardLayout allowedRole="teacher" title="Class Performance">
      {loading ? (
        <div className="p-xl text-center text-slate-400">Loading analysis charts...</div>
      ) : (
        <div className="space-y-lg">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white mb-md uppercase tracking-wider">Class Student Capacities</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="students" fill="#00628d" radius={[4, 4, 0, 0]} name="Enrolled Students" maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
            <div className="p-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-xs">Class GPA Mean</h4>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">3.72 / 4.00</p>
            </div>
            <div className="p-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-xs">Roster Attendance Rate</h4>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">96.5%</p>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
