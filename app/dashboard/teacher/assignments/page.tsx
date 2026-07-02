'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { db } from '@/lib/db';
import { Course, Assignment } from '@/types';
import { useAuthStore } from '@/store/authStore';

export default function TeacherAssignmentsPage() {
  const teacher = useAuthStore((state) => state.user);
  const [courses, setCourses] = useState<Course[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    courseId: '',
    title: '',
    description: '',
    dueDate: '',
    totalPoints: 100,
    passPercentage: 60,
    allowLateSubmission: false,
    lateSubmissionPenalty: 5,
  });

  const fetchData = async () => {
    if (!teacher) return;
    setLoading(true);
    try {
      const courseList = await db.getCourses({ teacherId: teacher.id });
      setCourses(courseList);
      
      const asgList = await db.getAssignments();
      // Filter assignments belonging to this teacher's courses
      const teacherCourseIds = courseList.map(c => c.id);
      setAssignments(asgList.filter(a => teacherCourseIds.includes(a.course_id)));
      
      if (courseList.length > 0) {
        setFormData(prev => ({ ...prev, courseId: courseList[0].id }));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [teacher]);

  const handleCreateAssignmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.dueDate || !formData.courseId) return;

    try {
      const newAsg: Assignment = {
        id: `asg-${Math.floor(Math.random() * 100000)}`,
        course_id: formData.courseId,
        title: formData.title,
        description: formData.description,
        due_date: new Date(formData.dueDate).toISOString(),
        created_by: teacher?.id || '',
        total_points: Number(formData.totalPoints),
        pass_percentage: Number(formData.passPercentage),
        allow_late_submission: formData.allowLateSubmission,
        late_submission_penalty: Number(formData.lateSubmissionPenalty),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      await db.createAssignment(newAsg);
      setShowAddForm(false);
      setFormData(prev => ({
        ...prev,
        title: '',
        description: '',
        dueDate: '',
        totalPoints: 100,
      }));
      fetchData();
    } catch (err) {
      alert('Failed to post assignment');
    }
  };

  const handleDeleteAssignment = async (id: string) => {
    if (!confirm('Are you sure you want to delete this assignment? All student submissions will be purged.')) return;
    try {
      await db.deleteAssignment(id);
      fetchData();
    } catch (e) {
      alert('Delete failed');
    }
  };

  return (
    <DashboardLayout allowedRole="teacher" title="Assignments">
      <div className="space-y-lg">
        {/* Toggle Form Header */}
        <div className="flex justify-between items-center mb-md">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Course Homework Registry</h3>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center gap-xs bg-tertiary text-white px-lg py-md rounded-lg text-body-sm font-semibold hover:bg-opacity-95"
          >
            <span className="material-symbols-outlined">{showAddForm ? 'close' : 'add'}</span>
            {showAddForm ? 'Cancel Creation' : 'Post Assignment'}
          </button>
        </div>

        {showAddForm && (
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm animate-in slide-in-from-top-2 duration-150">
            <h4 className="font-bold text-slate-800 dark:text-white mb-md">New Course Assignment</h4>
            
            <form onSubmit={handleCreateAssignmentSubmit} className="space-y-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Choose Course</label>
                  <select
                    value={formData.courseId}
                    onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                    className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                  >
                    {courses.map(c => (
                      <option key={c.id} value={c.id}>{c.code} - {c.title}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Assignment Title</label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Instructions / Prompts</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-md">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Due Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Total Points</label>
                  <input
                    type="number"
                    min={1}
                    value={formData.totalPoints}
                    onChange={(e) => setFormData({ ...formData, totalPoints: Number(e.target.value) })}
                    className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Passing Ratio (%)</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={formData.passPercentage}
                    onChange={(e) => setFormData({ ...formData, passPercentage: Number(e.target.value) })}
                    className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center gap-sm">
                <input
                  type="checkbox"
                  id="allowLate"
                  checked={formData.allowLateSubmission}
                  onChange={(e) => setFormData({ ...formData, allowLateSubmission: e.target.checked })}
                  className="w-5 h-5 text-tertiary focus:ring-tertiary rounded"
                />
                <label htmlFor="allowLate" className="text-body-sm font-semibold text-slate-700 dark:text-slate-300">
                  Allow late submissions
                </label>
              </div>

              {formData.allowLateSubmission && (
                <div className="p-md bg-slate-50 dark:bg-slate-700/30 rounded-lg animate-in slide-in-from-top-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Late Penalty points / day</label>
                  <input
                    type="number"
                    min={0}
                    value={formData.lateSubmissionPenalty}
                    onChange={(e) => setFormData({ ...formData, lateSubmissionPenalty: Number(e.target.value) })}
                    className="border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-sm px-md text-body-sm focus:outline-none bg-white w-full max-w-xs"
                  />
                </div>
              )}

              <div className="flex justify-end gap-sm pt-sm border-t border-slate-100 dark:border-slate-700">
                <button
                  type="submit"
                  className="bg-tertiary text-white px-lg py-md rounded-lg text-body-sm font-semibold hover:bg-opacity-95"
                >
                  Save & Publish
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Assignments list */}
        {loading ? (
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2xl text-center text-slate-400">
            Loading assignment list...
          </div>
        ) : assignments.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2xl text-center text-slate-400">
            No assignments created. Click "Post Assignment" to start.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
            {assignments.map(a => (
              <div key={a.id} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex justify-between items-start mb-sm">
                    <span className="text-xs font-mono font-bold bg-slate-100 dark:bg-slate-700 px-sm py-[2px] rounded text-slate-500">
                      {a.course_code}
                    </span>
                    <span className="text-xs text-error font-semibold flex items-center gap-[2px]">
                      <span className="material-symbols-outlined text-[16px]">schedule</span>
                      Due: {new Date(a.due_date).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-800 dark:text-white text-base mb-xs line-clamp-1">{a.title}</h4>
                  <p className="text-xs text-on-surface-variant dark:text-slate-400 line-clamp-3 mb-md h-12">
                    {a.description || 'No instruction manual provided.'}
                  </p>
                </div>
                
                <div className="pt-md border-t border-slate-100 dark:border-slate-700/50 flex justify-between items-center text-xs">
                  <div className="space-y-[2px] text-slate-500 dark:text-slate-400">
                    <p>Total Points: <b>{a.total_points}</b></p>
                    <p>Pass Ratio: <b>{a.pass_percentage}%</b></p>
                  </div>
                  <button
                    onClick={() => handleDeleteAssignment(a.id)}
                    className="w-8 h-8 rounded-lg text-slate-400 hover:text-error hover:bg-error/10 flex items-center justify-center transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
