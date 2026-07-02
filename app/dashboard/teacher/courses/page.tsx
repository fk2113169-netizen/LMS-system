'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { db } from '@/lib/db';
import { Course, Module, Lesson, Enrollment } from '@/types';
import { useAuthStore } from '@/store/authStore';

export default function TeacherCoursesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const courseIdParam = searchParams.get('id');
  const teacher = useAuthStore((state) => state.user);

  const [courses, setCourses] = useState<Course[]>([]);
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [lessonsMap, setLessonsMap] = useState<Record<string, Lesson[]>>({});
  const [students, setStudents] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal / Add Form states
  const [showAddModule, setShowAddModule] = useState(false);
  const [showAddLesson, setShowAddLesson] = useState<string | null>(null); // moduleId
  const [newModTitle, setNewModTitle] = useState('');
  const [newModDesc, setNewModDesc] = useState('');
  const [newLesTitle, setNewLesTitle] = useState('');
  const [newLesContent, setNewLesContent] = useState('');
  const [newLesType, setNewLesType] = useState<'video' | 'document' | 'interactive'>('document');
  const [newLesDuration, setNewLesDuration] = useState(30);

  const fetchCourses = async () => {
    if (!teacher) return;
    setLoading(true);
    try {
      const list = await db.getCourses({ teacherId: teacher.id });
      setCourses(list);
      
      if (courseIdParam) {
        const c = await db.getCourseById(courseIdParam);
        setActiveCourse(c);
        if (c) {
          const mods = await db.getModules(c.id);
          setModules(mods);
          
          const map: Record<string, Lesson[]> = {};
          for (const m of mods) {
            const less = await db.getLessons(m.id);
            map[m.id] = less;
          }
          setLessonsMap(map);

          const studentList = await db.getEnrollments(c.id);
          setStudents(studentList);
        }
      } else {
        setActiveCourse(null);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, [teacher, courseIdParam]);

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCourse || !newModTitle) return;

    try {
      const newMod: Module = {
        id: `mod-${Math.floor(Math.random() * 100000)}`,
        course_id: activeCourse.id,
        title: newModTitle,
        description: newModDesc,
        order_number: modules.length + 1,
        status: 'published',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      await db.createModule(newMod);
      setNewModTitle('');
      setNewModDesc('');
      setShowAddModule(false);
      fetchCourses();
    } catch (err) {
      alert('Failed to create module');
    }
  };

  const handleCreateLesson = async (moduleId: string) => {
    if (!newLesTitle) return;

    try {
      const order = (lessonsMap[moduleId] || []).length + 1;
      const newLes: Lesson = {
        id: `les-${Math.floor(Math.random() * 100000)}`,
        module_id: moduleId,
        title: newLesTitle,
        content: newLesContent,
        content_type: newLesType,
        order_number: order,
        duration_minutes: Number(newLesDuration),
        status: 'published',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      await db.createLesson(newLes);
      setNewLesTitle('');
      setNewLesContent('');
      setNewLesDuration(30);
      setNewLesType('document');
      setShowAddLesson(null);
      fetchCourses();
    } catch (err) {
      alert('Failed to create lesson');
    }
  };

  const handleReorderModule = async (moduleId: string, dir: 'up' | 'down') => {
    const idx = modules.findIndex(m => m.id === moduleId);
    if (idx === -1) return;
    const targetIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= modules.length) return;

    // Swap order numbers
    const list = [...modules];
    const temp = list[idx].order_number;
    list[idx].order_number = list[targetIdx].order_number;
    list[targetIdx].order_number = temp;

    try {
      await db.updateModule(list[idx].id, { order_number: list[idx].order_number });
      await db.updateModule(list[targetIdx].id, { order_number: list[targetIdx].order_number });
      fetchCourses();
    } catch (e) {
      alert('Swap failed');
    }
  };

  return (
    <DashboardLayout allowedRole="teacher" title={activeCourse ? `Course: ${activeCourse.code}` : "My Classes"}>
      {loading ? (
        <div className="p-xl text-center text-slate-400">Loading course curriculum...</div>
      ) : !activeCourse ? (
        /* Course Grid List */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
          {courses.map((c) => (
            <div 
              key={c.id} 
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div className="p-lg">
                <span className="text-xs font-mono font-bold bg-slate-100 dark:bg-slate-700 px-sm py-[2px] rounded text-slate-600 dark:text-slate-300">
                  {c.code}
                </span>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mt-sm mb-xs">{c.title}</h3>
                <p className="text-xs text-on-surface-variant dark:text-slate-400 line-clamp-3 mb-md h-12">
                  {c.description}
                </p>
                <div className="text-xs text-slate-500 dark:text-slate-400 space-y-[4px]">
                  <p>Semester credits: <b>{c.credits}</b></p>
                  <p>Enrolled capacity: <b>{c.student_count || 0} / {c.max_students} students</b></p>
                </div>
              </div>
              <div className="p-md bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-700 flex justify-between items-center">
                <button
                  onClick={() => router.push(`/dashboard/teacher/courses?id=${c.id}`)}
                  className="bg-tertiary text-white text-xs font-semibold px-md py-[6px] rounded-lg hover:bg-opacity-95"
                >
                  Manage Curriculum
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Detailed Course management layout */
        <div className="space-y-lg">
          {/* Header section back button */}
          <button
            onClick={() => router.push('/dashboard/teacher/courses')}
            className="flex items-center gap-xs text-xs text-on-surface-variant hover:text-slate-800 dark:hover:text-white font-semibold mb-sm"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            Back to Course list
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
            {/* Left 2 cols - Modules & lessons builder */}
            <div className="lg:col-span-2 space-y-md">
              <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm">
                <div className="flex justify-between items-center mb-md border-b border-slate-100 dark:border-slate-700/50 pb-sm">
                  <h3 className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-xs">Curriculum Modules</h3>
                  <button
                    onClick={() => setShowAddModule(true)}
                    className="flex items-center gap-xs bg-tertiary text-white text-xs px-md py-[6px] rounded-lg font-semibold hover:bg-opacity-95"
                  >
                    <span className="material-symbols-outlined text-[16px]">add</span>
                    Add Module
                  </button>
                </div>

                {/* Modules list */}
                {modules.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-lg">No syllabus modules defined. Click Add Module to begin.</p>
                ) : (
                  <div className="space-y-md">
                    {modules.map((m, mIdx) => (
                      <div key={m.id} className="border border-slate-100 dark:border-slate-700 rounded-lg p-md bg-slate-50/50 dark:bg-slate-900/30">
                        <div className="flex justify-between items-center mb-sm">
                          <div>
                            <h4 className="text-body-sm font-bold text-slate-800 dark:text-white">{m.title}</h4>
                            {m.description && <p className="text-xs text-slate-400 mt-[2px]">{m.description}</p>}
                          </div>
                          
                          {/* Reordering indicators */}
                          <div className="flex items-center gap-xs">
                            <button 
                              disabled={mIdx === 0}
                              onClick={() => handleReorderModule(m.id, 'up')}
                              className="w-6 h-6 text-slate-400 hover:text-slate-600 disabled:opacity-30"
                            >
                              <span className="material-symbols-outlined text-[18px]">keyboard_arrow_up</span>
                            </button>
                            <button 
                              disabled={mIdx === modules.length - 1}
                              onClick={() => handleReorderModule(m.id, 'down')}
                              className="w-6 h-6 text-slate-400 hover:text-slate-600 disabled:opacity-30"
                            >
                              <span className="material-symbols-outlined text-[18px]">keyboard_arrow_down</span>
                            </button>
                          </div>
                        </div>

                        {/* Lessons in module */}
                        <div className="pl-md border-l-2 border-slate-200 dark:border-slate-700 space-y-sm my-md">
                          {(lessonsMap[m.id] || []).map((l) => (
                            <div key={l.id} className="flex justify-between items-center text-xs py-sm border-b border-slate-100 dark:border-slate-800 last:border-none last:pb-0">
                              <div className="flex items-center gap-sm">
                                <span className="material-symbols-outlined text-[18px] text-slate-400">
                                  {l.content_type === 'video' ? 'play_circle' : 'article'}
                                </span>
                                <div>
                                  <span className="font-semibold text-slate-700 dark:text-slate-200">{l.title}</span>
                                  <span className="text-[10px] text-slate-400 block">{l.duration_minutes} minutes • {l.content_type}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Add Lesson action */}
                        {showAddLesson === m.id ? (
                          <div className="mt-sm p-sm bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-lg space-y-sm animate-in slide-in-from-top-1">
                            <input 
                              type="text" 
                              placeholder="Lesson Title"
                              value={newLesTitle}
                              onChange={(e) => setNewLesTitle(e.target.value)}
                              className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-sm px-md text-xs focus:outline-none"
                            />
                            <textarea 
                              placeholder="Content description/body"
                              value={newLesContent}
                              onChange={(e) => setNewLesContent(e.target.value)}
                              rows={2}
                              className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-sm px-md text-xs focus:outline-none resize-none"
                            />
                            <div className="grid grid-cols-2 gap-sm">
                              <select
                                value={newLesType}
                                onChange={(e) => setNewLesType(e.target.value as any)}
                                className="border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-sm px-md text-xs focus:outline-none"
                              >
                                <option value="document">Document</option>
                                <option value="video">Video</option>
                                <option value="interactive">Interactive</option>
                              </select>
                              <input 
                                type="number" 
                                placeholder="Minutes"
                                value={newLesDuration}
                                onChange={(e) => setNewLesDuration(Number(e.target.value))}
                                className="border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-sm px-md text-xs focus:outline-none"
                              />
                            </div>
                            <div className="flex justify-end gap-sm text-xs">
                              <button onClick={() => setShowAddLesson(null)} className="text-slate-400 hover:text-slate-600">Cancel</button>
                              <button onClick={() => handleCreateLesson(m.id)} className="bg-tertiary text-white px-md py-[4px] rounded font-semibold">Save Lesson</button>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => setShowAddLesson(m.id)}
                            className="text-xs text-tertiary font-semibold hover:underline flex items-center gap-[4px] mt-xs"
                          >
                            <span className="material-symbols-outlined text-[16px]">add_circle</span>
                            <span>Add Lesson Item</span>
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right 1 col - Students roster info */}
            <div className="space-y-lg">
              <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm">
                <h3 className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-xs mb-md border-b border-slate-100 dark:border-slate-700/50 pb-sm">
                  Class Roster ({students.length})
                </h3>
                {students.length === 0 ? (
                  <p className="text-xs text-slate-400 py-sm">No students currently enrolled.</p>
                ) : (
                  <div className="space-y-sm max-h-96 overflow-y-auto pr-xs">
                    {students.map((s) => (
                      <div key={s.id} className="flex justify-between items-center text-xs pb-xs border-b border-slate-50 dark:border-slate-800/40 last:border-none last:pb-0">
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-white">{s.student_name}</p>
                          <span className="text-[10px] text-slate-400 block font-mono uppercase">{s.student_id_code}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                            {s.attendance_percentage || 0}% Att.
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Module Modal */}
      {showAddModule && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-md">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-lg border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-bold text-slate-800 dark:text-white">Add Curriculum Module</h3>
              <button 
                onClick={() => setShowAddModule(false)}
                className="w-8 h-8 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg flex items-center justify-center"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <form onSubmit={handleCreateModule} className="p-lg space-y-md">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Module Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Module 1: Introduction"
                  value={newModTitle}
                  onChange={(e) => setNewModTitle(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Description</label>
                <textarea
                  value={newModDesc}
                  onChange={(e) => setNewModDesc(e.target.value)}
                  rows={2}
                  className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none resize-none"
                />
              </div>

              <div className="flex justify-end gap-sm pt-sm border-t border-slate-100 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setShowAddModule(false)}
                  className="px-lg py-md text-slate-500 hover:bg-slate-100 rounded-lg text-body-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-tertiary text-white px-lg py-md rounded-lg text-body-sm font-semibold hover:bg-opacity-95"
                >
                  Create Module
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
