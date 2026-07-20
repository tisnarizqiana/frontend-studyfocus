import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import AIChat from '../components/AIChat';
import { useFocusAnalytics, FocusLogChart, WeeklyTaskProgress } from '../components/FocusAnalyticsChart';
import { Loader2 } from 'lucide-react';
import useTaskStore from '../store/taskStore';
import useAuthStore from '../store/authStore';
import useAIStore from '../store/aiStore';
import api from '../lib/axios';

/* ── Inline SVG icons (thesvg.org style) ─────────────────────────────── */
const IcoPlus = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
const IcoClock = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);
const IcoTarget = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>
  </svg>
);
const IcoCheck = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const IcoTrash = ({ size = 15, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/>
  </svg>
);
const IcoSparkles = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 3l1.912 5.813a2 2 0 001.272 1.272L21 12l-5.813 1.912a2 2 0 00-1.272 1.272L12 21l-1.912-5.813a2 2 0 00-1.272-1.272L3 12l5.813-1.912a2 2 0 001.272-1.272L12 3z"/>
  </svg>
);
const IcoArrowUpRight = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/>
  </svg>
);
const IcoBook = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>
  </svg>
);
const IcoChevronDown = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="6 9 12 15 18 9"/></svg>
);

export default function Dashboard() {
  const { tasks, isLoading: taskLoading, error, fetchTasks, createSchedule, updateSubtaskStatus, deleteTask } = useTaskStore();
  const { user } = useAuthStore();
  const { openChatWithContext } = useAIStore();
  
  // Custom hook for analytics
  const { data: analyticsData, taskStats, loading: analyticsLoading } = useFocusAnalytics();

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', deadline: '', difficultyLevel: 3 });
  
  const [expandedTasks, setExpandedTasks] = useState({});
  const toggleExpand = (id) => setExpandedTasks(prev => ({ ...prev, [id]: !prev[id] }));

  // Fallback local focus stats if useFocusAnalytics is not enough for the top widgets
  const [focusStats, setFocusStats] = useState({ todayFocusMinutes: 0, sessionsCompleted: 0 });
  
  const loadLocalFocusStats = async () => {
    try {
      const res = await api.get('/focus/stats');
      setFocusStats(res.data);
    } catch (err) {
      console.error('Failed to load focus stats', err);
    }
  };

  useEffect(() => {
    fetchTasks();
    loadLocalFocusStats();
    const handleFocusEnded = () => { loadLocalFocusStats(); };
    window.addEventListener('focusSessionEnded', handleFocusEnded);
    return () => { window.removeEventListener('focusSessionEnded', handleFocusEnded); };
  }, [fetchTasks]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await createSchedule({
      title: formData.title,
      description: formData.description,
      deadline: new Date(formData.deadline).toISOString(),
      difficultyLevel: formData.difficultyLevel
    });
    setShowModal(false);
    setFormData({ title: '', description: '', deadline: '', difficultyLevel: 3 });
  };

  const totalSubtasksAll = tasks.reduce((acc, t) => acc + (t.subtasks?.length || 0), 0);
  const doneSubtasksAll = tasks.reduce((acc, t) => acc + (t.subtasks?.filter(s => s.status === 'done').length || 0), 0);
  const completionPct = totalSubtasksAll > 0 ? Math.round((doneSubtasksAll / totalSubtasksAll) * 100) : 0;

  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="flex h-screen bg-[#f7f9fb] font-sans relative text-[#0F172A] selection:bg-[#d8e2ff] selection:text-[#001a42]">
      <Sidebar />

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* ── Top Header ─────────────────────────────────────────────────── */}
        <header className="px-5 py-6 md:px-10 md:py-8 flex flex-col md:flex-row md:justify-between items-start md:items-center gap-4 md:gap-0 z-10 shrink-0">
          <div>
            <h1 className="text-[26px] font-bold text-[#0F172A] leading-tight tracking-tight">Welcome back, {user?.name?.split(' ')[0] || 'Gacor'}</h1>
            <p className="text-[13px] text-[#64748B] mt-1">{today}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-white text-[#424754] px-4 py-2.5 rounded-full text-[12px] font-semibold border border-[#eceef0] shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
              <IcoClock size={14} className="text-[#2563EB]" />
              {focusStats.todayFocusMinutes} min focused
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="hidden md:flex items-center gap-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-semibold px-5 py-2.5 rounded-full transition-all active:scale-95 shadow-[0_4px_12px_rgba(0,88,190,0.2)]"
            >
              <IcoPlus size={14} />
              Add Assignment
            </button>
          </div>
        </header>

        {/* ── Main Layout: Grid Structure ─────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto px-5 pb-32 md:px-10 md:pb-10">
          {/* Changed from 2 independent columns to a unified CSS grid for perfect row alignment */}
          <div className="max-w-[1440px] mx-auto grid grid-cols-1 xl:grid-cols-12 gap-8 items-stretch">

            {/* ── ROW 1 ── */}
            {/* Left: Hero Card */}
            <div className="xl:col-span-7 flex flex-col h-full">
              <div className="flex-1 bg-[#2563EB] rounded-[32px] p-6 md:p-10 relative overflow-hidden flex flex-col justify-between shadow-[0_12px_32px_rgba(0,88,190,0.15)] min-h-[260px]">
                <div className="absolute right-0 top-0 w-[400px] h-[400px] bg-[#3B82F6] rounded-full blur-[80px] opacity-40 translate-x-1/3 -translate-y-1/3 pointer-events-none" />
                
                <div className="relative z-10">
                  <div className="flex items-center gap-2.5 mb-5 opacity-90">
                    <IcoSparkles size={16} className="text-white" />
                    <span className="text-[11px] font-bold text-white uppercase tracking-[0.08em]">AI-Powered Scheduling</span>
                  </div>
                  <h2 className="text-[28px] md:text-[40px] font-extrabold text-white tracking-tight leading-tight mb-3">
                    Your Study Hub
                  </h2>
                  <p className="text-[#93C5FD] text-[14px] max-w-[340px] leading-relaxed">
                    Gemini AI has arranged your tasks by urgency & difficulty. Focus on what matters.
                  </p>
                </div>

                <div className="relative z-10 flex items-end justify-between mt-8">
                  <div className="flex items-center gap-8">
                    <div>
                      <p className="text-[32px] font-bold text-white leading-none">{tasks.length}</p>
                      <p className="text-[12px] text-[#93C5FD] mt-1.5 font-medium">Active Tasks</p>
                    </div>
                    <div className="w-px h-10 bg-white/20" />
                    <div>
                      <p className="text-[32px] font-bold text-white leading-none">{completionPct}%</p>
                      <p className="text-[12px] text-[#93C5FD] mt-1.5 font-medium">Completed</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowModal(true)}
                    className="w-12 h-12 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center transition-colors backdrop-blur-sm"
                  >
                    <IcoArrowUpRight size={20} className="text-white" />
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Stats Grid */}
            <div className="xl:col-span-5 flex flex-col h-full">
              <div className="flex-1 grid grid-cols-2 gap-4 content-between">
                <div className="bg-white rounded-[24px] p-6 flex flex-col justify-between shadow-[0_4px_20px_rgba(0,0,0,0.03)] h-[140px]">
                  <div className="flex items-center justify-between">
                    <div className="p-2 bg-[#f2f4f6] text-[#0F172A] rounded-full">
                      <IcoClock size={16} />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#424754] bg-[#eceef0] px-2 py-1 rounded-full">Today</span>
                  </div>
                  <div className="mt-4">
                    <p className="text-[36px] font-black text-[#0F172A] leading-none tracking-tight">{focusStats.todayFocusMinutes}</p>
                    <p className="text-[12px] text-[#64748B] mt-1 font-medium">Minutes Focused</p>
                  </div>
                </div>

                <div className="bg-white rounded-[24px] p-6 flex flex-col justify-between shadow-[0_4px_20px_rgba(0,0,0,0.03)] h-[140px]">
                  <div className="flex items-center justify-between">
                    <div className="p-2 bg-[#DBEAFE] text-[#2563EB] rounded-full">
                      <IcoTarget size={16} />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#2563EB] bg-[#DBEAFE] px-2 py-1 rounded-full">Session</span>
                  </div>
                  <div className="mt-4">
                    <p className="text-[36px] font-black text-[#0F172A] leading-none tracking-tight">{focusStats.sessionsCompleted || 0}</p>
                    <p className="text-[12px] text-[#64748B] mt-1 font-medium">Goals Completed</p>
                  </div>
                </div>

                <div className="col-span-2 bg-white rounded-[24px] p-6 flex justify-between items-center shadow-[0_4px_20px_rgba(0,0,0,0.03)] h-[120px]">
                  <div>
                    <div className="flex items-center gap-1.5 mb-2">
                      <p className="text-[10px] font-bold text-[#424754] uppercase tracking-[0.1em]">Task Progress</p>
                      <IcoArrowUpRight size={12} className="text-[#a0aab8]" />
                    </div>
                    <p className="text-[40px] font-black text-[#0F172A] leading-none tracking-tight">{completionPct}<span className="text-[20px] text-[#64748B]">%</span></p>
                  </div>
                  <div className="w-[120px] text-right">
                    <div className="w-full h-2 bg-[#eceef0] rounded-full overflow-hidden mb-2">
                      <div
                        className="h-full bg-[#2563EB] rounded-full transition-all duration-700 ease-out"
                        style={{ width: `${completionPct}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[#64748B] font-medium">{doneSubtasksAll} of {totalSubtasksAll} subtasks done</p>
                  </div>
                </div>
              </div>
            </div>

            {/* ── ROW 2 ── */}
            {/* Full Width: AI Priority Queue */}
            <div className="xl:col-span-12 flex flex-col h-full">
              <div className="bg-white rounded-[32px] p-8 shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col flex-1 min-h-[400px]">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#2563EB]" />
                    <h3 className="text-[16px] font-bold text-[#0F172A]">AI Priority Queue</h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-[#64748B] bg-[#f2f4f6] px-3 py-1.5 rounded-full font-bold uppercase">{tasks.length} tasks</span>
                    <button
                      onClick={() => setShowModal(true)}
                      className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-[#2563EB] bg-[#DBEAFE] hover:bg-[#93C5FD]/50 px-3 py-1.5 rounded-full transition-colors"
                    >
                      <IcoPlus size={12} />
                      Add
                    </button>
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                  {taskLoading && tasks.length === 0 ? (
                    <div className="flex justify-center items-center h-32 text-[#2563EB]">
                      <Loader2 className="animate-spin h-6 w-6" />
                    </div>
                  ) : tasks.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-32 gap-3 text-[#64748B]">
                      <IcoBook size={32} className="text-[#c2c6d6]" />
                      <p className="text-[13px]">No assignments yet.</p>
                    </div>
                  ) : (
                    tasks.map((task) => {
                      const totalSub = task.subtasks?.length || 0;
                      const doneSub = task.status === 'done' ? totalSub : (task.subtasks?.filter(s => s.status === 'done').length || 0);
                      const pct = totalSub > 0 ? Math.round((doneSub / totalSub) * 100) : 0;
                      const isDone = task.status === 'done' || pct === 100;

                      return (
                        <div key={task.id} className="group relative border border-[#eceef0] rounded-[24px] p-5 hover:border-[#93C5FD] transition-colors bg-white">
                          
                          <div className="flex items-start gap-4 mb-4">
                            <div className={`mt-0.5 w-5 h-5 rounded-full border-[2px] flex items-center justify-center shrink-0 transition-colors ${isDone ? 'bg-[#2563EB] border-[#2563EB] text-white' : 'border-[#d8dadc] group-hover:border-[#2563EB]/50'}`}>
                              {isDone && <IcoCheck size={12} strokeWidth={3} />}
                            </div>
                            
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <h4 className={`text-[15px] font-bold truncate ${isDone ? 'line-through text-[#a0aab8]' : 'text-[#0F172A]'}`}>
                                  {task.title}
                                </h4>
                                <button
                                  onClick={() => deleteTask(task.id)}
                                  className="text-[#c2c6d6] hover:text-[#ba1a1a] p-1.5 rounded-full hover:bg-[#ffdad6] transition-colors opacity-0 group-hover:opacity-100"
                                >
                                  <IcoTrash size={14} />
                                </button>
                              </div>

                              <div className="flex flex-wrap items-center gap-2 mt-2.5">
                                <span className="text-[10px] font-bold uppercase text-[#424754] bg-[#f2f4f6] px-2 py-1 rounded-full">
                                  Due {task.deadline ? new Date(task.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'No date'}
                                </span>
                                <span className="text-[10px] font-bold uppercase text-[#2563EB] bg-[#DBEAFE] px-2 py-1 rounded-full">
                                  Diff {task.difficultyLevel || 1}/5
                                </span>
                                <span className="text-[10px] font-bold uppercase text-[#2563EB] bg-[#DBEAFE] px-2 py-1 rounded-full">
                                  Score {task.priorityScore || 0}
                                </span>
                                
                                {totalSub > 0 && (
                                  <div className="flex items-center gap-3 ml-auto">
                                    <div className="flex items-center gap-2 text-[11px] font-semibold text-[#64748B] hidden sm:flex">
                                      <div className="w-16 h-1 bg-[#eceef0] rounded-full overflow-hidden">
                                        <div className="h-full bg-[#2563EB] rounded-full" style={{ width: `${pct}%` }} />
                                      </div>
                                      {pct}%
                                    </div>
                                    <button 
                                      onClick={(e) => { e.stopPropagation(); toggleExpand(task.id); }}
                                      className="flex items-center gap-1.5 text-[10px] font-bold uppercase text-[#2563EB] bg-[#DBEAFE] px-3 py-1 rounded-full hover:bg-[#93C5FD] transition-colors"
                                    >
                                      {expandedTasks[task.id] ? 'Hide Steps' : `${doneSub}/${totalSub} Steps`}
                                      <IcoChevronDown size={12} className={`transform transition-transform ${expandedTasks[task.id] ? 'rotate-180' : ''}`} />
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          {task.subtasks && task.subtasks.length > 0 && expandedTasks[task.id] && (
                            <div className="pl-12 pr-4 space-y-1.5 mt-4 animate-in slide-in-from-top-2 fade-in duration-200">
                              {task.subtasks.map(sub => {
                                const isSubDone = task.status === 'done' || sub.status === 'done';
                                return (
                                  <div key={sub.id} className="flex items-center gap-3 group/sub hover:bg-[#f7f9fb] p-2 -ml-2 rounded-xl transition-colors">
                                    <input
                                      type="checkbox"
                                      checked={isSubDone}
                                      onChange={(e) => updateSubtaskStatus(sub.id, e.target.checked ? 'done' : 'pending')}
                                      className="w-[18px] h-[18px] rounded-full border-2 border-[#d8dadc] bg-white text-[#2563EB] focus:ring-[#2563EB] cursor-pointer appearance-none checked:bg-[#2563EB] checked:border-[#2563EB] relative after:content-[''] after:absolute after:hidden checked:after:block after:w-1.5 after:h-2.5 after:border-white after:border-r-[2.5px] after:border-b-[2.5px] after:rotate-45 after:left-[5px] after:top-[2px] transition-all shrink-0"
                                    />
                                    <span className={`text-[13px] flex-1 truncate ${isSubDone ? 'line-through text-[#a0aab8]' : 'text-[#424754]'}`}>
                                      {sub.title}
                                    </span>
                                    <button
                                      onClick={() => openChatWithContext(`Tolong bantu saya memahami: "${sub.title}"`)}
                                      className="opacity-0 group-hover/sub:opacity-100 text-[10px] font-bold text-[#2563EB] bg-[#DBEAFE] hover:bg-[#93C5FD] px-2 py-1 rounded-full flex items-center gap-1 transition-all"
                                    >
                                      <IcoSparkles size={12} /> Ask AI
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>



            {/* ── ROW 3 ── */}
            {/* Left: Focus Chart */}
            <div className="xl:col-span-7 flex flex-col h-full justify-end">
              <FocusLogChart data={analyticsData} loading={analyticsLoading} />
            </div>

            {/* Right: Weekly Task Progress */}
            <div className="xl:col-span-5 flex flex-col h-full justify-end">
              <WeeklyTaskProgress taskStats={taskStats} loading={analyticsLoading} />
            </div>

          </div>
        </div>
      </main>

      {/* ── Add Assignment Modal (Airy Design) ─────────────────────────────────────── */}
      {showModal && (
        <div className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] w-full max-w-[480px] shadow-[0_20px_60px_rgba(0,0,0,0.15)] overflow-hidden flex flex-col">
            <div className="px-8 py-8 border-b border-[#eceef0]">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-[#DBEAFE] text-[#2563EB] rounded-full">
                  <IcoSparkles size={20} />
                </div>
                <div>
                  <h3 className="text-[20px] font-bold text-[#0F172A] tracking-tight">Add Assignment</h3>
                  <p className="text-[13px] text-[#64748B] mt-0.5">Gemini AI will generate actionable subtasks.</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div>
                <label className="block text-[12px] font-bold text-[#424754] uppercase tracking-[0.05em] mb-2">Title</label>
                <input
                  required
                  type="text"
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className="w-full bg-[#f7f9fb] border border-[#e0e3e5] rounded-[16px] px-4 py-3 text-[14px] text-[#0F172A] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] outline-none transition-all placeholder:text-[#a0aab8]"
                  placeholder="e.g., Final Project Proposal"
                />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#424754] uppercase tracking-[0.05em] mb-2">Description</label>
                <textarea
                  required
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full bg-[#f7f9fb] border border-[#e0e3e5] rounded-[16px] px-4 py-3 text-[14px] text-[#0F172A] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] outline-none transition-all placeholder:text-[#a0aab8] resize-none"
                  rows="3"
                  placeholder="Provide enough detail for AI to break this into steps..."
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] font-bold text-[#424754] uppercase tracking-[0.05em] mb-2">Due Date</label>
                  <input
                    required
                    type="date"
                    value={formData.deadline}
                    onChange={e => setFormData({...formData, deadline: e.target.value})}
                    className="w-full bg-[#f7f9fb] border border-[#e0e3e5] rounded-[16px] px-4 py-3 text-[14px] text-[#0F172A] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#424754] uppercase tracking-[0.05em] mb-2">Difficulty (1–5)</label>
                  <input
                    required
                    type="number"
                    min="1" max="5"
                    value={formData.difficultyLevel}
                    onChange={e => setFormData({...formData, difficultyLevel: parseInt(e.target.value)})}
                    className="w-full bg-[#f7f9fb] border border-[#e0e3e5] rounded-[16px] px-4 py-3 text-[14px] text-[#0F172A] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] outline-none transition-all"
                  />
                </div>
              </div>

              {error && <p className="text-[13px] text-[#ba1a1a] bg-[#ffdad6] rounded-[12px] px-4 py-3 font-medium">{error}</p>}

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-6 py-3 rounded-full text-[14px] font-bold text-[#424754] hover:bg-[#f2f4f6] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={taskLoading}
                  className="px-6 py-3 rounded-full text-[14px] font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 flex items-center gap-2 transition-all active:scale-95 shadow-[0_4px_12px_rgba(0,88,190,0.2)]"
                >
                  {taskLoading
                    ? <Loader2 className="animate-spin w-4 h-4" />
                    : <IcoSparkles size={16} />
                  }
                  {taskLoading ? 'Generating...' : 'Generate with AI'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <AIChat />
    </div>
  );
}
