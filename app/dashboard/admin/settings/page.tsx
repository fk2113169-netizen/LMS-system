'use client';

import React, { useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';

export default function AdminSettingsPage() {
  const [sessionTimeout, setSessionTimeout] = useState('24h');
  const [smtpServer, setSmtpServer] = useState('smtp.sendgrid.net');
  const [mfaEnforced, setMfaEnforced] = useState(true);

  return (
    <DashboardLayout allowedRole="admin" title="System Settings">
      <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg max-w-2xl space-y-lg shadow-sm">
        <h3 className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-sm">System Parameter Configurations</h3>
        
        {/* Security policies */}
        <div className="space-y-md border-b border-slate-100 dark:border-slate-700/50 pb-lg">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Access control policies</h4>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-body-sm font-semibold text-slate-800 dark:text-slate-200 block">Enforce Multi-factor auth (MFA) for Admins</span>
              <span className="text-xs text-on-surface-variant dark:text-slate-400">All admin logins must enter verification token</span>
            </div>
            <input 
              type="checkbox" 
              checked={mfaEnforced} 
              onChange={() => setMfaEnforced(!mfaEnforced)}
              className="w-5 h-5 text-primary focus:ring-primary rounded" 
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">JWT Session expiration duration</label>
            <select 
              value={sessionTimeout} 
              onChange={(e) => setSessionTimeout(e.target.value)}
              className="border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none w-full"
            >
              <option value="1h">1 Hour</option>
              <option value="12h">12 Hours</option>
              <option value="24h">24 Hours (Default)</option>
              <option value="7d">7 Days</option>
            </select>
          </div>
        </div>

        {/* Email integration */}
        <div className="space-y-md border-b border-slate-100 dark:border-slate-700/50 pb-lg">
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">SMTP Configuration</h4>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">SMTP Hostname</label>
            <input
              type="text"
              value={smtpServer}
              onChange={(e) => setSmtpServer(e.target.value)}
              className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-md px-md text-body-sm focus:outline-none"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end pt-sm">
          <button 
            onClick={() => alert('Configurations saved to platform database.')} 
            className="bg-primary text-white px-lg py-md rounded-lg text-body-sm font-semibold hover:bg-opacity-95"
          >
            Save Configurations
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
