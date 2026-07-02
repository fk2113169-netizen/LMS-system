'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { db } from '@/lib/db';
import { Assignment, Submission } from '@/types';
import { useAuthStore } from '@/store/authStore';

export default function TeacherGradingPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const subIdParam = searchParams.get('id');
  const teacher = useAuthStore((state) => state.user);

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [selectedAsgId, setSelectedAsgId] = useState('');
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [activeSub, setActiveSub] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Form states
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState('');

  const fetchInitialData = async () => {
    if (!teacher) return;
    setLoading(true);
    try {
      const courseList = await db.getCourses({ teacherId: teacher.id });
      const teacherCourseIds = courseList.map(c => c.id);
      
      const asgList = await db.getAssignments();
      const teacherAsgs = asgList.filter(a => teacherCourseIds.includes(a.course_id));
      setAssignments(teacherAsgs);

      if (subIdParam) {
        // Deep linking direct submission grading
        const subs = await db.getStudentSubmissions(''); // get all or query specific
        // We will fetch from all submissions
        const allSubs = await Promise.all(
          teacherAsgs.map(a => db.getSubmissionsByAssignment(a.id))
        );
        const flatSubs = allSubs.flat();
        const targetSub = flatSubs.find(s => s.id === subIdParam);
        
        if (targetSub) {
          const asg = teacherAsgs.find(a => a.id === targetSub.assignment_id);
          setActiveSub({
            ...targetSub,
            assignment_title: asg?.title,
            assignment_total_points: asg?.total_points
          });
          setScore(targetSub.points_earned || 0);
          setFeedback(targetSub.feedback || '');
        }
      } else if (teacherAsgs.length > 0) {
        setSelectedAsgId(teacherAsgs[0].id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, [teacher, subIdParam]);

  // Fetch submissions when active assignment changes
  useEffect(() => {
    if (!selectedAsgId || subIdParam) return;
    const fetchSubmissions = async () => {
      setLoading(true);
      try {
        const list = await db.getSubmissionsByAssignment(selectedAsgId);
        setSubmissions(list);
        setActiveSub(null);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchSubmissions();
  }, [selectedAsgId, subIdParam]);

  const handleSelectSubmission = (sub: Submission) => {
    const asg = assignments.find(a => a.id === sub.assignment_id);
    setActiveSub({
      ...sub,
      assignment_title: asg?.title,
      assignment_total_points: asg?.total_points
    });
    setScore(sub.points_earned || 0);
    setFeedback(sub.feedback || '');
  };

  const handleGradeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSub || !teacher) return;

    try {
      await db.gradeSubmission(activeSub.id, Number(score), feedback, teacher.id);
      alert('Grade successfully logged in gradebook.');
      setActiveSub(null);
      
      if (subIdParam) {
        router.push('/dashboard/teacher/grading');
      } else {
        fetchInitialData();
      }
    } catch (e) {
      alert('Grading failed');
    }
  };

  return (
    <DashboardLayout allowedRole="teacher" title="Grading Hub">
      {loading ? (
        <div className="text-center py-lg text-slate-400">Loading student submissions...</div>
      ) : activeSub ? (
        /* Grading input details */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
          {/* Back Action */}
          <div className="lg:col-span-3">
            <button
              onClick={() => {
                if (subIdParam) {
                  router.push('/dashboard/teacher/grading');
                } else {
                  setActiveSub(null);
                }
              }}
              className="flex items-center gap-xs text-xs font-semibold text-slate-500 hover:text-slate-700"
            >
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              Back to Submissions
            </button>
          </div>

          {/* Submission content details */}
          <div className="lg:col-span-2 space-y-md">
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Evaluation portal</span>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white mt-sm">{activeSub.student_name}</h3>
              <p className="text-xs text-slate-400 font-mono mt-[2px]">{activeSub.student_id_code}</p>

              <div className="mt-lg p-md bg-slate-50 dark:bg-slate-700/30 rounded-lg border border-slate-100 dark:border-slate-700/50">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Assignment File</h4>
                <div className="flex items-center justify-between text-xs mt-sm bg-white dark:bg-slate-800 p-sm rounded border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-xs">
                    <span className="material-symbols-outlined text-[20px] text-tertiary">article</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-200">{activeSub.file_url || 'uploaded_document.pdf'}</span>
                  </div>
                  <a 
                    href="#" 
                    onClick={(e) => { e.preventDefault(); alert('Downloading mock file attachment...'); }}
                    className="text-tertiary hover:underline font-semibold"
                  >
                    Open Document
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Grading Feedback Form */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm">
            <h3 className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-xs mb-md border-b border-slate-100 dark:border-slate-700/50 pb-sm">
              Submit Rubric Evaluation
            </h3>

            <form onSubmit={handleGradeSubmit} className="space-y-md">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">
                  Score (Max: {activeSub.assignment_total_points || 100})
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  max={activeSub.assignment_total_points || 100}
                  value={score}
                  onChange={(e) => setScore(Number(e.target.value))}
                  className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Feedback</label>
                <textarea
                  required
                  rows={4}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Provide qualitative feedback..."
                  className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-tertiary text-white py-md rounded-lg font-semibold hover:bg-opacity-95 text-xs"
              >
                Log Rubric Grade
              </button>
            </form>
          </div>
        </div>
      ) : (
        /* Standard list of assignment submissions */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-lg">
          {/* Assignment selectors */}
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm h-fit">
            <h3 className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-xs mb-md border-b border-slate-100 dark:border-slate-700/50 pb-sm">
              Home Work Listings
            </h3>
            {assignments.length === 0 ? (
              <p className="text-xs text-slate-400 py-sm">No homework active.</p>
            ) : (
              <div className="space-y-xs">
                {assignments.map(a => (
                  <button
                    key={a.id}
                    onClick={() => setSelectedAsgId(a.id)}
                    className={`w-full text-left p-sm text-xs rounded-lg transition-colors font-semibold ${
                      selectedAsgId === a.id 
                        ? 'bg-cyan-50 dark:bg-cyan-950/20 text-tertiary' 
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className="block text-[9px] text-slate-400 uppercase font-bold">{a.course_code}</span>
                    <span className="line-clamp-1 mt-[2px]">{a.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Submissions table */}
          <div className="lg:col-span-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
            {submissions.length === 0 ? (
              <div className="p-xl text-center text-slate-400">No submissions uploaded for this task yet.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-500 uppercase tracking-wider">
                      <th className="p-md">Student</th>
                      <th className="p-md">Sub Date</th>
                      <th className="p-md">Grading State</th>
                      <th className="p-md">Points</th>
                      <th className="p-md text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700 text-body-sm">
                    {submissions.map(s => (
                      <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/10">
                        <td className="p-md">
                          <p className="font-semibold text-slate-800 dark:text-white">{s.student_name}</p>
                          <span className="text-[10px] text-slate-400 uppercase font-mono">{s.student_id_code}</span>
                        </td>
                        <td className="p-md text-slate-500 dark:text-slate-400 text-xs">
                          {new Date(s.submission_date).toLocaleDateString()}
                        </td>
                        <td className="p-md">
                          <span className={`px-sm py-[2px] rounded-full text-[10px] font-bold uppercase ${
                            s.status === 'graded' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                          }`}>
                            {s.status}
                          </span>
                        </td>
                        <td className="p-md font-mono text-xs font-bold text-slate-800 dark:text-white">
                          {s.points_earned !== undefined ? `${s.points_earned} pts` : 'Pending'}
                        </td>
                        <td className="p-md text-right">
                          <button
                            onClick={() => handleSelectSubmission(s)}
                            className="bg-tertiary text-white text-xs font-semibold px-md py-[4px] rounded-lg hover:bg-opacity-95"
                          >
                            Grade Work
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
