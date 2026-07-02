'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { db } from '@/lib/db';
import { Course, Assignment, Submission, Announcement } from '@/types';
import { useAuthStore } from '@/store/authStore';
import Link from 'next/link';

export default function StudentDashboardPage() {
  const student = useAuthStore((state) => state.user);
  const [courses, setCourses] = useState<Course[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!student) return;
    const fetchData = async () => {
      try {
        const courseList = await db.getCourses({ studentId: student.id });
        setCourses(courseList);

        const asgList = await db.getAssignments();
        // Filter assignments corresponding to student's enrolled courses
        const enrolledCourseIds = courseList.map(c => c.id);
        const filteredAsgs = asgList.filter(a => enrolledCourseIds.includes(a.course_id));
        setAssignments(filteredAsgs);

        const subList = await db.getStudentSubmissions(student.id);
        setSubmissions(subList);

        const annList = await db.getAnnouncements();
        // Filter announcements that are system-wide or belong to enrolled courses
        const filteredAnns = annList.filter(a => !a.course_id || enrolledCourseIds.includes(a.course_id));
        setAnnouncements(filteredAnns.slice(0, 3));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [student]);

  // Calculations
  const pendingAssignmentsCount = assignments.filter(a => {
    const isSubmitted = submissions.some(s => s.assignment_id === a.id);
    const isOverdue = new Date(a.due_date).getTime() < Date.now();
    return !isSubmitted && !isOverdue;
  }).length;

  return (
    <DashboardLayout allowedRole="student" title="Dashboard Overview">
      {loading ? (
        <div className="animate-pulse space-y-md">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
            ))}
          </div>
          <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
        </div>
      ) : (
        <div className="space-y-lg animate-in fade-in duration-200">
          {/* Welcome Alert */}
          <div className="bg-[#8B5CF6]/10 border border-[#8B5CF6]/20 p-lg rounded-xl flex flex-col sm:flex-row justify-between sm:items-center gap-md">
            <div>
              <h3 className="text-lg font-bold text-[#8B5CF6]">Welcome Back, {student?.full_name}!</h3>
              <p className="text-body-sm text-on-surface-variant dark:text-slate-300 mt-xs">
                You have <b className="text-slate-800 dark:text-white">{pendingAssignmentsCount} pending homework assignments</b> due this week.
              </p>
            </div>
            <Link 
              href="/dashboard/student/assignments"
              className="bg-student-accent text-white px-lg py-md rounded-lg text-body-sm font-semibold hover:bg-opacity-95 text-center shrink-0"
            >
              Start Submitting
            </Link>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-md rounded-xl flex items-center gap-md">
              <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-student-accent">
                <span className="material-symbols-outlined text-[24px]">school</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Courses Enrolled</span>
                <span className="text-xl font-bold text-slate-800 dark:text-white">{courses.length}</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-md rounded-xl flex items-center gap-md">
              <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center text-green-600 dark:text-green-400">
                <span className="material-symbols-outlined text-[24px]">workspace_premium</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Cumulative GPA</span>
                <span className="text-xl font-bold text-slate-800 dark:text-white">3.85</span>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-md rounded-xl flex items-center gap-md">
              <div className="w-10 h-10 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 dark:text-orange-400">
                <span className="material-symbols-outlined text-[24px]">schedule</span>
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Due Tasks</span>
                <span className="text-xl font-bold text-slate-800 dark:text-white">{pendingAssignmentsCount}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
            {/* Left 2 cols - Course progress Cards */}
            <div className="lg:col-span-2 space-y-lg">
              <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-md">My Digital Classes</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                  {courses.map((c) => {
                    const completed = c.code === 'DESIGN101' ? 75 : 45; // Seeded sample progress values
                    return (
                      <div 
                        key={c.id} 
                        className="border border-slate-100 dark:border-slate-700 rounded-lg p-md bg-slate-50/50 dark:bg-slate-900/30 flex flex-col justify-between"
                      >
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase">{c.code}</span>
                          <h4 className="font-bold text-slate-800 dark:text-white text-sm line-clamp-1 mt-[2px]">{c.title}</h4>
                          <p className="text-[10px] text-slate-400 mt-sm">Instructor: {c.teacher_name}</p>
                        </div>
                        
                        <div className="mt-lg">
                          <div className="flex justify-between text-[10px] font-semibold text-slate-500 mb-xs">
                            <span>Syllabus Progress</span>
                            <span>{completed}%</span>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-slate-800 h-[5px] rounded-full overflow-hidden">
                            <div className="h-full bg-student-accent" style={{ width: `${completed}%` }}></div>
                          </div>
                        </div>

                        <div className="mt-md pt-sm border-t border-slate-100 dark:border-slate-800/40 flex justify-end">
                          <Link 
                            href={`/dashboard/student/courses?id=${c.id}`}
                            className="text-xs text-student-accent font-semibold hover:underline flex items-center gap-[2px]"
                          >
                            <span>Open Classroom</span>
                            <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right 1 col - Announcements */}
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm">
              <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-md">Announcements</h3>
              <div className="space-y-md">
                {announcements.map((a) => (
                  <div key={a.id} className="border-b border-slate-100 dark:border-slate-700/50 pb-md last:border-none last:pb-0">
                    <div className="flex justify-between items-center mb-xs">
                      <span className="text-[9px] font-bold text-[#8B5CF6] uppercase">{a.course_code || 'General'}</span>
                      <span className="text-[10px] text-slate-400">{new Date(a.published_at).toLocaleDateString()}</span>
                    </div>
                    <h4 className="text-xs font-semibold text-slate-800 dark:text-white line-clamp-1">{a.title}</h4>
                    <p className="text-[11px] text-on-surface-variant dark:text-slate-400 line-clamp-2 mt-[2px]">{a.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
