'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { db } from '@/lib/db';
import { AuditLog } from '@/types';

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const list = await db.getAuditLogs();
        setLogs(list);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  return (
    <DashboardLayout allowedRole="admin" title="Audit Trails">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-xl text-center text-slate-400">Loading audit database...</div>
        ) : logs.length === 0 ? (
          <div className="p-xl text-center text-slate-400">No actions recorded.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <th className="p-md">Timestamp</th>
                  <th className="p-md">Administrator</th>
                  <th className="p-md">Action Event</th>
                  <th className="p-md">Entity Target</th>
                  <th className="p-md">Agent Signature</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700 text-xs font-mono text-slate-600 dark:text-slate-300">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/10">
                    <td className="p-md text-on-surface-variant dark:text-slate-400 font-sans">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="p-md font-sans font-semibold text-slate-800 dark:text-white">
                      {log.admin_name}
                    </td>
                    <td className="p-md">
                      <span className="bg-primary/10 text-primary px-sm py-[2px] rounded text-[11px] font-bold">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-md font-sans">
                      {log.entity_type} ({log.entity_id || 'Global'})
                    </td>
                    <td className="p-md font-sans max-w-xs truncate text-[10px] text-slate-400" title={log.user_agent}>
                      {log.user_agent || 'Platform internal request'}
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
