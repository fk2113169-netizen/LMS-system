'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { db } from '@/lib/db';
import { Course, Enrollment, AttendanceStatus } from '@/types';
import { useAuthStore } from '@/store/authStore';

export default function TeacherStudentsPage() {
  const teacher = useAuthStore((state) => state.user);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [students, setStudents] = useState<Enrollment[]>([]);
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, AttendanceStatus>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!teacher) return;
    const fetchTeacherCourses = async () => {
      try {
        const list = await db.getCourses({ teacherId: teacher.id });
        setCourses(list);
        if (list.length > 0) {
          setSelectedCourseId(list[0].id);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchTeacherCourses();
  }, [teacher]);

  useEffect(() => {
    if (!selectedCourseId) return;
    const fetchStudentsAndAttendance = async () => {
      setLoading(true);
      try {
        const roster = await db.getEnrollments(selectedCourseId);
        setStudents(roster);
        
        // Fetch existing attendance records
        const records = await db.getAttendance(selectedCourseId, attendanceDate);
        const map: Record<string, AttendanceStatus> = {};
        
        // Default everyone to present
        roster.forEach(r => {
          map[r.student_id] = 'present';
        });

        // Overlay existing
        records.forEach(rec => {
          map[rec.student_id] = rec.status;
        });

        setAttendanceMap(map);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchStudentsAndAttendance();
  }, [selectedCourseId, attendanceDate]);

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setAttendanceMap(prev => ({
      ...prev,
      [studentId]: status
    }));
  };

  const handleSaveAttendance = async () => {
    if (!teacher || !selectedCourseId) return;
    setSaving(true);
    try {
      const records = students.map(s => ({
        id: `att-${Math.floor(Math.random() * 1000000)}`,
        course_id: selectedCourseId,
        student_id: s.student_id,
        date: attendanceDate,
        status: attendanceMap[s.student_id] || 'absent',
        marked_by: teacher.id,
        marked_at: new Date().toISOString(),
      }));

      await db.markAttendance(records);
      alert('Attendance registry successfully logged.');
    } catch (e) {
      alert('Failed to log attendance.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout allowedRole="teacher" title="Roster Attendance">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm space-y-lg">
        {/* Selection filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-md items-end">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Select Course</label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
            >
              {courses.map(c => (
                <option key={c.id} value={c.id}>{c.code} - {c.title}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Roster Date</label>
            <input
              type="date"
              value={attendanceDate}
              onChange={(e) => setAttendanceDate(e.target.value)}
              className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
            />
          </div>

          <div>
            <button
              onClick={handleSaveAttendance}
              disabled={saving || students.length === 0}
              className="w-full bg-tertiary text-white py-md rounded-lg font-semibold hover:bg-opacity-95 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
        </div>

        {/* Student list */}
        {loading ? (
          <div className="text-center py-lg text-slate-400">Loading student roster...</div>
        ) : students.length === 0 ? (
          <div className="text-center py-lg text-slate-400">No students enrolled in this course.</div>
        ) : (
          <div className="border border-slate-100 dark:border-slate-700 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <th className="p-md">Student</th>
                  <th className="p-md">Identity</th>
                  <th className="p-md text-right">Attendance Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700 text-body-sm">
                {students.map(s => (
                  <tr key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/10">
                    <td className="p-md font-semibold text-slate-800 dark:text-white">{s.student_name}</td>
                    <td className="p-md font-mono text-xs uppercase text-slate-400">{s.student_id_code}</td>
                    <td className="p-md text-right">
                      <div className="inline-flex rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 text-xs font-semibold">
                        {(['present', 'absent', 'late', 'excused'] as AttendanceStatus[]).map(status => {
                          const isSelected = attendanceMap[s.student_id] === status;
                          const activeColors = 
                            status === 'present' ? 'bg-green-600 text-white' :
                            status === 'absent' ? 'bg-red-600 text-white' :
                            status === 'late' ? 'bg-amber-500 text-white' : 'bg-slate-500 text-white';
                          
                          return (
                            <button
                              key={status}
                              onClick={() => handleStatusChange(s.student_id, status)}
                              className={`px-md py-md border-r last:border-r-0 border-slate-200 dark:border-slate-700 uppercase tracking-wider ${
                                isSelected ? activeColors : 'bg-white dark:bg-slate-800 text-slate-500 hover:bg-slate-50'
                              }`}
                            >
                              {status}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
