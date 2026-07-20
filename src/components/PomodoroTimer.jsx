import { useEffect } from "react";
import { playAlarmSound } from "../lib/audio";
import { usePomodoroStore, MODES } from "../store/pomodoroStore";

/* ── Inline SVG icons (thesvg.org style) ─────────────────────────────── */
const IcoVolume = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 010 14.14M15.54 8.46a5 5 0 010 7.07"/>
  </svg>
);
const IcoPlay = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="5 3 19 12 5 21 5 3"/>
  </svg>
);
const IcoPause = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>
  </svg>
);
const IcoReset = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 102.13-9.36L1 10"/>
  </svg>
);
const IcoStop = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <rect x="6" y="6" width="12" height="12" rx="2" />
  </svg>
);

export default function PomodoroTimer({ onSessionCompleted }) {
  const {
    mode,
    timeLeft,
    isRunning,
    setMode,
    toggleTimer,
    resetTimer,
    stopAndSaveTimer,
    setPermission
  } = usePomodoroStore();

  const totalTime = mode.duration;
  const progress = ((totalTime - timeLeft) / totalTime) * 100;

  useEffect(() => {
    if ("Notification" in window) {
      Notification.requestPermission().then((status) => {
        setPermission(status);
      });
    }
  }, [setPermission]);

  const testAudio = () => {
    playAlarmSound();
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  const radius = 95;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const getTheme = (modeId) => {
    switch (modeId) {
      case 'short_break':
        return {
          text: 'text-[#10b981]', // Soft Pastel Green (Emerald)
          bg: 'bg-[#10b981]',
          hoverBg: 'hover:bg-[#059669]',
          shadow: 'shadow-[0_8px_16px_rgba(16,185,129,0.2)]',
          hoverShadow: 'hover:shadow-[0_10px_20px_rgba(16,185,129,0.3)]'
        };
      case 'long_break':
        return {
          text: 'text-[#f43f5e]', // Soft Pastel Red (Rose)
          bg: 'bg-[#f43f5e]',
          hoverBg: 'hover:bg-[#e11d48]',
          shadow: 'shadow-[0_8px_16px_rgba(244,63,94,0.2)]',
          hoverShadow: 'hover:shadow-[0_10px_20px_rgba(244,63,94,0.3)]'
        };
      case 'pomodoro':
      default:
        return {
          text: 'text-[#0ea5e9]', // Soft Pastel Blue (Sky)
          bg: 'bg-[#0ea5e9]',
          hoverBg: 'hover:bg-[#0284c7]',
          shadow: 'shadow-[0_8px_16px_rgba(14,165,233,0.2)]',
          hoverShadow: 'hover:shadow-[0_10px_20px_rgba(14,165,233,0.3)]'
        };
    }
  };

  const theme = getTheme(mode.id);

  return (
    <div className="bg-white rounded-[24px] shadow-[0_4px_20px_rgba(0,0,0,0.03)] flex flex-col items-center relative py-8 px-6">
      
      {/* Header */}
      <div className="flex items-center gap-2 mb-6">
        <h2 className="text-[12px] font-bold text-[#0F172A] uppercase tracking-[0.05em]">Pomodoro Pro</h2>
        <button onClick={testAudio} className="text-[#424754] hover:text-[#0F172A] transition-colors">
          <IcoVolume size={16} />
        </button>
      </div>

      {/* Tabs / Mode Selector */}
      <div className="flex gap-1 mb-10 bg-[#f2f4f6] p-1.5 rounded-full w-full justify-between">
        {Object.values(MODES).map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m)}
            className={`flex-1 py-1.5 text-[12px] font-semibold rounded-full transition-all ${
              mode.id === m.id
                ? "bg-white shadow-[0_2px_8px_rgba(0,0,0,0.04)] text-[#0F172A]"
                : "text-[#64748B] hover:text-[#0F172A]"
            }`}
          >
            {m.label.split(' ')[0]}
            {m.label.includes('Break') && <span className="hidden sm:inline"> Break</span>}
          </button>
        ))}
      </div>

      {/* SVG Circular Progress & Timer */}
      <div className="relative flex justify-center items-center mb-10 w-full max-w-[240px] aspect-square">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="50%"
            cy="50%"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-[#eceef0]"
          />
          <circle
            cx="50%"
            cy="50%"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className={`${theme.text} transition-all duration-1000 ease-linear`}
          />
        </svg>
        <div className={`absolute text-[52px] font-extrabold tracking-tight ${theme.text} transition-colors duration-300`}>
          {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4">
        {/* Play/Pause */}
        <button
          onClick={toggleTimer}
          className={`w-[60px] h-[60px] flex items-center justify-center text-white rounded-full transition-all hover:-translate-y-0.5 ${theme.bg} ${theme.hoverBg} ${theme.shadow} ${theme.hoverShadow}`}
        >
          {isRunning ? <IcoPause size={24} /> : <IcoPlay size={24} className="ml-1" />}
        </button>

        <div className="flex flex-col gap-2">
          {/* Stop & Save */}
          <button
            onClick={stopAndSaveTimer}
            className="w-[52px] h-[52px] flex items-center justify-center bg-white border border-[#eceef0] shadow-[0_4px_12px_rgba(0,0,0,0.04)] text-[#f43f5e] rounded-full hover:bg-[#fff1f2] hover:border-[#fda4af] transition-colors"
            title="Stop & Save Progress"
          >
            <IcoStop size={18} />
          </button>
        </div>

        {/* Reset */}
        <button
          onClick={resetTimer}
          className="w-[52px] h-[52px] flex items-center justify-center bg-white border border-[#eceef0] shadow-[0_4px_12px_rgba(0,0,0,0.04)] text-[#64748B] rounded-full hover:bg-[#f7f9fb] transition-colors"
          title="Reset Timer"
        >
          <IcoReset size={22} />
        </button>
      </div>
    </div>
  );
}
