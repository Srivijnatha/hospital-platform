import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  FileCheck, 
  Users, 
  Calendar, 
  Clock, 
  FileText, 
  Search, 
  UserRound, 
  LogOut, 
  Activity,
  Heart
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user, logout } = useAuth();

  if (!user) return null;

  const roleLinks = {
    admin: [
      { to: '/admin', label: 'Analytics Dashboard', icon: LayoutDashboard },
      { to: '/admin/applications', label: 'Doctor Applications', icon: FileCheck },
      { to: '/admin/doctors', label: 'Manage Doctors', icon: Users },
    ],
    doctor: [
      { to: '/doctor', label: 'Overview', icon: LayoutDashboard },
      { to: '/doctor/appointments', label: 'My Appointments', icon: Calendar },
      { to: '/doctor/availability', label: 'Configure Timings', icon: Clock },
    ],
    patient: [
      { to: '/patient', label: 'Find a Doctor', icon: Search },
      { to: '/patient/appointments', label: 'My Appointments', icon: Calendar },
      { to: '/patient/medical-records', label: 'Medical History', icon: FileText },
      { to: '/patient/profile', label: 'My Profile', icon: UserRound },
    ]
  };

  const links = roleLinks[user.role] || [];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed bottom-0 top-0 left-0 z-50 flex w-72 flex-col 
        bg-gradient-to-b from-primary-600 to-primary-800 text-white
        transition-transform duration-300 ease-in-out lg:static lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Logo/Branding */}
        <div className="flex h-20 items-center justify-between px-6 border-b border-primary-500/30">
          <Link to="/" className="flex items-center gap-2 font-bold text-2xl tracking-tight">
            <Activity className="h-8 w-8 text-primary-100" />
            <span>MediLavender</span>
          </Link>
          <button 
            onClick={toggleSidebar}
            className="rounded p-1 hover:bg-primary-700 lg:hidden"
          >
            &times;
          </button>
        </div>

        {/* User Profile Summary */}
        <div className="flex flex-col items-center py-6 px-6 border-b border-primary-500/30">
          <div className="relative h-20 w-20 rounded-full border-4 border-primary-400/40 bg-primary-900 overflow-hidden shadow-inner">
            {user.profilePhoto ? (
              <img 
                src={user.profilePhoto.startsWith('/uploads') ? `http://localhost:5000${user.profilePhoto}` : user.profilePhoto} 
                alt={user.name} 
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center font-bold text-2xl text-primary-200 uppercase">
                {user.name.charAt(0)}
              </div>
            )}
          </div>
          <h4 className="mt-3 text-lg font-semibold tracking-wide text-white truncate max-w-full">
            {user.name}
          </h4>
          <span className="text-xs uppercase tracking-widest text-primary-200 mt-1 font-medium bg-primary-700/60 px-2.5 py-0.5 rounded-full">
            {user.role}
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1.5">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end
                onClick={() => {
                  if (window.innerWidth < 1024) toggleSidebar();
                }}
                className={({ isActive }) => `
                  flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-medium tracking-wide
                  transition-all duration-200
                  ${isActive 
                    ? 'bg-white text-primary-700 shadow-md shadow-primary-900/20 font-bold scale-[1.02]' 
                    : 'text-primary-100 hover:bg-primary-700/50 hover:text-white'}
                `}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Logout Section */}
        <div className="p-4 border-t border-primary-500/30">
          <button
            onClick={() => {
              logout();
              window.location.href = '/login';
            }}
            className="flex w-full items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-medium tracking-wide text-primary-100 hover:bg-rose-600/25 hover:text-rose-200 transition-colors"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
