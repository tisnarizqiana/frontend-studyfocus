import React from 'react';
import useAuthStore from '../store/authStore';
import { useNavigate, useLocation, Link } from 'react-router-dom';

/* ── Inline SVG icons (thesvg.org style) ─────────────────────────────── */
const IcoBookOpen = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
  </svg>
);
const IcoLayoutDashboard = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>
  </svg>
);
const IcoTarget = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>
  </svg>
);
const IcoCheckCircle = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
  </svg>
);
const IcoStar = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);
const IcoLogOut = ({ size = 18, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>
  </svg>
);

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <IcoLayoutDashboard size={18} /> },
    { name: 'Tasks (Kanban)', path: '/kanban', icon: <IcoCheckCircle size={18} /> },
    { name: 'Focus Room', path: '/focus', icon: <IcoTarget size={18} /> },
    { name: 'Subscription', path: '/subscription', icon: <IcoStar size={18} /> },
  ];

  return (
    <aside className="w-[280px] bg-[#f7f9fb] hidden md:flex flex-col py-8 pl-8 pr-6">
      <div className="mb-12 pl-2">
        <Link to="/dashboard" className="flex items-center">
          <img src="/Logo StudyFoucs.png" alt="StudyFocus Logo" className="h-14 md:h-16 w-auto object-contain" />
        </Link>
      </div>
      
      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.name}
              to={item.path} 
              className={`flex items-center gap-4 px-5 py-3.5 rounded-full text-[14px] font-medium transition-all ${
                isActive 
                  ? 'bg-[#DBEAFE] text-[#2563EB]' 
                  : 'text-[#424754] hover:bg-white hover:shadow-sm'
              }`}
            >
              <div className={isActive ? 'text-[#2563EB]' : 'text-[#727785]'}>
                {item.icon}
              </div>
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-4">
        {/* User Profile Pill */}
        <div className="flex items-center gap-3 px-4 py-3 bg-[#eceef0] rounded-full">
          <div className="w-10 h-10 rounded-full bg-[#60A5FA] text-white flex items-center justify-center font-bold text-lg uppercase shadow-sm">
            {user?.name?.[0] || 'U'}
          </div>
          <div className="flex-1 overflow-hidden pr-2">
            <p className="text-[13px] font-bold text-[#0F172A] truncate leading-tight">{user?.name || 'Gacor King'}</p>
            <p className="text-[11px] text-[#64748B] capitalize mt-0.5">{user?.role || 'Student'} Plan</p>
          </div>
        </div>
        
        {/* Logout */}
        <button 
          onClick={handleLogout} 
          className="w-full flex items-center gap-3 px-5 py-3 text-[14px] text-[#424754] hover:text-[#2563EB] rounded-full transition-colors font-medium group"
        >
          <div className="text-[#727785] group-hover:text-[#2563EB]">
            <IcoLogOut size={18} />
          </div>
          Logout
        </button>
      </div>
    </aside>
  );
}
