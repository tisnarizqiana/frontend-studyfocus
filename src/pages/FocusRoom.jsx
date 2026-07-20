import React from 'react';
import Sidebar from '../components/Sidebar';
import PomodoroTimer from '../components/PomodoroTimer';
import AIChat from '../components/AIChat';

export default function FocusRoom() {
  return (
    <div className="flex h-screen bg-[#f7f9fb] font-sans relative text-[#0F172A] selection:bg-[#d8e2ff] selection:text-[#001a42]">
      <Sidebar />

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="px-5 py-6 md:px-10 md:py-8 flex justify-between items-center z-10 shrink-0">
          <div>
            <h1 className="text-[26px] font-bold text-[#0F172A] leading-tight tracking-tight">Focus Room</h1>
            <p className="text-[13px] text-[#64748B] mt-1">Deep work zone. Eliminate all distractions.</p>
          </div>
        </header>

        {/* Main Content */}
        <div className="flex-1 flex flex-col items-center justify-center p-5 pb-32 md:p-10 -mt-8 md:-mt-16">
          <div className="w-full max-w-md transform scale-100 md:scale-125 origin-center">
            <PomodoroTimer onSessionCompleted={() => window.dispatchEvent(new Event("focusSessionEnded"))} />
          </div>
          <p className="text-[14px] font-medium text-[#64748B] mt-12 md:mt-24 text-center max-w-md px-4">
            "The successful warrior is the average man, with laser-like focus."<br/>
            <span className="text-[12px] opacity-70">— Bruce Lee</span>
          </p>
        </div>
      </main>

      <AIChat />
    </div>
  );
}
