import React, { useEffect, useState } from 'react';
import PomodoroTimer from '../components/PomodoroTimer';
import Sidebar from '../components/Sidebar';
import AIChat from '../components/AIChat';
import FocusAnalyticsChart from '../components/FocusAnalyticsChart';
import { CheckCircle2, User, Plus, Loader2, Trash2, Flame, Sparkles } from 'lucide-react';
import useTaskStore from '../store/taskStore';
import useAuthStore from '../store/authStore';
import useAIStore from '../store/aiStore';
import { useNavigate } from 'react-router-dom';
import api from '../lib/axios';

export default function Dashboard() {
  const { tasks, isLoading, error, fetchTasks, createSchedule, updateSubtaskStatus, deleteTask } = useTaskStore();
  const { user } = useAuthStore();
  const { openChatWithContext } = useAIStore();
  
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    deadline: '',
    difficultyLevel: 3,
  });
  const [focusStats, setFocusStats] = useState({ todayFocusMinutes: 0, sessionsCompleted: 0 });

  const loadFocusStats = async () => {
    try {
      const res = await api.get('/focus/stats');
      setFocusStats(res.data);
    } catch (err) {
      console.error('Failed to load focus stats', err);
    }
  };

  useEffect(() => {
    fetchTasks();
    loadFocusStats();

    const handleFocusEnded = () => {
      loadFocusStats();
    };

    window.addEventListener('focusSessionEnded', handleFocusEnded);
    return () => {
      window.removeEventListener('focusSessionEnded', handleFocusEnded);
    };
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

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 font-sans selection:bg-primary selection:text-white relative">
      <Sidebar />

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-gray-200 px-8 py-5 flex justify-between items-center z-10 sticky top-0">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Hello, {user?.name?.split(' ')[0] || 'User'}! 👋</h2>
            <p className="text-sm text-gray-500 mt-1">Let's crush your tasks today.</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 bg-orange-50 text-orange-600 px-4 py-2 rounded-full font-semibold shadow-sm border border-orange-100">
              <Flame size={20} className="text-orange-500" />
              {focusStats.todayFocusMinutes} min focused today
            </div>
            <button className="md:hidden p-2 text-gray-600">
              <User />
            </button>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="flex-1 overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto space-y-8">
            
            {/* Analytics Chart */}
            <FocusAnalyticsChart />

            {/* Top Stats / Banner */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 text-white shadow-lg shadow-blue-900/20 relative overflow-hidden">
              <div className="relative z-10 md:w-2/3">
                <h3 className="text-2xl font-bold mb-2">AI-Powered Scheduling Active</h3>
                <p className="text-blue-100 mb-6 leading-relaxed">
                  We've rearranged your tasks based on urgency and difficulty using Gemini AI. Focus on what matters most!
                </p>
                <button 
                  onClick={() => setShowModal(true)}
                  className="bg-white text-blue-700 font-semibold px-6 py-2.5 rounded-full shadow-md hover:shadow-lg hover:scale-105 transition-all active:scale-95 flex items-center gap-2"
                >
                  <Plus size={18} />
                  Add New Assignment
                </button>
              </div>
              {/* Decorative circles */}
              <div className="absolute -right-20 -top-20 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
              <div className="absolute right-20 -bottom-20 w-48 h-48 bg-blue-400/20 rounded-full blur-2xl"></div>
            </div>

            {error && (
              <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column: Pomodoro */}
              <div className="lg:col-span-1 space-y-8">
                <PomodoroTimer onSessionCompleted={loadFocusStats} />
              </div>

              {/* Right Column: Priority Task List */}
              <div className="lg:col-span-2">
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 h-full flex flex-col">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-lg font-bold text-gray-800">AI Priority Queue</h3>
                    <div className="text-sm font-medium text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                      {tasks.length} Tasks
                    </div>
                  </div>

                  <div className="space-y-4 flex-1 overflow-y-auto pr-2">
                    {isLoading && tasks.length === 0 ? (
                      <div className="flex justify-center items-center h-32 text-blue-500">
                        <Loader2 className="animate-spin h-8 w-8" />
                      </div>
                    ) : tasks.length === 0 ? (
                      <div className="text-center text-gray-500 py-12">
                        No tasks found. Click "Add New Assignment" to get started!
                      </div>
                    ) : (
                      tasks.map((task) => {
                        const totalSubtasks = task.subtasks?.length || 0;
                        // Jika parent task 'done', anggap progress subtask 100% secara visual saja
                        const completedSubtasks = task.status === 'done' 
                          ? totalSubtasks 
                          : (task.subtasks?.filter(s => s.status === 'done').length || 0);
                        const progressPercent = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;
                        
                        return (
                          <div key={task.id} className="group flex items-start gap-4 p-4 rounded-2xl hover:bg-gray-50 border border-gray-50 hover:border-blue-100 transition-all shadow-sm relative">
                            
                            <button 
                              onClick={() => deleteTask(task.id)}
                              className="absolute top-4 right-4 text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 p-1"
                              title="Delete Task"
                            >
                              <Trash2 size={16} />
                            </button>

                            <div className="mt-1">
                              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center
                                ${task.priorityScore > 80 ? 'border-rose-500 bg-rose-50' : 
                                  task.priorityScore > 50 ? 'border-amber-500 bg-amber-50' : 
                                  'border-blue-500 bg-blue-50'}`}>
                                {(task.status === 'done' || progressPercent === 100) && <CheckCircle2 size={14} className="text-blue-600" />}
                              </div>
                            </div>
                            <div className="flex-1 pr-6">
                              <div className="flex justify-between items-start">
                                <h4 className={`font-semibold text-gray-800 transition-colors ${(task.status === 'done' || progressPercent === 100) ? 'line-through text-gray-400' : ''}`}>
                                  {task.title}
                                </h4>
                                <span className="text-xs font-bold text-gray-400 bg-gray-100 px-2 py-0.5 rounded">Score: {task.priorityScore || 0}</span>
                              </div>
                              <p className="text-sm text-gray-500 mt-1 line-clamp-2">{task.description}</p>
                              
                              <div className="flex gap-2 mt-3 items-center">
                                <span className="px-2.5 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded-md">
                                  Due: {task.deadline ? new Date(task.deadline).toLocaleDateString() : 'No Date'}
                                </span>
                                <span className="px-2.5 py-1 text-xs font-medium bg-indigo-50 text-indigo-600 rounded-md">
                                  Diff: {task.difficultyLevel || 1}/5
                                </span>
                                
                                {/* Progress Bar */}
                                {totalSubtasks > 0 && (
                                  <div className="flex items-center gap-2 ml-auto">
                                    <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                                      <div 
                                        className="h-full bg-blue-500 transition-all duration-500" 
                                        style={{ width: `${progressPercent}%` }}
                                      ></div>
                                    </div>
                                    <span className="text-xs font-medium text-gray-500">{progressPercent}%</span>
                                  </div>
                                )}
                              </div>
                              
                              {/* AI Generated Subtasks */}
                              {task.subtasks && task.subtasks.length > 0 && (
                                <div className="mt-4 pl-4 border-l-2 border-gray-200 space-y-2">
                                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">AI Subtasks</p>
                                  {task.subtasks.map(sub => {
                                    const isSubtaskDone = task.status === 'done' || sub.status === 'done';
                                    return (
                                    <div key={sub.id} className={`flex items-center gap-2 text-sm bg-white p-2 rounded border border-gray-100 transition-all ${isSubtaskDone ? 'opacity-60' : 'text-gray-600'}`}>
                                      <input 
                                        type="checkbox" 
                                        checked={isSubtaskDone}
                                        onChange={(e) => updateSubtaskStatus(sub.id, e.target.checked ? 'done' : 'pending')}
                                        className="rounded text-blue-600 cursor-pointer w-4 h-4" 
                                      />
                                      <span className={isSubtaskDone ? 'line-through' : ''}>{sub.title}</span>
                                      <div className="ml-auto flex items-center gap-1">
                                        {sub.difficultyLevel && (
                                          <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100">
                                            D{sub.difficultyLevel}
                                          </span>
                                        )}
                                        <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded border border-gray-200">
                                          {sub.estimatedMinutes} min
                                        </span>
                                        <button 
                                          onClick={() => openChatWithContext(`Tolong bantu saya memahami konsep ini: "${sub.title}"`)}
                                          className="ml-1 text-[10px] flex items-center gap-1 font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 transition-colors px-2 py-0.5 rounded border border-indigo-100"
                                          title="Ask AI Tutor"
                                        >
                                          <Sparkles size={12} /> Ask AI
                                        </button>
                                      </div>
                                    </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Simple Modal for New Task */}
      {showModal && (
        <div className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl transform transition-all">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Add Assignment</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                <input 
                  required
                  type="text" 
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" 
                  placeholder="e.g., Final Project Proposal" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea 
                  required
                  value={formData.description}
                  onChange={e => setFormData({...formData, description: e.target.value})}
                  className="w-full border border-gray-300 rounded-xl px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" 
                  rows="3"
                  placeholder="Details about the assignment..." 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
                  <input 
                    required
                    type="date" 
                    value={formData.deadline}
                    onChange={e => setFormData({...formData, deadline: e.target.value})}
                    className="w-full border border-gray-300 rounded-xl px-4 py-2 outline-none" 
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Difficulty (1-5)</label>
                  <input 
                    required
                    type="number" 
                    min="1" max="5"
                    value={formData.difficultyLevel}
                    onChange={e => setFormData({...formData, difficultyLevel: parseInt(e.target.value)})}
                    className="w-full border border-gray-300 rounded-xl px-4 py-2 outline-none" 
                  />
                </div>
              </div>
              <div className="mt-8 flex justify-end gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 rounded-xl font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isLoading}
                  className="px-5 py-2.5 rounded-xl font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-70 flex items-center gap-2"
                >
                  {isLoading && <Loader2 className="animate-spin w-4 h-4" />}
                  Generate with AI
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Floating AI Chat Widget */}
      <AIChat />
    </div>
  );
}
