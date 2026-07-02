'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { db } from '@/lib/db';
import { Course, Teacher } from '@/types';
import { useAuthStore } from '@/store/authStore';

export default function AdminCoursesPage() {
  const adminUser = useAuthStore((state) => state.user);
  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Form Field Values
  const [formData, setFormData] = useState({
    code: '',
    title: '',
    description: '',
    teacherId: '',
    credits: 3,
    maxStudents: 30,
    startDate: '',
    endDate: '',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const coursesList = await db.getCourses();
      const teachersList = await db.getTeachers();
      setCourses(coursesList);
      setTeachers(teachersList);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddCourseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code || !formData.title || !formData.teacherId) return;

    try {
      const newCourse: Course = {
        id: `course-${Math.floor(Math.random() * 100000)}`,
        code: formData.code,
        title: formData.title,
        description: formData.description,
        teacher_id: formData.teacherId,
        credits: Number(formData.credits),
        max_students: Number(formData.maxStudents),
        status: 'draft',
        start_date: formData.startDate,
        end_date: formData.endDate,
        created_by: adminUser?.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      await db.createCourse(newCourse);

      // Audit Log
      if (adminUser) {
        await db.writeAuditLog({
          admin_id: adminUser.id,
          action: 'CREATE_COURSE',
          entity_type: 'course',
          entity_id: newCourse.id,
          new_values: { code: formData.code, title: formData.title },
        });
      }

      setFormData({
        code: '',
        title: '',
        description: '',
        teacherId: '',
        credits: 3,
        maxStudents: 30,
        startDate: '',
        endDate: '',
      });
      setShowAddModal(false);
      fetchData();
    } catch (err) {
      alert('Failed to construct course');
    }
  };

  const handlePublishCourse = async (courseId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'draft' ? 'active' : 'draft';
    try {
      await db.updateCourse(courseId, { status: nextStatus as any });
      if (adminUser) {
        await db.writeAuditLog({
          admin_id: adminUser.id,
          action: 'UPDATE_COURSE_STATUS',
          entity_type: 'course',
          entity_id: courseId,
          new_values: { status: nextStatus },
        });
      }
      fetchData();
    } catch (e) {
      alert('Status update failed');
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    if (!confirm('Are you sure you want to delete this course? All modules, lessons, and assignments will be archived.')) return;
    try {
      await db.deleteCourse(courseId);
      if (adminUser) {
        await db.writeAuditLog({
          admin_id: adminUser.id,
          action: 'DELETE_COURSE',
          entity_type: 'course',
          entity_id: courseId,
        });
      }
      fetchData();
    } catch (e) {
      alert('Delete failed');
    }
  };

  const filteredCourses = courses.filter(c => {
    const matchesStatus = filterStatus === 'all' || c.status === filterStatus;
    const matchesSearch = c.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          c.code.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <DashboardLayout allowedRole="admin" title="Course Management">
      {/* Filters & creation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-md mb-lg bg-white dark:bg-slate-800 p-md border border-slate-200 dark:border-slate-700 rounded-xl">
        <div className="flex items-center gap-sm flex-grow max-w-md">
          <div className="relative w-full">
            <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">
              search
            </span>
            <input
              type="text"
              placeholder="Search by code or title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-xl pr-md py-md border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white py-md px-md rounded-lg text-body-sm focus:outline-none"
          >
            <option value="all">All States</option>
            <option value="active">Active</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-xs bg-primary text-white px-lg py-md rounded-lg text-body-sm font-semibold hover:bg-opacity-95 active:scale-[0.98] transition-all"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          Create Course
        </button>
      </div>

      {/* Courses grid */}
      {loading ? (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2xl text-center text-slate-400">
          Loading course catalog...
        </div>
      ) : filteredCourses.length === 0 ? (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2xl text-center text-slate-400">
          No courses match current criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
          {filteredCourses.map((c) => (
            <div 
              key={c.id} 
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div className="p-lg">
                <div className="flex justify-between items-start mb-sm">
                  <span className="text-xs font-mono font-bold bg-slate-100 dark:bg-slate-700 px-sm py-[2px] rounded text-slate-600 dark:text-slate-300">
                    {c.code}
                  </span>
                  <span className={`px-sm py-[2px] rounded-full text-[10px] font-bold uppercase ${
                    c.status === 'active' ? 'bg-green-100 text-green-700' :
                    c.status === 'draft' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                  }`}>
                    {c.status}
                  </span>
                </div>
                <h4 className="text-base font-bold text-slate-800 dark:text-white mb-xs line-clamp-1">{c.title}</h4>
                <p className="text-xs text-on-surface-variant dark:text-slate-400 line-clamp-3 mb-md h-12">
                  {c.description || 'No description configured.'}
                </p>
                <div className="space-y-xs text-xs text-slate-500 dark:text-slate-300 border-t border-slate-100 dark:border-slate-700/50 pt-md">
                  <div className="flex justify-between">
                    <span>Instructor:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{c.teacher_name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Credits:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{c.credits} Semester Units</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Enrollment:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {c.student_count || 0} / {c.max_students} Students
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-lg py-md bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-700/50 flex justify-between items-center">
                <button
                  onClick={() => handlePublishCourse(c.id, c.status)}
                  className={`text-xs font-semibold px-md py-[6px] rounded-lg transition-colors ${
                    c.status === 'draft' 
                      ? 'bg-green-600 text-white hover:bg-green-700' 
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-white hover:bg-slate-300'
                  }`}
                >
                  {c.status === 'draft' ? 'Activate Course' : 'Move to Draft'}
                </button>

                <button
                  onClick={() => handleDeleteCourse(c.id)}
                  className="w-8 h-8 rounded-lg text-slate-400 hover:text-error hover:bg-error/10 flex items-center justify-center transition-colors"
                  title="Archive/Delete Course"
                >
                  <span className="material-symbols-outlined text-[18px]">delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Course Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-md">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-lg border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-bold text-slate-800 dark:text-white">Create New Course</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg flex items-center justify-center"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <form onSubmit={handleAddCourseSubmit} className="p-lg space-y-md">
              <div className="grid grid-cols-3 gap-md">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Course Code</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CS101"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                    className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Course Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Intro to Programming"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={2}
                  className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-md">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Assign Faculty</label>
                  <select
                    required
                    value={formData.teacherId}
                    onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
                    className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                  >
                    <option value="">Choose Instructor...</option>
                    {teachers.map((t: any) => (
                      <option key={t.id} value={t.id}>
                        {t.full_name} ({t.department})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-xs">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Credits</label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={10}
                      value={formData.credits}
                      onChange={(e) => setFormData({ ...formData, credits: Number(e.target.value) })}
                      className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Max Students</label>
                    <input
                      type="number"
                      required
                      min={10}
                      value={formData.maxStudents}
                      onChange={(e) => setFormData({ ...formData, maxStudents: Number(e.target.value) })}
                      className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-md">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Start Date</label>
                  <input
                    type="date"
                    required
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">End Date</label>
                  <input
                    type="date"
                    required
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-sm pt-sm border-t border-slate-100 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-lg py-md text-slate-500 hover:bg-slate-100 rounded-lg text-body-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-primary text-white px-lg py-md rounded-lg text-body-sm font-semibold hover:bg-opacity-95"
                >
                  Draft Course
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
