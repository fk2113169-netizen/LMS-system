'use client';

import React, { useEffect, useState } from 'react';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { db } from '@/lib/db';
import { Message, Teacher } from '@/types';
import { useAuthStore } from '@/store/authStore';

export default function StudentMessagesPage() {
  const student = useAuthStore((state) => state.user);
  const [messages, setMessages] = useState<Message[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [selectedRecipientId, setSelectedRecipientId] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeContent, setComposeContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  const fetchMessagesAndRecipients = async () => {
    if (!student) return;
    setLoading(true);
    try {
      const list = await db.getMessagesForUser(student.id);
      setMessages(list);

      const teacherList = await db.getTeachers();
      setTeachers(teacherList);
      if (teacherList.length > 0) {
        setSelectedRecipientId(teacherList[0].id);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessagesAndRecipients();
  }, [student]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student || !selectedRecipientId || !composeContent) return;
    setSending(true);

    try {
      const newMsg: Message = {
        id: `msg-${Math.floor(Math.random() * 100000)}`,
        sender_id: student.id,
        recipient_id: selectedRecipientId,
        subject: composeSubject || undefined,
        content: composeContent,
        is_read: false,
        created_at: new Date().toISOString(),
      };

      await db.sendMessage(newMsg);
      setComposeSubject('');
      setComposeContent('');
      alert('Message successfully transmitted.');
      fetchMessagesAndRecipients();
    } catch (e) {
      alert('Message transmission failed.');
    } finally {
      setSending(false);
    }
  };

  return (
    <DashboardLayout allowedRole="student" title="Inbox & Messages">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
        {/* Inbox message listing */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-md border-b border-slate-100 dark:border-slate-700 pb-sm">
            Inbox Messages
          </h3>
          
          {loading ? (
            <p className="text-xs text-slate-400 text-center py-lg">Loading messages...</p>
          ) : messages.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-lg">No message history found.</p>
          ) : (
            <div className="space-y-md">
              {messages.map(m => (
                <div key={m.id} className="p-md border border-slate-100 dark:border-slate-700 rounded-lg bg-slate-50/20 dark:bg-slate-900/30">
                  <div className="flex justify-between items-center mb-xs">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {m.sender_id === student?.id ? 'To: ' + m.recipient_name : 'From: ' + m.sender_name}
                    </span>
                    <span className="text-[10px] text-slate-400">{new Date(m.created_at).toLocaleDateString()}</span>
                  </div>
                  {m.subject && <h4 className="text-xs font-bold text-slate-800 dark:text-white mt-xs">{m.subject}</h4>}
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-sm whitespace-pre-line">{m.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Compose Form */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm h-fit">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-md border-b border-slate-100 dark:border-slate-700 pb-sm">
            Compose Message
          </h3>
          
          <form onSubmit={handleSendMessage} className="space-y-md text-xs">
            <div>
              <label className="block font-bold text-slate-500 uppercase tracking-wider mb-xs">Recipient</label>
              <select
                value={selectedRecipientId}
                onChange={(e) => setSelectedRecipientId(e.target.value)}
                className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-sm px-md focus:outline-none"
              >
                {teachers.map((t: any) => (
                  <option key={t.id} value={t.id}>{t.full_name} ({t.department})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-500 uppercase tracking-wider mb-xs">Subject</label>
              <input
                type="text"
                value={composeSubject}
                onChange={(e) => setComposeSubject(e.target.value)}
                className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-sm px-md focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-500 uppercase tracking-wider mb-xs">Message</label>
              <textarea
                required
                rows={4}
                value={composeContent}
                onChange={(e) => setComposeContent(e.target.value)}
                className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-sm px-md focus:outline-none resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="w-full bg-[#8B5CF6] text-white py-md rounded-lg font-semibold hover:bg-opacity-95 text-xs flex items-center justify-center gap-xs"
            >
              Send Message
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
