import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { usePomodoroStore } from '../store/pomodoroStore';

/* ── Inline SVG icons ─────────────────────────────────────────────────── */
const IcoPlay = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <polygon points="5 3 19 12 5 21 5 3"/>
  </svg>
);
const IcoPause = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>
  </svg>
);
const IcoExpand = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>
  </svg>
);
const IcoStop = ({ size = 16, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <rect x="6" y="6" width="12" height="12" rx="2" />
  </svg>
);

export default function FloatingPomodoro() {
  const location = useLocation();
  const navigate = useNavigate();
  const { mode, timeLeft, isRunning, toggleTimer, stopAndSaveTimer } = usePomodoroStore();

  // Show if NOT in /focus AND timer is running or paused mid-session
  const isVisible = location.pathname !== '/focus' && (isRunning || timeLeft < mode.duration);

  if (!isVisible) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timeString = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  const getTheme = (modeId) => {
    switch (modeId) {
      case 'short_break': return { bg: 'bg-[#10b981]', text: 'text-[#10b981]' };
      case 'long_break': return { bg: 'bg-[#f43f5e]', text: 'text-[#f43f5e]' };
      case 'pomodoro':
      default: return { bg: 'bg-[#0ea5e9]', text: 'text-[#0ea5e9]' };
    }
  };

  const theme = getTheme(mode.id);

  return (
    <div className="fixed top-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 bg-white/95 backdrop-blur-sm p-2.5 rounded-full shadow-[0_12px_32px_rgba(0,0,0,0.12)] border border-[#eceef0] animate-in slide-in-from-top-5 fade-in duration-300">
      
      {/* Indicator */}
      <div className={`w-10 h-10 flex items-center justify-center rounded-full ${theme.bg} text-white font-bold text-[14px]`}>
        {mode.label.split(' ')[0][0]} {/* P / S / L */}
      </div>
      
      {/* Time & Label */}
      <div className="flex flex-col pr-3 min-w-[70px]">
        <span className="text-[9px] font-bold text-[#a0aab8] uppercase tracking-wider leading-none mb-1">{mode.label}</span>
        <span className={`text-[20px] font-extrabold leading-none ${theme.text} tracking-tight`}>{timeString}</span>
      </div>
      
      {/* Controls */}
      <div className="flex items-center gap-1.5 border-l border-[#eceef0] pl-2.5">
        <button 
          onClick={toggleTimer}
          className={`w-10 h-10 flex items-center justify-center rounded-full text-white ${theme.bg} hover:opacity-85 transition-opacity active:scale-95`}
        >
          {isRunning ? <IcoPause /> : <IcoPlay className="ml-0.5" />}
        </button>
        <button 
          onClick={stopAndSaveTimer}
          className="w-10 h-10 flex items-center justify-center rounded-full text-[#f43f5e] bg-[#fff1f2] hover:bg-[#ffe4e6] transition-colors active:scale-95"
          title="Stop & Save"
        >
          <IcoStop />
        </button>
        <button 
          onClick={() => navigate('/focus')}
          className="w-10 h-10 flex items-center justify-center rounded-full text-[#64748B] bg-[#f2f4f6] hover:bg-[#eceef0] hover:text-[#0F172A] transition-colors active:scale-95"
          title="Open Focus Room"
        >
          <IcoExpand />
        </button>
      </div>
    </div>
  );
}
