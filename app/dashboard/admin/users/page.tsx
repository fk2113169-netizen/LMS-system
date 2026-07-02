'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { db } from '@/lib/db';
import { User, UserRole, UserStatus } from '@/types';
import { generateStudentID, generateEmployeeID } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';

export default function AdminUsersPage() {
  const adminUser = useAuthStore((state) => state.user);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterRole, setFilterRole] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals Toggle
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);

  // Form Fields
  const [formData, setFormData] = useState({
    email: '',
    fullName: '',
    role: 'student' as UserRole,
    phone: '',
    department: '',
    qualification: '',
  });

  // Bulk Generator States
  const [bulkCount, setBulkCount] = useState(5);
  const [generatedIds, setGeneratedIds] = useState<string[]>([]);
  const [bulkStep, setBulkStep] = useState<1 | 2>(1);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await db.getUsers();
      setUsers(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.email || !formData.fullName) return;

    try {
      const newId = `user-${Math.floor(Math.random() * 100000)}`;
      const newUser: User = {
        id: newId,
        email: formData.email,
        full_name: formData.fullName,
        role: formData.role,
        status: 'active' as UserStatus,
        phone: formData.phone || undefined,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        mfa_enabled: false,
        password_setup_completed: formData.role !== 'student', // Students need to complete password onboarding
      };

      let details: any = {};
      if (formData.role === 'student') {
        details.student_id = generateStudentID();
      } else {
        details.employee_id = generateEmployeeID(formData.role);
        details.department = formData.department;
        details.qualification = formData.qualification;
      }

      await db.createUser(newUser, details);

      // Audit Log
      if (adminUser) {
        await db.writeAuditLog({
          admin_id: adminUser.id,
          action: 'CREATE_USER',
          entity_type: 'user',
          entity_id: newId,
          new_values: { email: formData.email, role: formData.role },
        });
      }

      // Reset & refresh
      setFormData({
        email: '',
        fullName: '',
        role: 'student',
        phone: '',
        department: '',
        qualification: '',
      });
      setShowAddModal(false);
      fetchUsers();
    } catch (err) {
      alert('Failed to create user');
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!confirm('Are you sure you want to delete this user? This action is irreversible.')) return;
    try {
      await db.deleteUser(userId);
      if (adminUser) {
        await db.writeAuditLog({
          admin_id: adminUser.id,
          action: 'DELETE_USER',
          entity_type: 'user',
          entity_id: userId,
        });
      }
      fetchUsers();
    } catch (e) {
      alert('Delete failed');
    }
  };

  const handleBulkGenerate = () => {
    const list: string[] = [];
    for (let i = 0; i < bulkCount; i++) {
      list.push(generateStudentID());
    }
    setGeneratedIds(list);
    setBulkStep(2);

    if (adminUser) {
      db.writeAuditLog({
        admin_id: adminUser.id,
        action: 'BULK_GENERATE_STUDENT_IDS',
        entity_type: 'students',
        new_values: { count: bulkCount, codes: list },
      });
    }
  };

  const handleExportIDs = () => {
    const textContent = generatedIds.join('\n');
    const blob = new Blob([textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `student_id_batch_${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const filteredUsers = users.filter(u => {
    const matchesRole = filterRole === 'all' || u.role === filterRole;
    const matchesSearch = u.full_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          u.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesRole && matchesSearch;
  });

  return (
    <DashboardLayout allowedRole="admin" title="User Management">
      {/* Search & Actions Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-md mb-lg bg-white dark:bg-slate-800 p-md border border-slate-200 dark:border-slate-700 rounded-xl">
        <div className="flex items-center gap-sm flex-grow max-w-md">
          <div className="relative w-full">
            <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-slate-400 text-[20px]">
              search
            </span>
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-xl pr-md py-md border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg text-body-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className="border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white py-md px-md rounded-lg text-body-sm focus:outline-none"
          >
            <option value="all">All Roles</option>
            <option value="student">Students</option>
            <option value="teacher">Teachers</option>
            <option value="admin">Admins</option>
          </select>
        </div>

        <div className="flex items-center gap-sm">
          <button
            onClick={() => {
              setBulkStep(1);
              setGeneratedIds([]);
              setShowBulkModal(true);
            }}
            className="flex items-center gap-xs border border-primary text-primary px-lg py-md rounded-lg text-body-sm font-semibold hover:bg-primary/5 active:scale-[0.98] transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">badge</span>
            Bulk ID Cards
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-xs bg-primary text-white px-lg py-md rounded-lg text-body-sm font-semibold hover:bg-opacity-95 active:scale-[0.98] transition-all"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Add Account
          </button>
        </div>
      </div>

      {/* Users table */}
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-2xl text-center text-slate-400">Loading user database...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-2xl text-center text-slate-400">No user records match filter requirements.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700">
                  <th className="p-md text-xs font-bold text-slate-500 uppercase tracking-wider">Account User</th>
                  <th className="p-md text-xs font-bold text-slate-500 uppercase tracking-wider">Role</th>
                  <th className="p-md text-xs font-bold text-slate-500 uppercase tracking-wider">Onboarding</th>
                  <th className="p-md text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="p-md text-xs font-bold text-slate-500 uppercase tracking-wider">Phone</th>
                  <th className="p-md text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/20 text-body-sm">
                    <td className="p-md">
                      <div className="flex items-center gap-sm">
                        <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center font-bold text-slate-600 dark:text-slate-300">
                          {u.full_name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-slate-800 dark:text-white leading-none">{u.full_name}</p>
                          <span className="text-xs text-slate-400 mt-[2px] inline-block">{u.email}</span>
                        </div>
                      </div>
                    </td>
                    <td className="p-md">
                      <span className={`px-sm py-[2px] rounded-full text-[10px] font-bold uppercase ${
                        u.role === 'student' ? 'bg-purple-100 text-purple-700' :
                        u.role === 'teacher' ? 'bg-cyan-100 text-cyan-700' : 'bg-primary/10 text-primary'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-md">
                      <span className={`flex items-center gap-xs text-xs font-semibold ${
                        u.password_setup_completed ? 'text-success' : 'text-warning'
                      }`}>
                        <span className="material-symbols-outlined text-[16px]">
                          {u.password_setup_completed ? 'check_circle' : 'pending'}
                        </span>
                        {u.password_setup_completed ? 'Completed' : 'Pending Setup'}
                      </span>
                    </td>
                    <td className="p-md">
                      <span className={`px-sm py-[2px] rounded-full text-[10px] font-bold capitalize ${
                        u.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="p-md text-slate-500 dark:text-slate-300">
                      {u.phone || 'N/A'}
                    </td>
                    <td className="p-md text-right">
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="w-8 h-8 rounded-lg text-slate-400 hover:text-error hover:bg-error/10 inline-flex items-center justify-center transition-colors"
                        title="Delete user"
                      >
                        <span className="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add User Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-md">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-lg border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-bold text-slate-800 dark:text-white">Create New Account</h3>
              <button 
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg flex items-center justify-center"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <form onSubmit={handleAddUserSubmit} className="p-lg space-y-md">
              <div className="grid grid-cols-2 gap-md">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-md">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Account Role</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                    className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                  >
                    <option value="student">Student</option>
                    <option value="teacher">Teacher</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Phone Number</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+1 (555) 012-3456"
                    className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                  />
                </div>
              </div>

              {/* Staff specific fields */}
              {formData.role !== 'student' && (
                <div className="grid grid-cols-2 gap-md p-md bg-slate-50 dark:bg-slate-700/30 rounded-lg animate-in slide-in-from-top-2 duration-150">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Department</label>
                    <input
                      type="text"
                      value={formData.department}
                      onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                      placeholder="e.g. Science"
                      className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Qualifications</label>
                    <input
                      type="text"
                      value={formData.qualification}
                      onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                      placeholder="e.g. M.Sc, MIT"
                      className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none bg-white"
                    />
                  </div>
                </div>
              )}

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
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Bulk ID Generator Modal */}
      {showBulkModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-md">
          <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-lg border-b border-slate-100 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <h3 className="font-bold text-slate-800 dark:text-white">Bulk Student ID Generator</h3>
              <button 
                onClick={() => setShowBulkModal(false)}
                className="w-8 h-8 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg flex items-center justify-center"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="p-lg space-y-md">
              {bulkStep === 1 ? (
                <div className="space-y-md">
                  <p className="text-xs text-on-surface-variant dark:text-slate-300">
                    Input the amount of unique Student ID identifiers to register. You can export the registry once generated.
                  </p>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Cards Count</label>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={bulkCount}
                      onChange={(e) => setBulkCount(Number(e.target.value))}
                      className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
                    />
                  </div>
                  <button
                    onClick={handleBulkGenerate}
                    className="w-full bg-primary text-white py-md rounded-lg font-semibold hover:bg-opacity-95 flex items-center justify-center gap-xs"
                  >
                    <span className="material-symbols-outlined">settings_suggest</span>
                    Generate ID Codes
                  </button>
                </div>
              ) : (
                <div className="space-y-md">
                  <div className="p-md bg-green-50 dark:bg-green-950/20 text-success text-xs rounded-lg flex items-center gap-xs">
                    <span className="material-symbols-outlined">check_circle</span>
                    <span>Successfully generated {generatedIds.length} Student IDs.</span>
                  </div>
                  
                  <div className="border border-slate-200 dark:border-slate-700 rounded-lg max-h-48 overflow-y-auto p-sm font-mono text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/50">
                    {generatedIds.map((code, idx) => (
                      <div key={idx} className="py-[2px] border-b border-slate-100 dark:border-slate-800/40 last:border-none">
                        {idx + 1}. {code}
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-sm border-t border-slate-100 dark:border-slate-700 pt-md">
                    <button
                      onClick={() => setBulkStep(1)}
                      className="flex-grow border border-slate-200 dark:border-slate-700 dark:text-white py-md rounded-lg font-semibold hover:bg-slate-50 text-body-sm text-center"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleExportIDs}
                      className="flex-grow bg-primary text-white py-md rounded-lg font-semibold hover:bg-opacity-95 flex items-center justify-center gap-xs text-body-sm"
                    >
                      <span className="material-symbols-outlined text-[18px]">download</span>
                      Download Registry
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
