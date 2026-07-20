import { create } from 'zustand';
import api from '../lib/axios';

const useTaskStore = create((set, get) => ({
  tasks: [],
  isLoading: false,
  error: null,

  fetchTasks: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/tasks');
      set({ tasks: response.data, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  createSchedule: async (taskData) => {
    set({ isLoading: true, error: null });
    try {
      await api.post('/tasks/generate-schedule', taskData);
      get().fetchTasks(); // Refresh tasks after creating
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },

  updateTaskStatus: async (taskId, newStatus) => {
    try {
      await api.patch(`/tasks/${taskId}/status`, { status: newStatus });
      set((state) => ({
        tasks: state.tasks.map(task => 
          task.id === taskId ? { ...task, status: newStatus } : task
        )
      }));
    } catch (error) {
      console.error("Gagal mengupdate status task:", error);
    }
  },

  updateTaskDifficulty: async (taskId, difficultyLevel) => {
    try {
      // Optimistic update
      set((state) => ({
        tasks: state.tasks.map(task => 
          task.id === taskId ? { ...task, difficultyLevel } : task
        )
      }));
      await api.patch(`/tasks/${taskId}`, { difficultyLevel });
    } catch (error) {
      console.error("Endpoint update difficulty mungkin belum ada di backend:", error);
      // get().fetchTasks(); // Sengaja tidak di-revert agar UI tetap berubah sementara
    }
  },

  deleteTask: async (taskId) => {
    set({ isLoading: true, error: null });
    try {
      await api.delete(`/tasks/${taskId}`);
      set((state) => ({
        tasks: state.tasks.filter(task => task.id !== taskId),
        isLoading: false
      }));
    } catch (error) {
      set({ error: error.response?.data?.error || 'Gagal menghapus tugas', isLoading: false });
    }
  },

  updateSubtaskStatus: async (subtaskId, status) => {
    try {
      await api.patch(`/tasks/subtasks/${subtaskId}`, { status });
      get().fetchTasks(); // Refresh tasks to show updated status
    } catch (error) {
      console.error('Error updating subtask status:', error);
    }
  },

  createSubtask: async (taskId, subtaskData) => {
    try {
      await api.post(`/tasks/${taskId}/subtasks`, subtaskData);
      get().fetchTasks(); // Refresh list agar UI up-to-date
    } catch (error) {
      console.error('Error creating subtask:', error);
    }
  },

  updateSubtaskDetail: async (subtaskId, subtaskData) => {
    try {
      await api.patch(`/tasks/subtasks/${subtaskId}/detail`, subtaskData);
      get().fetchTasks(); // Refresh
    } catch (error) {
      console.error('Error updating subtask detail:', error);
    }
  },

  deleteSubtask: async (subtaskId) => {
    try {
      await api.delete(`/tasks/subtasks/${subtaskId}`);
      get().fetchTasks(); // Refresh
    } catch (error) {
      console.error('Error deleting subtask:', error);
    }
  }
}));

export default useTaskStore;
