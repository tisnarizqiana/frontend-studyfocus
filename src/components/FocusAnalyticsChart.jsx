import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import api from '../lib/axios';
import useTaskStore from '../store/taskStore';

/* ── Inline SVG icons ─────────────────────────────── */
const IcoActivity = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
  </svg>
);
const IcoTrendingUp = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/>
  </svg>
);

export function useFocusAnalytics() {
  const [data, setData] = useState([]);
  const [taskStats, setTaskStats] = useState({ completed: 0, total: 0, percentage: 0 });
  const [loading, setLoading] = useState(true);
  const { tasks } = useTaskStore();

  useEffect(() => {
    fetchAnalytics();
    const handleFocusSessionEnded = () => fetchAnalytics();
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

  return { data, taskStats, loading };
}

export function FocusLogChart({ data, loading }) {
  const totalWeeklyFocus = data.reduce((acc, curr) => acc + curr.duration, 0);

  if (loading) {
    return <div className="h-[280px] w-full flex items-center justify-center bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.03)] animate-pulse">Loading Analytics...</div>;
  }

  return (
    <div className="bg-white p-6 rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col h-[320px]">
      <div className="flex justify-between items-start mb-8 pl-2">
        <div>
          <h3 className="font-bold text-[#0F172A] flex items-center gap-2.5 text-[15px]">
            <div className="p-1.5 bg-[#f2f4f6] text-[#0F172A] rounded-[8px]">
              <IcoActivity size={16} />
            </div>
            Focus Log (7 Days)
          </h3>
          <p className="text-[12px] text-[#64748B] mt-1.5">Total <strong className="text-[#0F172A]">{totalWeeklyFocus} mins</strong> focused this week</p>
        </div>
      </div>
      <div className="flex-1 w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
            <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748B', fontWeight: 500 }} dy={10} />
            <YAxis hide />
            <Tooltip 
              cursor={{ fill: '#f7f9fb' }}
              contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 30px rgba(0, 0, 0, 0.08)', fontSize: '13px', fontWeight: '600' }}
              formatter={(value) => [`${value} min`, 'Focus Time']}
            />
            <Bar dataKey="duration" radius={[20, 20, 20, 20]} barSize={32}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.duration > 0 ? '#2563EB' : '#e6e8ea'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function WeeklyTaskProgress({ taskStats, loading }) {
  if (loading) {
    return <div className="h-[220px] bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.03)] animate-pulse" />;
  }

  return (
    <div className="bg-white p-7 rounded-[24px] flex flex-col justify-between shadow-[0_4px_20px_rgba(0,0,0,0.03)] h-full">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#f2f4f6] text-[#0F172A] text-[10px] font-bold uppercase tracking-[0.05em] rounded-full mb-5">
          <IcoTrendingUp size={12} />
          Completion Ratio
        </div>
        <h3 className="font-bold text-[#0F172A] text-[16px]">Weekly Task Progress</h3>
        <p className="text-[12px] text-[#64748B] mt-1.5 max-w-[200px] leading-relaxed">
          Based on all AI subtasks generated and marked as done.
        </p>
      </div>
      
      <div className="mt-4">
        <div className="flex items-end gap-2 mb-3">
          <span className="text-[48px] font-extrabold text-[#0F172A] tracking-tight leading-none">{taskStats.percentage}<span className="text-[20px] text-[#64748B] ml-1">%</span></span>
        </div>
        
        <div className="w-full bg-[#eceef0] rounded-full h-1.5 mb-3 overflow-hidden">
          <div 
            className="bg-[#2563EB] rounded-full h-full transition-all duration-700 ease-out"
            style={{ width: `${taskStats.percentage}%` }}
          />
        </div>
        
        <p className="text-[11px] text-[#64748B] font-medium">
          <strong className="text-[#0F172A]">{taskStats.completed}</strong> out of {taskStats.total} subtasks completed
        </p>
      </div>
    </div>
  );
}
