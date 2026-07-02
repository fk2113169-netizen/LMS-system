'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { db } from '@/lib/db';
import { Course, Assignment, Submission } from '@/types';
import { useAuthStore } from '@/store/authStore';

export default function StudentAssignmentsPage() {
  const student = useAuthStore((state) => state.user);
  const [courses, setCourses] = useState<Course[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Selection/Submission states
  const [activeAsg, setActiveAsg] = useState<Assignment | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'submitted' | 'graded'>('all');
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [uploadFileName, setUploadFileName] = useState('');
  const [submittingFile, setSubmittingFile] = useState(false);

  const fetchData = async () => {
    if (!student) return;
    setLoading(true);
    try {
      const courseList = await db.getCourses({ studentId: student.id });
      setCourses(courseList);

      const asgList = await db.getAssignments();
      const enrolledCourseIds = courseList.map(c => c.id);
      setAssignments(asgList.filter(a => enrolledCourseIds.includes(a.course_id)));

      const subList = await db.getStudentSubmissions(student.id);
      setSubmissions(subList);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [student]);

  const getSubStatus = (asgId: string) => {
    const sub = submissions.find(s => s.assignment_id === asgId);
    if (!sub) return { label: 'Pending', color: 'bg-amber-100 text-amber-700' };
    if (sub.status === 'graded') return { label: 'Graded', color: 'bg-green-100 text-green-700' };
    return { label: 'Submitted', color: 'bg-cyan-100 text-cyan-700' };
  };

  const handleFileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeAsg || !uploadFileName || !student) return;
    setSubmittingFile(true);

    try {
      const newSub: Submission = {
        id: `sub-${Math.floor(Math.random() * 100000)}`,
        assignment_id: activeAsg.id,
        student_id: student.id,
        file_url: uploadFileName,
        submission_date: new Date().toISOString(),
        status: 'submitted',
      };

      await db.submitAssignment(newSub);
      setShowSubmitModal(false);
      setUploadFileName('');
      setActiveAsg(null);
      fetchData();
      alert('Your file submission has been successfully uploaded.');
    } catch (err) {
      alert('Upload failed');
    } finally {
      setSubmittingFile(false);
    }
  };

  const filteredAsgs = assignments.filter(a => {
    const sub = submissions.find(s => s.assignment_id === a.id);
    if (filter === 'pending') return !sub;
    if (filter === 'submitted') return sub && sub.status === 'submitted';
    if (filter === 'graded') return sub && sub.status === 'graded';
    return true;
  });

  return (
    <DashboardLayout allowedRole="student" title="Assignments">
      {loading ? (
        <div className="text-center py-lg text-slate-400">Loading assignments...</div>
      ) : activeAsg ? (
        /* Detailed instructions view */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
          <div className="lg:col-span-3">
            <button
              onClick={() => setActiveAsg(null)}
              className="flex items-center gap-xs text-xs font-semibold text-slate-500 hover:text-slate-700"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              Back to Assignments list
            </button>
          </div>

          <div className="lg:col-span-2 space-y-md">
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase">{activeAsg.course_code}</span>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white mt-sm">{activeAsg.title}</h3>
              <p className="text-xs text-error font-semibold flex items-center gap-[2px] mt-xs">
                <span className="material-symbols-outlined text-[16px]">schedule</span>
                Due Date: {new Date(activeAsg.due_date).toLocaleString()}
              </p>

              <div className="mt-lg pt-md border-t border-slate-100 dark:border-slate-700/50">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Task Instructions</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {activeAsg.description || 'No instructions provided.'}
                </p>
              </div>
            </div>
          </div>

          {/* Submission and grade status sidebar */}
          <div className="space-y-lg">
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm">
              <h4 className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-xs mb-md border-b border-slate-100 dark:border-slate-700/50 pb-sm">
                Your Submission
              </h4>

              {(() => {
                const sub = submissions.find(s => s.assignment_id === activeAsg.id);
                if (!sub) {
                  return (
                    <button
                      onClick={() => setShowSubmitModal(true)}
                      className="w-full bg-[#8B5CF6] text-white py-md rounded-lg font-semibold hover:bg-opacity-95 text-xs flex items-center justify-center gap-xs"
                    >
                      <span className="material-symbols-outlined text-[18px]">upload</span>
                      Upload Assignment
                    </button>
                  );
                }

                return (
                  <div className="space-y-md text-xs">
                    <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-700 p-md rounded border border-slate-100 dark:border-slate-600">
                      <div>
                        <span className="text-[10px] text-slate-400 uppercase">Uploaded Document</span>
                        <p className="font-semibold text-slate-800 dark:text-white mt-[2px]">{sub.file_url}</p>
                      </div>
                      <span className="material-symbols-outlined text-green-600">check_circle</span>
                    </div>

                    {sub.status === 'graded' ? (
                      <div className="p-md bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800/40 rounded-lg space-y-xs">
                        <span className="font-bold text-green-700 dark:text-green-400">Score: {sub.points_earned} / {activeAsg.total_points}</span>
                        {sub.feedback && (
                          <div className="mt-sm">
                            <span className="text-[10px] text-slate-400 block">Instructor Feedback:</span>
                            <p className="text-on-surface-variant dark:text-slate-300 mt-[2px] leading-relaxed">{sub.feedback}</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="p-md bg-cyan-50 dark:bg-cyan-950/20 border border-cyan-200 rounded-lg text-cyan-700 text-center font-semibold">
                        Awaiting Instructor Review
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      ) : (
        /* List of student assignments */
        <div className="space-y-lg">
          {/* Status filters */}
          <div className="flex bg-white dark:bg-slate-800 p-sm rounded-xl border border-slate-200 dark:border-slate-700 gap-xs w-fit text-xs font-semibold">
            {(['all', 'pending', 'submitted', 'graded'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-lg py-md rounded-lg uppercase tracking-wider transition-colors ${
                  filter === f 
                    ? 'bg-purple-100 text-student-accent dark:bg-purple-950/30' 
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          {filteredAsgs.length === 0 ? (
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2xl text-center text-slate-400">
              No assignments found in this section.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-lg">
              {filteredAsgs.map(a => {
                const subMeta = getSubStatus(a.id);
                return (
                  <div key={a.id} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg flex flex-col justify-between shadow-sm">
                    <div>
                      <div className="flex justify-between items-start mb-sm">
                        <span className="text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-700 px-sm py-[2px] rounded text-slate-500">
                          {a.course_code}
                        </span>
                        <span className={`px-sm py-[2px] rounded-full text-[10px] font-bold uppercase ${subMeta.color}`}>
                          {subMeta.label}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-800 dark:text-white text-base mb-xs line-clamp-1">{a.title}</h4>
                      <p className="text-xs text-on-surface-variant dark:text-slate-400 line-clamp-3 mb-md h-12">
                        {a.description || 'No description manual available.'}
                      </p>
                    </div>

                    <div className="pt-md border-t border-slate-100 dark:border-slate-700/50 flex justify-between items-center text-xs">
                      <div className="text-slate-400 space-y-[2px]">
                        <p>Total Points: <b className="text-slate-600 dark:text-slate-200">{a.total_points}</b></p>
                        <p>Due: <b className="text-error">{new Date(a.due_date).toLocaleDateString()}</b></p>
                      </div>
                      <button
                        onClick={() => setActiveAsg(a)}
                        className="bg-purple-50 text-student-accent px-md py-[6px] rounded-lg font-semibold hover:bg-[#8B5CF6]/15"
                      >
                        Open Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Upload Modal */}
      {showSubmitModal && activeAsg && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-md">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-lg border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-bold text-slate-800 dark:text-white text-sm">Upload Submission Document</h3>
              <button 
                onClick={() => { setShowSubmitModal(false); setUploadFileName(''); }}
                className="w-8 h-8 text-slate-400 hover:text-slate-600 rounded-lg flex items-center justify-center"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <form onSubmit={handleFileSubmit} className="p-lg space-y-md">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Select Submission File</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. typography_scale_draft.pdf"
                  value={uploadFileName}
                  onChange={(e) => setUploadFileName(e.target.value)}
                  className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-sm pt-sm border-t border-slate-100 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => { setShowSubmitModal(false); setUploadFileName(''); }}
                  className="px-lg py-md text-slate-500 hover:bg-slate-100 rounded-lg text-body-sm font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingFile || !uploadFileName}
                  className="bg-student-accent text-white px-lg py-md rounded-lg text-body-sm font-semibold hover:bg-opacity-95 disabled:opacity-50"
                >
                  {submittingFile ? 'Submitting...' : 'Upload File'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
