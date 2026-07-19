import { useEffect } from "react";
import { Play, Pause, RotateCcw, Volume2 } from "lucide-react";
import { playAlarmSound } from "../lib/audio";
import { usePomodoroStore, MODES } from "../store/pomodoroStore";

export default function PomodoroTimer({ onSessionCompleted }) {
  const {
    mode,
    timeLeft,
    isRunning,
    setMode,
    toggleTimer,
    resetTimer,
    setPermission
  } = usePomodoroStore();

  const totalTime = mode.duration;
  const progress = ((totalTime - timeLeft) / totalTime) * 100;

  // Meminta izin notifikasi saat komponen di-mount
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

  // Variabel untuk SVG Circle
  const radius = 90;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center relative">
      {/* Tombol Test Audio */}
      <button
        onClick={testAudio}
        title="Test Suara Alarm"
        className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
      >
        <Volume2 size={20} />
      </button>

      <h2 className="text-xl font-bold text-gray-800 mb-4">Pomodoro Pro</h2>

      {/* Tabs / Mode Selector */}
      <div className="flex gap-2 mb-6 bg-gray-50 p-1 rounded-lg">
        {Object.values(MODES).map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m)}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
              mode.id === m.id
                ? "bg-white shadow text-gray-800"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* SVG Circular Progress & Timer */}
      <div className="relative flex justify-center items-center mb-8">
        <svg className="w-64 h-64 transform -rotate-90">
          <circle
            cx="128"
            cy="128"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-gray-100"
          />
          <circle
            cx="128"
            cy="128"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className={`${mode.stroke} transition-all duration-1000 ease-linear`}
          />
        </svg>
        <div className={`absolute text-5xl font-mono font-bold ${mode.color}`}>
          {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
        </div>
      </div>

      {/* Controls */}
      <div className="flex gap-4">
        <button
          onClick={toggleTimer}
          className={`p-4 text-white rounded-full shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all ${mode.bg}`}
        >
          {isRunning ? (
            <Pause size={28} />
          ) : (
            <Play size={28} className="ml-1" />
          )}
        </button>
        <button
          onClick={resetTimer}
          className="p-4 bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors"
        >
          <RotateCcw size={28} />
        </button>
      </div>
    </div>
  );
}

