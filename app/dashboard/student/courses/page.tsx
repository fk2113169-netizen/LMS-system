'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import DashboardLayout from '@/components/dashboard/DashboardLayout';
import { db } from '@/lib/db';
import { Course, Module, Lesson, ForumPost, ForumReply } from '@/types';
import { useAuthStore } from '@/store/authStore';

export default function StudentCoursesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const courseIdParam = searchParams.get('id');
  const student = useAuthStore((state) => state.user);

  const [courses, setCourses] = useState<Course[]>([]);
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<Module[]>([]);
  const [lessonsMap, setLessonsMap] = useState<Record<string, Lesson[]>>({});
  const [forum, setForum] = useState<any>(null);
  const [posts, setPosts] = useState<ForumPost[]>([]);
  const [activePost, setActivePost] = useState<ForumPost | null>(null);
  const [replies, setReplies] = useState<ForumReply[]>([]);
  const [loading, setLoading] = useState(true);

  // Tabs: 'modules' | 'discussions'
  const [activeTab, setActiveTab] = useState<'modules' | 'discussions'>('modules');

  // Input states
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newReplyContent, setNewReplyContent] = useState('');
  const [showNewPostForm, setShowNewPostForm] = useState(false);

  const fetchCourses = async () => {
    if (!student) return;
    setLoading(true);
    try {
      const list = await db.getCourses({ studentId: student.id });
      setCourses(list);
      
      if (courseIdParam) {
        const c = await db.getCourseById(courseIdParam, student.id);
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

          // Get discussions
          const forumsList = await db.getForums(c.id);
          if (forumsList.length > 0) {
            setForum(forumsList[0]);
            const pList = await db.getForumPosts(forumsList[0].id);
            setPosts(pList);
          }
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
  }, [student, courseIdParam]);

  // Fetch replies if active post changes
  useEffect(() => {
    if (!activePost) return;
    const fetchReplies = async () => {
      try {
        const list = await db.getForumReplies(activePost.id);
        setReplies(list);
      } catch (e) {
        console.error(e);
      }
    };
    fetchReplies();
  }, [activePost]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forum || !newPostTitle || !newPostContent || !student) return;

    try {
      const newPost: ForumPost = {
        id: `pst-${Math.floor(Math.random() * 100000)}`,
        forum_id: forum.id,
        user_id: student.id,
        title: newPostTitle,
        content: newPostContent,
        is_pinned: false,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      await db.createForumPost(newPost);
      setNewPostTitle('');
      setNewPostContent('');
      setShowNewPostForm(false);
      
      // Refresh posts list
      const pList = await db.getForumPosts(forum.id);
      setPosts(pList);
    } catch (e) {
      alert('Failed to post discussion');
    }
  };

  const handleCreateReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePost || !newReplyContent || !student) return;

    try {
      const newRep: ForumReply = {
        id: `rep-${Math.floor(Math.random() * 100000)}`,
        post_id: activePost.id,
        user_id: student.id,
        content: newReplyContent,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      await db.createForumReply(newRep);
      setNewReplyContent('');
      
      // Refresh replies
      const list = await db.getForumReplies(activePost.id);
      setReplies(list);
    } catch (e) {
      alert('Reply failed');
    }
  };

  return (
    <DashboardLayout allowedRole="student" title={activeCourse ? `Classroom: ${activeCourse.code}` : "My Courses"}>
      {loading ? (
        <div className="p-xl text-center text-slate-400">Loading digital classes...</div>
      ) : !activeCourse ? (
        /* Courses list view */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
          {courses.map(c => (
            <div key={c.id} className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden shadow-sm flex flex-col justify-between">
              <div className="p-lg">
                <span className="text-xs font-mono font-bold bg-slate-100 dark:bg-slate-700 px-sm py-[2px] rounded text-slate-600 dark:text-slate-300">
                  {c.code}
                </span>
                <h3 className="text-lg font-bold text-slate-800 dark:text-white mt-sm mb-xs">{c.title}</h3>
                <p className="text-xs text-on-surface-variant dark:text-slate-400 line-clamp-3 mb-md h-12">
                  {c.description}
                </p>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-md pt-sm border-t border-slate-100 dark:border-slate-700/50">
                  <p>Instructor: <b>{c.teacher_name}</b></p>
                  <p>Course Credits: <b>{c.credits} Units</b></p>
                </div>
              </div>
              <div className="p-md bg-slate-50 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-700 flex justify-end">
                <button
                  onClick={() => router.push(`/dashboard/student/courses?id=${c.id}`)}
                  className="bg-student-accent text-white text-xs font-semibold px-md py-[6px] rounded-lg hover:bg-opacity-95"
                >
                  Enter Classroom
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Detailed classroom layout */
        <div className="space-y-lg">
          {/* Back link */}
          <button
            onClick={() => router.push('/dashboard/student/courses')}
            className="flex items-center gap-xs text-xs text-on-surface-variant hover:text-slate-800 dark:hover:text-white font-semibold mb-sm"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            Back to Courses
          </button>

          {/* Tab Selector */}
          <div className="flex border-b border-slate-200 dark:border-slate-700 gap-md">
            <button
              onClick={() => { setActiveTab('modules'); setActivePost(null); }}
              className={`pb-sm font-semibold text-xs uppercase tracking-wider border-b-2 transition-all ${
                activeTab === 'modules' ? 'border-student-accent text-student-accent' : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              Lessons & Modules
            </button>
            <button
              onClick={() => setActiveTab('discussions')}
              className={`pb-sm font-semibold text-xs uppercase tracking-wider border-b-2 transition-all ${
                activeTab === 'discussions' ? 'border-student-accent text-student-accent' : 'border-transparent text-slate-400 hover:text-slate-600'
              }`}
            >
              Discussion Forum
            </button>
          </div>

          {activeTab === 'modules' ? (
            /* Modules and lesson listing */
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
              {/* Modules list */}
              <div className="lg:col-span-2 space-y-md">
                <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-md">Course Syllabus Contents</h3>
                  {modules.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-lg">No modules published yet.</p>
                  ) : (
                    <div className="space-y-md">
                      {modules.map((m) => (
                        <div key={m.id} className="border border-slate-100 dark:border-slate-700 rounded-lg p-md bg-slate-50/50 dark:bg-slate-900/30">
                          <h4 className="text-body-sm font-bold text-slate-800 dark:text-white">{m.title}</h4>
                          {m.description && <p className="text-xs text-slate-400 mt-[2px] mb-md">{m.description}</p>}
                          
                          <div className="pl-md border-l-2 border-[#8B5CF6]/30 space-y-sm">
                            {(lessonsMap[m.id] || []).map(l => (
                              <div key={l.id} className="flex justify-between items-center text-xs py-sm border-b border-slate-100 dark:border-slate-800 last:border-none last:pb-0">
                                <div className="flex items-center gap-sm">
                                  <span className="material-symbols-outlined text-[18px] text-slate-400">
                                    {l.content_type === 'video' ? 'play_circle' : 'article'}
                                  </span>
                                  <div>
                                    <p className="font-semibold text-slate-700 dark:text-slate-200">{l.title}</p>
                                    <span className="text-[10px] text-slate-400 block">{l.duration_minutes} mins</span>
                                  </div>
                                </div>
                                <button 
                                  onClick={() => alert(`Opening resource: ${l.title}`)}
                                  className="text-student-accent hover:underline font-semibold"
                                >
                                  Read/Watch
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Sidebar teacher contact info */}
              <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm h-fit">
                <h4 className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-xs mb-md border-b border-slate-100 dark:border-slate-700/50 pb-sm">
                  Course Faculty
                </h4>
                <p className="font-bold text-slate-800 dark:text-white text-sm">{activeCourse.teacher_name}</p>
                <p className="text-xs text-slate-400 mt-[2px]">{activeCourse.code} Lead Instructor</p>
                <div className="mt-md pt-sm border-t border-slate-100 dark:border-slate-800/40">
                  <button 
                    onClick={() => router.push('/dashboard/student/messages')}
                    className="w-full bg-[#8B5CF6]/10 text-student-accent hover:bg-[#8B5CF6]/15 py-md rounded-lg text-xs font-semibold flex items-center justify-center gap-xs"
                  >
                    <span className="material-symbols-outlined text-[18px]">mail</span>
                    Contact Teacher
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Forum discussions interface */
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
              {/* Thread list */}
              <div className="lg:col-span-2 space-y-md">
                {!activePost ? (
                  <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm space-y-md">
                    <div className="flex justify-between items-center mb-sm border-b border-slate-100 dark:border-slate-700/50 pb-sm">
                      <h3 className="font-bold text-slate-800 dark:text-white uppercase tracking-wider text-xs">Discussion Board</h3>
                      <button
                        onClick={() => setShowNewPostForm(!showNewPostForm)}
                        className="bg-student-accent text-white text-xs px-md py-[6px] rounded-lg font-semibold hover:bg-opacity-95"
                      >
                        {showNewPostForm ? 'Close Form' : 'New Thread'}
                      </button>
                    </div>

                    {showNewPostForm && (
                      <form onSubmit={handleCreatePost} className="p-md bg-slate-50 dark:bg-slate-700/30 rounded-lg space-y-sm animate-in slide-in-from-top-1">
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Thread Title</label>
                          <input 
                            type="text" 
                            required
                            value={newPostTitle}
                            onChange={(e) => setNewPostTitle(e.target.value)}
                            className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-sm px-md text-xs focus:outline-none bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-xs">Message</label>
                          <textarea 
                            required
                            rows={3}
                            value={newPostContent}
                            onChange={(e) => setNewPostContent(e.target.value)}
                            className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-sm px-md text-xs focus:outline-none resize-none bg-white"
                          />
                        </div>
                        <div className="flex justify-end gap-sm">
                          <button type="submit" className="bg-student-accent text-white px-md py-[6px] rounded font-semibold text-xs">Publish Post</button>
                        </div>
                      </form>
                    )}

                    {posts.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-md">No topics started. Be the first to start a discussion!</p>
                    ) : (
                      <div className="space-y-sm">
                        {posts.map(p => (
                          <div 
                            key={p.id} 
                            onClick={() => setActivePost(p)}
                            className="p-md border border-slate-100 dark:border-slate-700 hover:border-[#8B5CF6] rounded-lg cursor-pointer bg-slate-50/20 dark:bg-slate-800/20 flex justify-between items-center transition-colors"
                          >
                            <div>
                              <div className="flex items-center gap-xs">
                                {p.is_pinned && <span className="material-symbols-outlined text-[16px] text-student-accent" style={{ fontVariationSettings: "'FILL' 1" }}>push_pin</span>}
                                <h4 className="font-bold text-slate-800 dark:text-white text-xs">{p.title}</h4>
                              </div>
                              <p className="text-[10px] text-slate-400 mt-xs">Posted by {p.author_name} ({p.author_role}) • {new Date(p.created_at).toLocaleDateString()}</p>
                            </div>
                            <span className="text-[10px] bg-slate-100 dark:bg-slate-700 px-sm py-[2px] rounded-full font-semibold text-slate-500">
                              {p.reply_count || 0} Replies
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  /* Thread replies detailed view */
                  <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-lg shadow-sm space-y-md">
                    <button 
                      onClick={() => setActivePost(null)}
                      className="text-xs text-student-accent font-semibold hover:underline flex items-center gap-[2px] mb-md"
                    >
                      <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                      Back to Board
                    </button>

                    {/* Original Thread Post */}
                    <div className="p-md bg-slate-50 dark:bg-slate-700/30 rounded-lg">
                      <h4 className="font-bold text-slate-800 dark:text-white text-sm">{activePost.title}</h4>
                      <p className="text-[10px] text-slate-400 mt-[2px] border-b border-slate-100 dark:border-slate-800 pb-sm">
                        By {activePost.author_name} ({activePost.author_role}) • {new Date(activePost.created_at).toLocaleString()}
                      </p>
                      <p className="text-xs text-slate-700 dark:text-slate-300 mt-md leading-relaxed whitespace-pre-line">{activePost.content}</p>
                    </div>

                    {/* Replies list */}
                    <div className="pl-md space-y-sm">
                      {replies.map(r => (
                        <div key={r.id} className="p-md border border-slate-100 dark:border-slate-800/80 rounded-lg bg-white dark:bg-slate-800 shadow-sm">
                          <p className="text-[10px] text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-xs">
                            By {r.author_name} ({r.author_role}) • {new Date(r.created_at).toLocaleString()}
                          </p>
                          <p className="text-xs text-slate-700 dark:text-slate-300 mt-sm whitespace-pre-line">{r.content}</p>
                        </div>
                      ))}
                    </div>

                    {/* Submit Reply */}
                    <form onSubmit={handleCreateReply} className="space-y-sm border-t border-slate-100 dark:border-slate-700 pt-md">
                      <textarea
                        required
                        rows={2}
                        value={newReplyContent}
                        onChange={(e) => setNewReplyContent(e.target.value)}
                        placeholder="Write your response reply..."
                        className="w-full border border-slate-200 dark:border-slate-700 dark:bg-slate-700 dark:text-white rounded-lg py-sm px-md text-xs focus:outline-none resize-none"
                      />
                      <div className="flex justify-end">
                        <button type="submit" className="bg-student-accent text-white px-md py-[6px] rounded font-semibold text-xs">Post Reply</button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
