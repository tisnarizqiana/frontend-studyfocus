import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import AIChat from '../components/AIChat';
import useTaskStore from '../store/taskStore';
import { Loader2, X, Edit2 } from 'lucide-react';
import useAuthStore from '../store/authStore';
import api from '../lib/axios';

/* ── Inline SVG icons ─────────────────────────────── */
const IcoPlus = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
);
const IcoCheck = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="20 6 9 17 4 12"/></svg>
);
const IcoTrash = ({ size = 15, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
);
const IcoSync = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
);
const IcoSparkles = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 3l1.912 5.813a2 2 0 001.272 1.272L21 12l-5.813 1.912a2 2 0 00-1.272 1.272L12 21l-1.912-5.813a2 2 0 00-1.272-1.272L3 12l5.813-1.912a2 2 0 001.272-1.272L12 3z"/>
  </svg>
);

export default function ScheduleKanban() {
  const { 
    tasks, 
    isLoading, 
    fetchTasks, 
    createSchedule,
    updateTaskStatus,
    createSubtask,
    updateSubtaskDetail,
    deleteSubtask,
    updateSubtaskStatus,
    updateTaskDifficulty
  } = useTaskStore();
  const { user } = useAuthStore();

  const [selectedTask, setSelectedTask] = useState(null);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [newSubtaskMinutes, setNewSubtaskMinutes] = useState(15);
  const [editingSubtaskId, setEditingSubtaskId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editMinutes, setEditMinutes] = useState(15);
  const [isSyncing, setIsSyncing] = useState(false);
  const [openDropdownId, setOpenDropdownId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');

  const [showAddModal, setShowAddModal] = useState(false);
  const [addFormData, setAddFormData] = useState({ title: '', description: '', deadline: '', difficultyLevel: 3 });

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    if (selectedTask) {
      const updated = tasks.find(t => t.id === selectedTask.id);
      if (updated) setSelectedTask(updated);
      else setSelectedTask(null);
    }
  }, [tasks]);

  const COLUMNS = [
    { id: 'todo', title: 'To Do' },
    { id: 'in_progress', title: 'In Progress' },
    { id: 'done', title: 'Done' },
  ];

  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDrop = (e, statusId) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) updateTaskStatus(taskId, statusId);
  };

  const handleSyncGcal = async () => {
    setIsSyncing(true);
    try {
      const res = await api.post('/calendar/sync');
      alert(res.data.message || 'Sinkronisasi berhasil!');
    } catch (err) {
      alert('Gagal menyinkronkan tugas. Pastikan paket Anda Premium.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim() || !selectedTask) return;
    createSubtask(selectedTask.id, { 
      title: newSubtaskTitle, 
      estimatedMinutes: parseInt(newSubtaskMinutes) || 15,
      difficultyLevel: 3
    });
    setNewSubtaskTitle('');
    setNewSubtaskMinutes(15);
  };

  const handleSaveEdit = (subtaskId) => {
    if (editTitle.trim()) {
      updateSubtaskDetail(subtaskId, { title: editTitle, estimatedMinutes: parseInt(editMinutes) || 15 });
    }
    setEditingSubtaskId(null);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    await createSchedule({
      title: addFormData.title,
      description: addFormData.description,
      deadline: new Date(addFormData.deadline).toISOString(),
      difficultyLevel: addFormData.difficultyLevel
    });
    setShowAddModal(false);
    setAddFormData({ title: '', description: '', deadline: '', difficultyLevel: 3 });
  };

  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="flex h-screen bg-[#f7f9fb] text-[#0F172A] font-sans selection:bg-[#DBEAFE] selection:text-[#001a42] relative" onClick={() => setOpenDropdownId(null)}>
      <Sidebar />

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* ── Top Header (matches Dashboard) ── */}
        <header className="px-5 py-6 md:px-10 md:py-8 flex flex-col md:flex-row md:justify-between items-start md:items-center gap-4 md:gap-0 z-10 shrink-0">
          <div>
            <h1 className="text-[26px] font-bold text-[#0F172A] leading-tight tracking-tight">Task Board</h1>
            <p className="text-[13px] text-[#64748B] mt-1">Drag and drop your tasks across stages. Click to manage subtasks.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Search Bar */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              </div>
              <input 
                type="text" 
                placeholder="Search tasks..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white border border-[#eceef0] rounded-full pl-9 pr-4 py-2.5 text-[13px] font-medium text-[#0F172A] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] w-full md:w-[180px] shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-all"
              />
            </div>
            
            {/* Category Filter */}
            <select 
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="bg-white border border-[#eceef0] rounded-full px-4 py-2.5 text-[13px] font-bold text-[#424754] outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] shadow-[0_2px_10px_rgba(0,0,0,0.02)] cursor-pointer"
            >
              <option value="All">All Subjects</option>
              <option value="Homework">Homework</option>
              <option value="Exam">Exam Prep</option>
              <option value="Project">Project</option>
            </select>

            <button
              onClick={handleSyncGcal}
              disabled={isSyncing}
              className="flex items-center gap-2 bg-white text-[#424754] hover:text-[#2563EB] px-5 py-2.5 rounded-full text-[13px] font-bold border border-[#eceef0] shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-all disabled:opacity-50 ml-2"
            >
              {isSyncing ? <Loader2 size={16} className="animate-spin" /> : <IcoSync size={16} />}
              {isSyncing ? 'Syncing...' : 'Sync to GCal'}
            </button>
          </div>
        </header>

        {/* ── Kanban Board ── */}
        <div className="flex-1 overflow-x-auto overflow-y-hidden px-5 pb-32 md:px-10 md:pb-10">
          {isLoading && tasks.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="w-10 h-10 animate-spin text-[#2563EB]" />
            </div>
          ) : (
            <div className="flex gap-6 h-full items-start min-w-max">
              {COLUMNS.map((col) => {
                const columnTasks = tasks.filter(t => (t.status || 'todo') === col.id);
                
                return (
                  <div 
                    key={col.id} 
                    className="w-[340px] h-full flex flex-col bg-[#eceef0]/50 rounded-[32px] p-2"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDrop(e, col.id)}
                  >
                    <div className="px-5 py-4 flex justify-between items-center">
                      <h3 className="font-bold text-[#0F172A] text-[15px]">{col.title}</h3>
                      <span className="bg-white text-[11px] font-bold px-2.5 py-1 rounded-full text-[#64748B] shadow-[0_2px_8px_rgba(0,0,0,0.04)]">
                        {columnTasks.length}
                      </span>
                    </div>

                    <div className="flex-1 overflow-y-auto px-3 pb-4 space-y-3">
                      {columnTasks.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 opacity-60">
                          <div className="w-14 h-14 bg-white shadow-sm rounded-2xl mb-3 flex items-center justify-center border border-[#eceef0]">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="9" y1="3" x2="9" y2="21"/></svg>
                          </div>
                          <span className="text-[12px] font-bold text-[#64748B]">No tasks here</span>
                        </div>
                      ) : (
                        columnTasks
                          .filter(t => (t.title || '').toLowerCase().includes(searchQuery.toLowerCase()))
                          .map(task => {
                        const totalSub = task.subtasks?.length || 0;
                        const doneSub = task.status === 'done' ? totalSub : (task.subtasks?.filter(s => s.status === 'done').length || 0);
                        const pct = totalSub > 0 ? Math.round((doneSub / totalSub) * 100) : 0;
                        const isDone = task.status === 'done' || pct === 100;

                        const getPriorityStyle = (level) => {
                          if (level >= 4) return { bg: 'bg-red-500/50', text: 'text-red-950', border: 'border-2 border-red-500/70' }; // Urgent (Red)
                          if (level === 3) return { bg: 'bg-yellow-500/50', text: 'text-yellow-950', border: 'border-2 border-yellow-500/70' }; // Medium (Yellow)
                          return { bg: 'bg-green-500/50', text: 'text-green-950', border: 'border-2 border-green-500/70' }; // Low (Green)
                        };

                        const getStatusPill = (status) => {
                          if (status === 'done') return 'bg-[#FEF3C7] text-[#D97706]';
                          if (status === 'in_progress') return 'bg-[#eef2ff] text-[#6366f1]';
                          return 'bg-[#f2f4f6] text-[#64748B]';
                        };

                        const pStyle = getPriorityStyle(task.difficultyLevel || 3);
                        const statusPill = getStatusPill(task.status || 'todo');
                        const statusLabel = task.status === 'done' ? 'Done' : (task.status === 'in_progress' ? 'In Progress' : 'To Do');

                        return (
                          <div 
                            key={task.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, task.id)}
                            onClick={() => setSelectedTask(task)}
                            className="group bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.04)] cursor-grab active:cursor-grabbing hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] transition-all overflow-hidden flex flex-col relative border border-[#eceef0]/50"
                          >
                            {/* ── Colored Header with Editable Priority ── */}
                            <div className={`${pStyle.bg} ${pStyle.text} ${pStyle.border} px-4 pt-4 pb-8 flex justify-center items-start transition-colors`} onClick={e => e.stopPropagation()}>
                              <div className="relative group/priority">
                                <div 
                                  className="flex items-center gap-1.5 cursor-pointer font-extrabold uppercase tracking-widest text-[11px] hover:opacity-80 transition-opacity"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenDropdownId(openDropdownId === task.id ? null : task.id);
                                  }}
                                >
                                  {task.difficultyLevel >= 4 ? 'URGENT' : (task.difficultyLevel === 3 ? 'MEDIUM' : 'LOW PRIORITY')}
                                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><polyline points="6 9 12 15 18 9"/></svg>
                                </div>
                                
                                {/* Custom Dropdown Menu */}
                                {openDropdownId === task.id && (
                                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-1 flex flex-col bg-white rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.08)] border border-[#eceef0] p-1.5 z-50 min-w-[140px] animate-in fade-in zoom-in-95 duration-100">
                                    <div 
                                      onClick={(e) => { e.stopPropagation(); updateTaskDifficulty(task.id, 5); setOpenDropdownId(null); }}
                                      className="px-3 py-2 text-[10px] font-bold text-red-600 hover:bg-red-50 rounded-lg cursor-pointer transition-colors text-center uppercase tracking-wide"
                                    >
                                      URGENT
                                    </div>
                                    <div 
                                      onClick={(e) => { e.stopPropagation(); updateTaskDifficulty(task.id, 3); setOpenDropdownId(null); }}
                                      className="px-3 py-2 text-[10px] font-bold text-yellow-600 hover:bg-yellow-50 rounded-lg cursor-pointer transition-colors text-center uppercase tracking-wide"
                                    >
                                      MEDIUM
                                    </div>
                                    <div 
                                      onClick={(e) => { e.stopPropagation(); updateTaskDifficulty(task.id, 1); setOpenDropdownId(null); }}
                                      className="px-3 py-2 text-[10px] font-bold text-green-600 hover:bg-green-50 rounded-lg cursor-pointer transition-colors text-center uppercase tracking-wide"
                                    >
                                      LOW PRIORITY
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                            
                            {/* ── Overlapping White Body ── */}
                            <div className="bg-white rounded-[24px] -mt-5 p-5 relative z-10 flex flex-col flex-1 shadow-[0_-4px_12px_rgba(0,0,0,0.02)] border border-white">
                              <div className="flex justify-between items-start mb-1.5">
                                <span className="text-[11px] text-[#a0aab8] font-medium">Difficulty {task.difficultyLevel || 1}/5</span>
                                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${statusPill}`}>
                                  {statusLabel}
                                </span>
                              </div>
                              
                              <h3 className={`text-[16px] font-bold leading-snug mb-2 ${isDone ? 'line-through text-[#a0aab8]' : 'text-[#0F172A]'}`}>
                                {task.title}
                              </h3>
                              
                              {task.description && (
                                <p className="text-[12px] text-[#64748B] mb-2 line-clamp-2 leading-relaxed">
                                  {task.description}
                                </p>
                              )}
                              
                              {/* Deadline moved here */}
                              {task.deadline && (
                                <div className="flex items-center justify-between w-full mb-1">
                                  <div className="inline-flex items-center gap-1.5 bg-[#f2f4f6] text-[#64748B] px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider">
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                                    Deadline
                                  </div>
                                  <div className="inline-flex items-center bg-white border border-[#eceef0] shadow-[0_2px_8px_rgba(0,0,0,0.04)] text-[#0F172A] px-3.5 py-1 rounded-full text-[11px] font-bold">
                                    {new Date(task.deadline).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                  </div>
                                </div>
                              )}
                              
                              <div className="mt-auto pt-2">
                                <div className="w-full border-t border-dashed border-[#eceef0] mb-4" />
                                <div className="flex justify-between items-center">
                                  <div className="flex items-center gap-1.5">
                                    <span className="text-[18px] font-bold text-[#0F172A] leading-none">{doneSub}/{totalSub}</span>
                                    <span className="text-[11px] font-medium text-[#64748B] mt-1">steps</span>
                                  </div>
                                  <button className="bg-[#0F172A] text-white text-[10px] font-bold px-4 py-2 rounded-full hover:bg-black transition-colors">
                                    View Detail
                                  </button>
                                </div>
                                {/* Mobile Move Select */}
                                <div className="flex md:hidden items-center justify-between mt-3 pt-3 border-t border-[#eceef0]">
                                  <span className="text-[10px] text-[#64748B] font-bold uppercase tracking-wider">Move to:</span>
                                  <select 
                                    value={task.status || 'todo'}
                                    onChange={(e) => {
                                      e.stopPropagation();
                                      updateTaskStatus(task.id, e.target.value);
                                    }}
                                    onClick={(e) => e.stopPropagation()}
                                    className="bg-[#f2f4f6] text-[#0F172A] text-[11px] font-bold rounded-lg px-2 py-1 outline-none border border-[#eceef0]"
                                  >
                                    <option value="todo">To Do</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="done">Done</option>
                                  </select>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                        })
                      )}
                      
                      {/* Quick Add Assignment Button at bottom of column */}
                      {col.id === 'todo' && (
                        <button 
                          onClick={() => setShowAddModal(true)}
                          className="w-full flex items-center justify-center gap-2 py-3 mt-2 border-2 border-dashed border-[#d8dadc] text-[#64748B] font-bold text-[12px] rounded-[16px] hover:bg-white hover:border-[#2563EB] hover:text-[#2563EB] transition-all"
                        >
                          <IcoPlus size={16} />
                          Add Assignment
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* ── Task Details Modal (Stellar Focus Style) ── */}
      {selectedTask && (
        <div className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-[32px] w-full max-w-[640px] max-h-[90vh] flex flex-col shadow-[0_20px_60px_rgba(0,0,0,0.15)] overflow-hidden">
            
            {/* Modal Header */}
            <div className="px-8 py-8 border-b border-[#eceef0] flex justify-between items-start bg-[#f7f9fb]/50">
              <div className="pr-8">
                <h2 className="text-[22px] font-bold text-[#0F172A] leading-tight mb-2">{selectedTask.title}</h2>
                <p className="text-[13px] text-[#64748B] leading-relaxed">{selectedTask.description || "No description provided."}</p>
              </div>
              <button 
                onClick={() => setSelectedTask(null)}
                className="p-2.5 bg-white border border-[#eceef0] shadow-[0_2px_8px_rgba(0,0,0,0.04)] rounded-full hover:bg-[#f2f4f6] transition-colors text-[#424754] shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body: Subtasks List */}
            <div className="p-8 overflow-y-auto flex-1">
              <div className="flex items-center gap-3 mb-6">
                <h3 className="font-bold text-[#0F172A] text-[15px]">AI Subtasks</h3>
                <span className="bg-[#DBEAFE] text-[#2563EB] text-[11px] font-bold py-1 px-2.5 rounded-full">
                  {selectedTask.subtasks?.length || 0}
                </span>
              </div>
              
              <div className="space-y-2">
                {selectedTask.subtasks?.map((sub) => {
                  const isSubtaskDone = selectedTask.status === 'done' || sub.status === 'done';
                  return (
                    <div key={sub.id} className="group bg-white rounded-[20px] p-3 pl-4 pr-4 flex items-center gap-3 hover:bg-[#f7f9fb] border border-transparent hover:border-[#eceef0] transition-all">
                      
                      {/* Checkbox */}
                      <input
                        type="checkbox"
                        checked={isSubtaskDone}
                        onChange={(e) => updateSubtaskStatus(sub.id, e.target.checked ? 'done' : 'pending')}
                        className="w-[20px] h-[20px] rounded-full border-2 border-[#d8dadc] bg-white text-[#2563EB] focus:ring-[#2563EB] cursor-pointer appearance-none checked:bg-[#2563EB] checked:border-[#2563EB] relative after:content-[''] after:absolute after:hidden checked:after:block after:w-1.5 after:h-2.5 after:border-white after:border-r-[2.5px] after:border-b-[2.5px] after:rotate-45 after:left-[5px] after:top-[2.5px] transition-all shrink-0"
                      />

                      {/* Content / Edit Form */}
                      <div className="flex-1 min-w-0">
                        {editingSubtaskId === sub.id ? (
                          <div className="flex items-center gap-3 bg-white p-1 rounded-xl">
                            <input 
                              type="text" 
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              className="flex-1 text-[13px] font-medium border border-[#2563EB] rounded-lg px-3 py-1.5 bg-[#f7f9fb] outline-none"
                              autoFocus
                              onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(sub.id)}
                            />
                            <div className="flex items-center gap-1.5">
                              <input 
                                type="number"
                                value={editMinutes}
                                onChange={(e) => setEditMinutes(e.target.value)}
                                className="w-14 text-[13px] font-medium border border-[#2563EB] rounded-lg px-2 py-1.5 bg-[#f7f9fb] text-center outline-none"
                                min="1"
                              />
                              <span className="text-[11px] font-bold text-[#64748B]">min</span>
                            </div>
                            <button onClick={() => handleSaveEdit(sub.id)} className="w-7 h-7 flex items-center justify-center bg-[#2563EB] text-white hover:bg-[#1D4ED8] rounded-full">
                              <IcoCheck size={14} />
                            </button>
                            <button onClick={() => setEditingSubtaskId(null)} className="w-7 h-7 flex items-center justify-center bg-[#eceef0] text-[#424754] hover:bg-[#d8dadc] rounded-full">
                              <X size={14} />
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-col">
                            <span className={`text-[14px] font-medium truncate ${isSubtaskDone ? 'line-through text-[#a0aab8]' : 'text-[#0F172A]'}`}>
                              {sub.title}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Info & Actions */}
                      {editingSubtaskId !== sub.id && (
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-[11px] font-bold text-[#64748B] bg-[#f2f4f6] px-2 py-1 rounded-full">{sub.estimatedMinutes} min</span>
                          
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button 
                              onClick={() => {
                                setEditingSubtaskId(sub.id);
                                setEditTitle(sub.title);
                                setEditMinutes(sub.estimatedMinutes || 15);
                              }}
                              className="w-7 h-7 flex items-center justify-center text-[#64748B] hover:text-[#2563EB] hover:bg-[#DBEAFE] rounded-full transition-colors"
                              title="Edit"
                            >
                              <Edit2 size={12} />
                            </button>
                            <button 
                              onClick={() => deleteSubtask(sub.id)}
                              className="w-7 h-7 flex items-center justify-center text-[#64748B] hover:text-[#ba1a1a] hover:bg-[#ffdad6] rounded-full transition-colors"
                              title="Delete"
                            >
                              <IcoTrash size={12} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {(!selectedTask.subtasks || selectedTask.subtasks.length === 0) && (
                  <div className="py-10 text-center">
                    <p className="text-[13px] text-[#64748B] font-medium">No subtasks generated yet.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer: Add Subtask Form */}
            <div className="p-6 bg-[#f7f9fb] border-t border-[#eceef0]">
              <form onSubmit={handleAddSubtask} className="flex items-center gap-3">
                <input 
                  type="text" 
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                  placeholder="Add a new step..."
                  className="flex-1 bg-white border border-[#eceef0] rounded-full px-5 py-3 text-[13px] text-[#0F172A] font-medium outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] transition-all shadow-[0_2px_10px_rgba(0,0,0,0.02)]"
                />
                <div className="flex items-center gap-2">
                  <input 
                    type="number"
                    value={newSubtaskMinutes}
                    onChange={(e) => setNewSubtaskMinutes(e.target.value)}
                    placeholder="Min"
                    min="1"
                    className="w-20 bg-white border border-[#eceef0] rounded-full px-4 py-3 text-[13px] text-[#0F172A] font-medium outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-[#DBEAFE] transition-all text-center shadow-[0_2px_10px_rgba(0,0,0,0.02)]"
                  />
                  <span className="text-[12px] font-bold text-[#64748B] mr-1">min</span>
                </div>
                <button 
                  type="submit"
                  disabled={!newSubtaskTitle.trim() || isLoading}
                  className="w-12 h-12 flex items-center justify-center bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-full disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-[0_4px_12px_rgba(37,99,235,0.2)] active:scale-95 shrink-0"
                >
                  <IcoPlus size={20} />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ── Add Assignment Modal ── */}
      {showAddModal && (
        <div className="fixed inset-0 bg-[#0F172A]/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] w-full max-w-[480px] shadow-[0_20px_60px_rgba(0,0,0,0.15)] overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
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

            <form onSubmit={handleAddSubmit} className="p-8 space-y-6">
              <div>
                <label className="block text-[12px] font-bold text-[#424754] uppercase tracking-[0.05em] mb-2">Title</label>
                <input
                  required
                  type="text"
                  value={addFormData.title}
                  onChange={e => setAddFormData({...addFormData, title: e.target.value})}
                  className="w-full bg-[#f7f9fb] border border-[#e0e3e5] rounded-[16px] px-4 py-3 text-[14px] text-[#0F172A] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] outline-none transition-all placeholder:text-[#a0aab8]"
                  placeholder="e.g., Final Project Proposal"
                />
              </div>
              <div>
                <label className="block text-[12px] font-bold text-[#424754] uppercase tracking-[0.05em] mb-2">Description</label>
                <textarea
                  required
                  value={addFormData.description}
                  onChange={e => setAddFormData({...addFormData, description: e.target.value})}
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
                    value={addFormData.deadline}
                    onChange={e => setAddFormData({...addFormData, deadline: e.target.value})}
                    className="w-full bg-[#f7f9fb] border border-[#e0e3e5] rounded-[16px] px-4 py-3 text-[14px] text-[#0F172A] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-bold text-[#424754] uppercase tracking-[0.05em] mb-2">Difficulty (1–5)</label>
                  <input
                    required
                    type="number"
                    min="1" max="5"
                    value={addFormData.difficultyLevel}
                    onChange={e => setAddFormData({...addFormData, difficultyLevel: parseInt(e.target.value)})}
                    className="w-full bg-[#f7f9fb] border border-[#e0e3e5] rounded-[16px] px-4 py-3 text-[14px] text-[#0F172A] focus:bg-white focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB] outline-none transition-all"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-6 py-3 rounded-full text-[14px] font-bold text-[#424754] hover:bg-[#f2f4f6] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-6 py-3 rounded-full text-[14px] font-bold text-white bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 flex items-center gap-2 transition-all active:scale-95 shadow-[0_4px_12px_rgba(0,88,190,0.2)]"
                >
                  {isLoading
                    ? <Loader2 className="animate-spin w-4 h-4" />
                    : <IcoSparkles size={16} />
                  }
                  {isLoading ? 'Generating...' : 'Generate with AI'}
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
