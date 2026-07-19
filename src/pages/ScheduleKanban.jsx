import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import AIChat from '../components/AIChat';
import useTaskStore from '../store/taskStore';
import { Loader2, User, X, Plus, Trash2, Edit2, Check, CheckCircle2, Circle, CalendarSync } from 'lucide-react';
import useAuthStore from '../store/authStore';
import api from '../lib/axios';

export default function ScheduleKanban() {
  const { 
    tasks, 
    isLoading, 
    fetchTasks, 
    updateTaskStatus,
    createSubtask,
    updateSubtaskDetail,
    deleteSubtask,
    updateSubtaskStatus
  } = useTaskStore();
  const { user } = useAuthStore();

  const [selectedTask, setSelectedTask] = useState(null);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [newSubtaskMinutes, setNewSubtaskMinutes] = useState(15);
  const [editingSubtaskId, setEditingSubtaskId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editMinutes, setEditMinutes] = useState(15);
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Update selectedTask when tasks change (so modal stays fresh after mutations)
  useEffect(() => {
    if (selectedTask) {
      const updated = tasks.find(t => t.id === selectedTask.id);
      if (updated) setSelectedTask(updated);
      else setSelectedTask(null);
    }
  }, [tasks]);

  const COLUMNS = [
    { id: 'todo', title: 'To Do', color: 'border-t-4 border-t-gray-300' },
    { id: 'in_progress', title: 'In Progress', color: 'border-t-4 border-t-blue-500' },
    { id: 'done', title: 'Done', color: 'border-t-4 border-t-green-500' },
  ];

  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData('taskId', taskId);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, statusId) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      updateTaskStatus(taskId, statusId);
    }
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

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 font-sans selection:bg-primary selection:text-white relative">
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 px-8 py-5 flex justify-between items-center z-10 sticky top-0">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Task Board</h2>
            <p className="text-sm text-gray-500 mt-1">Drag and drop your tasks across stages. Click to manage subtasks.</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={handleSyncGcal}
              disabled={isSyncing}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl font-medium hover:bg-indigo-100 transition-colors disabled:opacity-50"
            >
              <CalendarSync size={20} />
              {isSyncing ? 'Syncing...' : 'Sync to GCal'}
            </button>
            <button className="md:hidden p-2 text-gray-600">
              <User />
            </button>
          </div>
        </header>

        {/* Kanban Board */}
        <div className="flex-1 overflow-x-auto overflow-y-hidden p-8">
          {isLoading && tasks.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="w-10 h-10 animate-spin text-blue-500" />
            </div>
          ) : (
            <div className="flex gap-6 h-full items-start min-w-max">
              {COLUMNS.map((col) => {
                const columnTasks = tasks.filter(t => (t.status || 'todo') === col.id);
                
                return (
                  <div 
                    key={col.id} 
                    className={`w-80 h-full bg-gray-100/50 rounded-2xl flex flex-col ${col.color}`}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, col.id)}
                  >
                    <div className="p-4 flex justify-between items-center mb-2">
                      <h3 className="font-bold text-gray-700">{col.title}</h3>
                      <span className="bg-white text-xs font-bold px-2 py-1 rounded-full text-gray-500 shadow-sm">
                        {columnTasks.length}
                      </span>
                    </div>

                    <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-3">
                      {columnTasks.map(task => (
                        <div 
                          key={task.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, task.id)}
                          onClick={() => setSelectedTask(task)}
                          className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 cursor-grab active:cursor-grabbing hover:shadow-md hover:border-blue-300 transition-all"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <h4 className="font-semibold text-gray-800 leading-snug">{task.title}</h4>
                          </div>
                          {task.description && (
                            <p className="text-xs text-gray-500 mb-3 line-clamp-2">{task.description}</p>
                          )}
                          <div className="flex justify-between items-center mt-3">
                            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                              Score: {task.priorityScore || 0}
                            </span>
                            <span className="text-xs font-medium text-gray-400">
                              {task.subtasks?.filter(s => s.status === 'done').length}/{task.subtasks?.length} steps
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* Task Details Modal (CRUD Subtasks) */}
      {selectedTask && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl">
            {/* Modal Header */}
            <div className="p-6 border-b border-gray-100 flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-1">{selectedTask.title}</h2>
                <p className="text-sm text-gray-500">{selectedTask.description || "Tidak ada deskripsi."}</p>
              </div>
              <button 
                onClick={() => setSelectedTask(null)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body: Subtasks List */}
            <div className="p-6 overflow-y-auto flex-1 bg-gray-50/50">
              <h3 className="font-semibold text-gray-700 mb-4 flex items-center gap-2">
                AI Subtasks 
                <span className="bg-blue-100 text-blue-700 text-xs py-0.5 px-2 rounded-full">
                  {selectedTask.subtasks?.length || 0}
                </span>
              </h3>
              
              <div className="space-y-3">
                {selectedTask.subtasks?.map((sub) => {
                  const isSubtaskDone = selectedTask.status === 'done' || sub.status === 'done';
                  return (
                  <div key={sub.id} className="group bg-white border border-gray-200 rounded-xl p-3 flex items-start gap-3 hover:border-blue-300 transition-colors">
                    {/* Status Checkbox */}
                    <button 
                      onClick={() => updateSubtaskStatus(sub.id, sub.status === 'done' ? 'pending' : 'done')}
                      className="mt-0.5 flex-shrink-0"
                    >
                      {isSubtaskDone 
                        ? <CheckCircle2 className="text-green-500" size={20} /> 
                        : <Circle className="text-gray-300" size={20} />}
                    </button>

                    {/* Content / Edit Form */}
                    <div className="flex-1 min-w-0">
                      {editingSubtaskId === sub.id ? (
                        <div className="flex items-center gap-2">
                          <input 
                            type="text" 
                            value={editTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="flex-1 text-sm border-b-2 border-blue-500 outline-none px-1 py-0.5 bg-gray-50"
                            autoFocus
                            onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(sub.id)}
                          />
                          <input 
                            type="number"
                            value={editMinutes}
                            onChange={(e) => setEditMinutes(e.target.value)}
                            className="w-16 text-sm border-b-2 border-blue-500 outline-none px-1 py-0.5 bg-gray-50 text-center"
                            min="1"
                          />
                          <span className="text-xs text-gray-500">min</span>
                          <button onClick={() => handleSaveEdit(sub.id)} className="p-1 text-green-600 hover:bg-green-50 rounded">
                            <Check size={16} />
                          </button>
                          <button onClick={() => setEditingSubtaskId(null)} className="p-1 text-gray-400 hover:bg-gray-100 rounded">
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-col">
                          <span className={`text-sm ${isSubtaskDone ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                            {sub.title}
                          </span>
                          <span className="text-[10px] text-gray-400 mt-1">{sub.estimatedMinutes} min</span>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    {editingSubtaskId !== sub.id && (
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => {
                            setEditingSubtaskId(sub.id);
                            setEditTitle(sub.title);
                            setEditMinutes(sub.estimatedMinutes || 15);
                          }}
                          className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit Subtask"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button 
                          onClick={() => deleteSubtask(sub.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Hapus Subtask"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                )})}

                {(!selectedTask.subtasks || selectedTask.subtasks.length === 0) && (
                  <p className="text-sm text-gray-500 italic text-center py-4">Belum ada langkah-langkah untuk tugas ini.</p>
                )}
              </div>
            </div>

            {/* Modal Footer: Add Subtask Form */}
            <div className="p-4 bg-white border-t border-gray-100 rounded-b-3xl">
              <form onSubmit={handleAddSubtask} className="flex items-center gap-3">
                <input 
                  type="text" 
                  value={newSubtaskTitle}
                  onChange={(e) => setNewSubtaskTitle(e.target.value)}
                  placeholder="Tambahkan langkah baru..."
                  className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                />
                <input 
                  type="number"
                  value={newSubtaskMinutes}
                  onChange={(e) => setNewSubtaskMinutes(e.target.value)}
                  placeholder="Menit"
                  min="1"
                  className="w-20 bg-gray-50 border border-gray-200 rounded-xl px-2 py-2.5 text-sm outline-none text-center focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
                />
                <span className="text-sm font-medium text-gray-500">min</span>
                <button 
                  type="submit"
                  disabled={!newSubtaskTitle.trim() || isLoading}
                  className="bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Plus size={20} />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Floating AI Chat Widget */}
      <AIChat />
    </div>
  );
}
