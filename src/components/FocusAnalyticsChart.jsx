import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, Activity } from 'lucide-react';
import api from '../lib/axios';
import useTaskStore from '../store/taskStore';

export default function FocusAnalyticsChart() {
  const [data, setData] = useState([]);
  const [taskStats, setTaskStats] = useState({ completed: 0, total: 0, percentage: 0 });
  const [loading, setLoading] = useState(true);
  const { tasks } = useTaskStore();

  useEffect(() => {
    fetchAnalytics();

    const handleFocusSessionEnded = () => {
      fetchAnalytics();
    };

    window.addEventListener('focusSessionEnded', handleFocusSessionEnded);
    return () => {
      window.removeEventListener('focusSessionEnded', handleFocusSessionEnded);
    };
  }, [tasks]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const [weeklyRes, taskRes] = await Promise.all([
        api.get('/analytics/weekly'),
        api.get('/analytics/tasks-completion')
      ]);
      setData(weeklyRes.data);
      setTaskStats(taskRes.data);
    } catch (error) {
      console.error("Gagal mengambil data analitik", error);
    } finally {
      setLoading(false);
    }
  };

  const totalWeeklyFocus = data.reduce((acc, curr) => acc + curr.duration, 0);

  if (loading) {
    return <div className="h-64 flex items-center justify-center bg-gray-50 rounded-2xl animate-pulse">Memuat Analitik...</div>;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      {/* Chart Section */}
      <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Activity size={20} className="text-blue-500" />
              Fokus 7 Hari Terakhir
            </h3>
            <p className="text-sm text-gray-500 mt-1">Total {totalWeeklyFocus} menit minggu ini</p>
          </div>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6B7280' }} />
              <YAxis hide />
              <Tooltip 
                cursor={{ fill: '#F3F4F6' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                formatter={(value) => [`${value} menit`, 'Fokus']}
              />
              <Bar dataKey="duration" radius={[6, 6, 6, 6]}>
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.duration > 0 ? '#3B82F6' : '#E5E7EB'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Task Completion Stats */}
      <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 rounded-3xl text-white flex flex-col justify-between relative overflow-hidden shadow-sm">
        <div className="absolute -right-4 -top-4 opacity-10">
          <TrendingUp size={120} />
        </div>
        
        <div>
          <h3 className="font-bold text-indigo-50 mb-1">Penyelesaian Tugas</h3>
          <p className="text-sm text-indigo-200">Berdasarkan rasio subtask</p>
        </div>
        
        <div className="mt-8">
          <div className="flex items-end gap-2 mb-2">
            <span className="text-5xl font-black">{taskStats.percentage}%</span>
          </div>
          
          <div className="w-full bg-indigo-900/30 rounded-full h-2 mb-3">
            <div 
              className="bg-white rounded-full h-2 transition-all duration-1000"
              style={{ width: `${taskStats.percentage}%` }}
            />
          </div>
          
          <p className="text-sm text-indigo-100 font-medium">
            {taskStats.completed} dari {taskStats.total} langkah terselesaikan.
          </p>
        </div>
      </div>
    </div>
  );
}
