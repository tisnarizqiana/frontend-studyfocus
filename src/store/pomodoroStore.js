import { create } from "zustand";
import { playAlarmSound, playTickSound } from "../lib/audio";
import api from "../lib/axios";

const MODES = {
  POMODORO: {
    id: "pomodoro",
    label: "Pomodoro",
    duration: 25 * 60,
    color: "text-blue-600",
    stroke: "stroke-blue-600",
    bg: "bg-blue-600",
  },
  SHORT_BREAK: {
    id: "short_break",
    label: "Short Break",
    duration: 5 * 60,
    color: "text-green-500",
    stroke: "stroke-green-500",
    bg: "bg-green-500",
  },
  LONG_BREAK: {
    id: "long_break",
    label: "Long Break",
    duration: 15 * 60,
    color: "text-purple-500",
    stroke: "stroke-purple-500",
    bg: "bg-purple-500",
  },
};

const usePomodoroStore = create((set, get) => ({
  mode: MODES.POMODORO,
  timeLeft: MODES.POMODORO.duration,
  isRunning: false,
  intervalId: null,
  permission: "default",

  setPermission: (status) => set({ permission: status }),

  setMode: (newMode) => {
    get().pauseTimer();
    set({ mode: newMode, timeLeft: newMode.duration });
  },

  toggleTimer: () => {
    if (get().isRunning) {
      get().pauseTimer();
    } else {
      get().startTimer();
    }
  },

  startTimer: () => {
    if (get().isRunning) return;
    const interval = setInterval(() => {
      const { timeLeft, mode, pauseTimer, handleSessionEnd } = get();
      if (timeLeft > 0) {
        const newTime = timeLeft - 1;
        set({ timeLeft: newTime });
        
        // Suara detak bom di 10 detik terakhir untuk SEMUA mode
        if (newTime <= 10 && newTime > 0) {
          playTickSound(newTime <= 3); // Lebih intens di 3 detik terakhir
        }
      } else {
        pauseTimer();
        handleSessionEnd(mode);
      }
    }, 1000);
    set({ isRunning: true, intervalId: interval });
  },

  pauseTimer: () => {
    const { intervalId } = get();
    if (intervalId) clearInterval(intervalId);
    set({ isRunning: false, intervalId: null });
  },

  stopAndSaveTimer: async () => {
    const { mode, timeLeft, pauseTimer, resetTimer } = get();
    pauseTimer();
    
    // Hitung berapa menit yang sudah berlalu
    const elapsedSeconds = mode.duration - timeLeft;
    const elapsedMinutes = Math.floor(elapsedSeconds / 60);

    // Kalau ada setidaknya 1 menit penuh yang berjalan, kita simpan
    if (elapsedMinutes > 0) {
      try {
        await api.post("/focus", {
          duration: elapsedMinutes,
          type: mode.id,
        });
        window.dispatchEvent(new Event("focusSessionEnded"));
      } catch (err) {
        console.error("Gagal menyimpan sesi fokus parsial", err);
      }
    }
    
    resetTimer();
  },

  resetTimer: () => {
    const { mode, pauseTimer } = get();
    pauseTimer();
    set({ timeLeft: mode.duration });
  },

  handleSessionEnd: async (mode) => {
    // 1. Putar Suara Alarm
    playAlarmSound();

    // 2. Munculkan Notifikasi Desktop
    const { permission } = get();
    if (permission === "granted") {
      const title =
        mode.id === "pomodoro"
          ? "Waktu Fokus Habis!"
          : "Waktu Istirahat Selesai!";
      const body =
        mode.id === "pomodoro"
          ? "Kerja bagus! Saatnya istirahat sejenak."
          : "Ayo kembali fokus belajar!";
      new Notification(title, { body, icon: "/vite.svg" });
    }

    // 3. Simpan Rekor ke Backend
    try {
      await api.post("/focus", {
        duration: Math.floor(mode.duration / 60),
        type: mode.id,
      });
      // Kita bisa trigger event global untuk fetch stats jika perlu,
      // namun untuk sekarang ini cukup menyimpan data
      window.dispatchEvent(new Event("focusSessionEnded"));
    } catch (err) {
      console.error("Gagal menyimpan sesi fokus", err);
    }
  },
}));

export { usePomodoroStore, MODES };
