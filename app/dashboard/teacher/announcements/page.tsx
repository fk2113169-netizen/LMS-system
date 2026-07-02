'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { db } from '@/lib/db';
import { Course, Announcement } from '@/types';
import { useAuthStore } from '@/store/authStore';

export default function TeacherAnnouncementsPage() {
  const teacher = useAuthStore((state) => state.user);
  const [courses, setCourses] = useState<Course[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  // Form values
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    courseId: '',
    priority: 'normal' as any,
  });

  const fetchData = async () => {
    if (!teacher) return;
    setLoading(true);
    try {
      const courseList = await db.getCourses({ teacherId: teacher.id });
      setCourses(courseList);
      
      const list = await db.getAnnouncements();
      // Filter ones created by this teacher
      setAnnouncements(list.filter(a => a.created_by === teacher.id));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [teacher]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.content || !teacher) return;

    try {
      const newAnn: Announcement = {
        id: `ann-${Math.floor(Math.random() * 100000)}`,
        course_id: formData.courseId || undefined,
        created_by: teacher.id,
        title: formData.title,
        content: formData.content,
        priority: formData.priority,
        published_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      await db.createAnnouncement(newAnn);
      setShowForm(false);
      setFormData({
        title: '',
        content: '',
        courseId: '',
        priority: 'normal',
      });
      fetchData();
    } catch (e) {
      alert('Failed to post announcement');
    }
  };

  return (
    <DashboardLayout allowedRole="teacher" title="Announcements">
      <div className="space-y-lg">
        <div className="flex justify-between items-center mb-md">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Platform Broadcasts</h3>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-xs bg-tertiary text-white px-lg py-md rounded-lg text-body-sm font-semibold hover:bg-opacity-95"
          >
            <span className="material-symbols-outlined">{showForm ? 'close' : 'add'}</span>
            {showForm ? 'Close Composer' : 'Write Broadcast'}
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm space-y-md animate-in slide-in-from-top-2">
            <h4 className="font-bold text-slate-800 dark:text-white text-sm">Compose Roster Broadcast</h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Broadcast Channel</label>
                <select
                  value={formData.courseId}
                  onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                  className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                >
                  <option value="">Institution-Wide (All students)</option>
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.code} - {c.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Priority</label>
                <select
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value as any })}
                  className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Headline</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Content Text</label>
              <textarea
                required
                rows={3}
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none resize-none"
              />
            </div>

            <div className="flex justify-end pt-sm border-t border-slate-100 dark:border-slate-700">
              <button
                type="submit"
                className="bg-tertiary text-white px-lg py-md rounded-lg text-body-sm font-semibold hover:bg-opacity-95"
              >
                Broadcast Announcement
              </button>
            </div>
          </form>
        )}

        {/* Historical list */}
        {loading ? (
          <div className="text-center py-lg text-slate-400">Loading broadcasts...</div>
        ) : announcements.length === 0 ? (
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2xl text-center text-slate-400">
            No broadcasts posted. Write one to publish.
          </div>
        ) : (
          <div className="space-y-md">
            {announcements.map(a => (
              <div key={a.id} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm">
                <div className="flex justify-between items-start mb-sm">
                  <div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">
                      {a.course_code ? `Course: ${a.course_code}` : 'System-Wide'}
                    </span>
                    <h4 className="font-bold text-slate-800 dark:text-white text-base mt-[2px]">{a.title}</h4>
                  </div>
                  <span className={`px-sm py-[2px] rounded-full text-[10px] font-bold uppercase ${
                    a.priority === 'urgent' ? 'bg-red-100 text-red-700' :
                    a.priority === 'high' ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {a.priority}
                  </span>
                </div>
                <p className="text-body-sm text-slate-600 dark:text-slate-300 mt-md leading-relaxed whitespace-pre-line">{a.content}</p>
                <div className="text-[10px] text-slate-400 mt-md pt-sm border-t border-slate-100 dark:border-slate-800/40">
                  Published on: {new Date(a.published_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
