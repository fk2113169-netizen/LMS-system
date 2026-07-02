'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { db } from '@/lib/db';
import { Student } from '@/types';
import { useAuthStore } from '@/store/authStore';

export default function StudentProfilePage() {
  const user = useAuthStore((state) => state.user);
  const [profile, setProfile] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Form states
  const [bio, setBio] = useState('');
  const [address, setAddress] = useState('');
  const [visualPref, setVisualPref] = useState(false);
  const [auditoryPref, setAuditoryPref] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetchProfile = async () => {
      try {
        const data = await db.getStudentProfile(user.id);
        setProfile(data);
        if (data) {
          setBio(data.bio || '');
          setAddress(data.address || '');
          setVisualPref(!!data.learning_preferences?.visual);
          setAuditoryPref(!!data.learning_preferences?.auditory);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [user]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !user) return;
    setSaving(true);

    try {
      await db.updateStudentProfile(user.id, {
        bio,
        address,
        learning_preferences: {
          visual: visualPref,
          auditory: auditoryPref
        }
      });
      alert('Profile configurations updated successfully.');
    } catch (e) {
      alert('Failed to save profile configurations.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout allowedRole="student" title="Profile Details">
      {loading ? (
        <div className="text-center py-lg text-slate-400">Loading profile data...</div>
      ) : (
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm max-w-2xl">
          <div className="flex items-center gap-md border-b border-slate-100 dark:border-slate-700 pb-md mb-md">
            <div className="w-16 h-16 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center font-bold text-student-accent text-2xl">
              {user?.full_name?.charAt(0)}
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white leading-none">{user?.full_name}</h3>
              <p className="text-xs text-slate-400 font-mono mt-[4px] uppercase">{profile?.student_id}</p>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-md text-xs font-semibold text-slate-500">
            <div className="grid grid-cols-2 gap-md">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-xs">Email Address</label>
                <input
                  type="text"
                  disabled
                  value={user?.email || ''}
                  className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 rounded-lg py-md px-md text-body-sm bg-slate-50 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-xs">Registration Date</label>
                <input
                  type="text"
                  disabled
                  value={profile ? new Date(profile.enrollment_date).toLocaleDateString() : ''}
                  className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 rounded-lg py-md px-md text-body-sm bg-slate-50 cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-xs">About Me (Bio)</label>
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={3}
                className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none resize-none font-sans"
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-xs">Physical Address</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
              />
            </div>

            {/* Learning preference checkbox */}
            <div className="border-t border-slate-100 dark:border-slate-700 pt-md">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-sm">Learning Preferences</label>
              <div className="flex gap-md">
                <label className="flex items-center gap-xs cursor-pointer text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={visualPref}
                    onChange={(e) => setVisualPref(e.target.checked)}
                    className="w-4 h-4 text-student-accent focus:ring-student-accent rounded"
                  />
                  <span>Visual Learning</span>
                </label>

                <label className="flex items-center gap-xs cursor-pointer text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={auditoryPref}
                    onChange={(e) => setAuditoryPref(e.target.checked)}
                    className="w-4 h-4 text-student-accent focus:ring-student-accent rounded"
                  />
                  <span>Auditory Learning</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end pt-sm border-t border-slate-100 dark:border-slate-700">
              <button
                type="submit"
                disabled={saving}
                className="bg-student-accent text-white px-lg py-md rounded-lg font-semibold hover:bg-opacity-95 text-xs"
              >
                {saving ? 'Saving...' : 'Save Profile Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </DashboardLayout>
  );
}
