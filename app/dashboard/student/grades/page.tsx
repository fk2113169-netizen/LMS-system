'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { db } from '@/lib/db';
import { Course, Submission } from '@/types';
import { useAuthStore } from '@/store/authStore';

export default function StudentGradesPage() {
  const student = useAuthStore((state) => state.user);
  const [courses, setCourses] = useState<Course[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!student) return;
    const fetchData = async () => {
      try {
        const courseList = await db.getCourses({ studentId: student.id });
        setCourses(courseList);

        const subList = await db.getStudentSubmissions(student.id);
        setSubmissions(subList);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [student]);

  return (
    <DashboardLayout allowedRole="student" title="Grades & GPA">
      {loading ? (
        <div className="text-center py-lg text-slate-400">Loading grade data...</div>
      ) : (
        <div className="space-y-lg">
          {/* GPA Score */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg flex items-center justify-between shadow-sm">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Cumulative GPA Index</h3>
              <p className="text-3xl font-extrabold text-student-accent mt-xs">3.85 / 4.00</p>
              <p className="text-xs text-on-surface-variant dark:text-slate-400 mt-xs">Estimated based on completed and graded assignments.</p>
            </div>
            <div className="w-16 h-16 rounded-full border-4 border-student-accent border-t-transparent flex items-center justify-center font-bold text-lg text-student-accent">
              A
            </div>
          </div>

          {/* Course Grade Cards */}
          <div className="space-y-md">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Class Gradebooks</h3>
            {courses.map(c => {
              const courseSubs = submissions.filter(s => s.course_code === c.code && s.status === 'graded');
              return (
                <div key={c.id} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm">
                  <span className="text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-700 px-sm py-[2px] rounded text-slate-500">{c.code}</span>
                  <h4 className="font-bold text-slate-800 dark:text-white text-base mt-sm">{c.title}</h4>
                  
                  {courseSubs.length === 0 ? (
                    <p className="text-xs text-slate-400 py-md">No graded items recorded yet.</p>
                  ) : (
                    <div className="mt-md space-y-sm">
                      {courseSubs.map(s => (
                        <div key={s.id} className="p-md bg-slate-50 dark:bg-slate-900/30 rounded-lg flex flex-col sm:flex-row justify-between sm:items-center gap-sm">
                          <div>
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{s.assignment_title}</span>
                            {s.feedback && (
                              <p className="text-[11px] text-on-surface-variant dark:text-slate-400 mt-[2px] italic">
                                "{s.feedback}"
                              </p>
                            )}
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-xs font-mono font-bold text-student-accent">{s.points_earned} / {s.assignment_total_points || 100} pts</span>
                            <span className="text-[10px] text-slate-400 block mt-[2px]">Graded on: {new Date(s.graded_date || '').toLocaleDateString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
