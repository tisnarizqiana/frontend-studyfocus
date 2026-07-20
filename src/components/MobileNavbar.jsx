import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import useAIStore from '../store/aiStore';

/* ── Inline SVG icons ─────────────────────────────────────────────────── */
const IcoHome = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
);
const IcoList = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
);
const IcoTarget = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
);
const IcoStar = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
);
const IcoSparkles = ({ size = 22, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 3l1.912 5.813a2 2 0 001.272 1.272L21 12l-5.813 1.912a2 2 0 00-1.272 1.272L12 21l-1.912-5.813a2 2 0 00-1.272-1.272L3 12l5.813-1.912a2 2 0 001.272-1.272L12 3z"/></svg>
);

export default function MobileNavbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { toggleChat } = useAIStore();

  const navItems = [
    { name: 'Home', path: '/dashboard', icon: <IcoHome /> },
    { name: 'Tasks', path: '/kanban', icon: <IcoList /> },
    { name: 'Focus', path: '/focus', icon: <IcoTarget /> },
    { name: 'Pro', path: '/subscription', icon: <IcoStar /> },
  ];

  // Do not show on auth pages or landing page
  const hideOnPaths = ['/', '/login', '/register'];
  if (hideOnPaths.includes(location.pathname)) return null;

  return (
    <div className="md:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] flex items-center gap-3 w-[90%] max-w-[400px]">
      
      {/* The Main Pill Bar */}
      <div className="flex-1 bg-[#eceef0]/80 backdrop-blur-xl border border-white/40 rounded-[32px] p-2 flex items-center justify-between shadow-[0_12px_40px_rgba(0,0,0,0.12)]">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.name}
              onClick={() => navigate(item.path)}
              className={`relative flex items-center justify-center gap-2 px-4 h-12 rounded-full transition-all duration-300 ${
                isActive 
                  ? 'bg-white shadow-[0_4px_12px_rgba(0,0,0,0.06)] flex-1 text-[#0F172A]' 
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              <div className={`${isActive ? 'text-[#0F172A]' : 'text-[#64748B]'}`}>
                {item.icon}
              </div>
              {/* Only show label if active */}
              {isActive && (
                <span className="text-[13px] font-bold tracking-tight animate-in fade-in zoom-in-95 duration-300">
                  {item.name}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Standalone AI Button (Blue) */}
      <button 
        onClick={toggleChat}
        className="w-[64px] h-[64px] shrink-0 rounded-[32px] bg-gradient-to-b from-[#3b82f6] to-[#2563eb] text-white flex items-center justify-center shadow-[0_12px_30px_rgba(37,99,235,0.4)] border-[3px] border-white active:scale-95 transition-all"
        title="Open AI Tutor"
      >
        <IcoSparkles />
      </button>

    </div>
  );
}
