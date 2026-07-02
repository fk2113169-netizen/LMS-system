'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { db } from '@/lib/db';
import { Course } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function StudentProgressPage() {
  const student = useAuthStore((state) => state.user);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!student) return;
    const fetchProgress = async () => {
      try {
        const list = await db.getCourses({ studentId: student.id });
        setCourses(list);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchProgress();
  }, [student]);

  const progressData = courses.map(c => ({
    name: c.code,
    percentage: c.code === 'DESIGN101' ? 75 : 45
  }));

  return (
    <DashboardLayout allowedRole="student" title="Progress Analytics">
      {loading ? (
        <div className="p-xl text-center text-slate-400">Loading progress reports...</div>
      ) : (
        <div className="space-y-lg">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-md">Course Progress Gauges</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={progressData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="percentage" fill="#8B5CF6" radius={[4, 4, 0, 0]} name="Completion %" maxBarSize={45} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-md text-xs font-semibold">
            <div className="p-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl">
              <span className="text-slate-400 block mb-xs">Active study time</span>
              <span className="text-xl font-bold text-slate-800 dark:text-white">12.5 Hours</span>
            </div>
            <div className="p-md bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl">
              <span className="text-slate-400 block mb-xs">Badges earned</span>
              <span className="text-xl font-bold text-slate-800 dark:text-white">3 Certificates</span>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
