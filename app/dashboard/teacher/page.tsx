'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { db } from '@/lib/db';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';

export default function TeacherDashboardPage() {
  const teacher = useAuthStore((state) => state.user);
  const [courses, setCourses] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!teacher) return;
    const fetchData = async () => {
      try {
        const list = await db.getCourses({ teacherId: teacher.id });
        setCourses(list);

        // Gather submissions for teachers
        const subsList: any[] = [];
        const assignments = await db.getAssignments();
        
        for (const a of assignments) {
          const course = list.find(c => c.id === a.course_id);
          if (course) {
            const assignmentSubs = await db.getSubmissionsByAssignment(a.id);
            assignmentSubs.forEach(s => {
              if (s.status === 'submitted') {
                subsList.push({
                  ...s,
                  assignment_title: a.title,
                  course_code: course.code,
                });
              }
            });
          }
        }
        setSubmissions(subsList);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [teacher]);

  // Aggregate stats
  const totalStudents = courses.reduce((acc, c) => acc + (c.student_count || 0), 0);
  const pendingGrades = submissions.length;

  return (
    <DashboardLayout allowedRole="teacher" title="Overview">
      {loading ? (
        <div className="animate-pulse space-y-md">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-28 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
            ))}
          </div>
          <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
        </div>
      ) : (
        <div className="space-y-lg">
          {/* Header metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
            <div className="bg-white dark:bg-slate-800 p-md border border-slate-200 dark:border-slate-700 rounded-xl flex items-center gap-md">
              <div className="w-12 h-12 bg-cyan-100 dark:bg-cyan-900/30 rounded-lg flex items-center justify-center text-cyan-600 dark:text-cyan-400">
                <span className="material-symbols-outlined text-[28px]">auto_stories</span>
              </div>
              <div>
                <span className="text-xs text-on-surface-variant dark:text-slate-400 block font-semibold uppercase tracking-wider">Courses Taught</span>
                <span className="text-2xl font-bold text-slate-800 dark:text-white">{courses.length}</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 p-md border border-slate-200 dark:border-slate-700 rounded-xl flex items-center gap-md">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-[28px]">groups</span>
              </div>
              <div>
                <span className="text-xs text-on-surface-variant dark:text-slate-400 block font-semibold uppercase tracking-wider">Students Enrolled</span>
                <span className="text-2xl font-bold text-slate-800 dark:text-white">{totalStudents}</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 p-md border border-slate-200 dark:border-slate-700 rounded-xl flex items-center gap-md">
              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center text-amber-600 dark:text-amber-400">
                <span className="material-symbols-outlined text-[28px]">pending_actions</span>
              </div>
              <div>
                <span className="text-xs text-on-surface-variant dark:text-slate-400 block font-semibold uppercase tracking-wider">Pending Grading</span>
                <span className="text-2xl font-bold text-slate-800 dark:text-white">{pendingGrades}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
            {/* Left 2 cols - Courses & submissions */}
            <div className="lg:col-span-2 space-y-lg">
              {/* Courses Grid */}
              <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm">
                <div className="flex justify-between items-center mb-md">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">My Active Classes</h3>
                  <Link href="/dashboard/teacher/courses" className="text-xs text-tertiary font-semibold hover:underline">
                    View All
                  </Link>
                </div>
                {courses.length === 0 ? (
                  <p className="text-body-sm text-slate-400 py-md">No classes assigned yet.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                    {courses.map((c) => (
                      <Link 
                        key={c.id} 
                        href={`/dashboard/teacher/courses?id=${c.id}`}
                        className="p-md border border-slate-100 dark:border-slate-700 hover:border-tertiary rounded-lg bg-slate-50/50 dark:bg-slate-800/40 transition-colors block"
                      >
                        <span className="text-[10px] font-bold text-slate-400 uppercase">{c.code}</span>
                        <h4 className="font-bold text-slate-800 dark:text-white text-sm line-clamp-1 mt-[2px]">{c.title}</h4>
                        <div className="flex justify-between items-center mt-md text-xs text-on-surface-variant dark:text-slate-400">
                          <span>{c.student_count || 0} students enrolled</span>
                          <span className="material-symbols-outlined text-tertiary">arrow_forward</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              {/* Submissions Pending */}
              <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-md">Incoming Student Work</h3>
                {submissions.length === 0 ? (
                  <p className="text-body-sm text-slate-400 py-md">All submissions have been reviewed and graded.</p>
                ) : (
                  <div className="space-y-sm">
                    {submissions.map((s) => (
                      <div key={s.id} className="flex justify-between items-center p-md border border-slate-100 dark:border-slate-700/60 rounded-lg">
                        <div>
                          <p className="text-xs font-semibold text-slate-800 dark:text-white">{s.student_name} submitted {s.assignment_title}</p>
                          <p className="text-[10px] text-slate-400 uppercase mt-[2px]">{s.course_code} • {new Date(s.submission_date).toLocaleDateString()}</p>
                        </div>
                        <Link 
                          href={`/dashboard/teacher/grading?id=${s.id}`}
                          className="bg-tertiary text-white px-md py-[6px] rounded-lg text-xs font-semibold hover:bg-opacity-95"
                        >
                          Review & Grade
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right 1 col - Announcements / Office hours */}
            <div className="space-y-lg">
              <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-md">Quick Links</h3>
                <div className="grid grid-cols-1 gap-sm text-xs font-semibold">
                  <Link 
                    href="/dashboard/teacher/students" 
                    className="flex items-center gap-sm p-md bg-slate-50 dark:bg-slate-700/40 rounded-lg hover:bg-cyan-50 dark:hover:bg-cyan-950/20 text-slate-700 dark:text-slate-300"
                  >
                    <span className="material-symbols-outlined text-[20px] text-tertiary">rule</span>
                    <span>Mark Daily Roster</span>
                  </Link>
                  <Link 
                    href="/dashboard/teacher/assignments" 
                    className="flex items-center gap-sm p-md bg-slate-50 dark:bg-slate-700/40 rounded-lg hover:bg-cyan-50 dark:hover:bg-cyan-950/20 text-slate-700 dark:text-slate-300"
                  >
                    <span className="material-symbols-outlined text-[20px] text-tertiary">edit_note</span>
                    <span>Post Assignment</span>
                  </Link>
                  <Link 
                    href="/dashboard/teacher/announcements" 
                    className="flex items-center gap-sm p-md bg-slate-50 dark:bg-slate-700/40 rounded-lg hover:bg-cyan-50 dark:hover:bg-cyan-950/20 text-slate-700 dark:text-slate-300"
                  >
                    <span className="material-symbols-outlined text-[20px] text-tertiary">campaign</span>
                    <span>Broadcast Message</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
