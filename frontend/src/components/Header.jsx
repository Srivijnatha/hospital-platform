import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Bell, Sun, Moon, Menu } from 'lucide-react';
import api from '../utils/api';

const Header = ({ toggleSidebar }) => {
  const location = useLocation();
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Initialize Dark Mode
  useEffect(() => {
    const isDark = localStorage.getItem('theme') === 'dark' || 
      (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    if (darkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
      setDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
      setDarkMode(true);
    }
  };

  // Fetch Notifications
  const fetchNotifications = async () => {
    try {
      const res = await api.get('/auth/notifications');
      setNotifications(res.data);
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    // Poll notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  const markAsRead = async (id) => {
    try {
      await api.put(`/auth/notifications/${id}/read`);
      // Update local state
      setNotifications(prev => 
        prev.map(n => n._id === id ? { ...n, read: true } : n)
      );
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  // Generate Breadcrumbs
  const getBreadcrumbs = () => {
    const pathnames = location.pathname.split('/').filter(x => x);
    if (pathnames.length === 0) return [{ label: 'Home', path: '/' }];
    
    return pathnames.map((value, index) => {
      const path = `/${pathnames.slice(0, index + 1).join('/')}`;
      const label = value.charAt(0).toUpperCase() + value.slice(1).replace('-', ' ');
      return { label, path };
    });
  };

  const breadcrumbs = getBreadcrumbs();
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-100 bg-white px-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition-colors duration-300">
      
      {/* Left Section: Mobile Menu & Breadcrumbs */}
      <div className="flex items-center gap-4">
        <button 
          onClick={toggleSidebar}
          className="rounded-lg p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 lg:hidden text-slate-500 dark:text-slate-400"
        >
          <Menu className="h-6 w-6" />
        </button>

        {/* Breadcrumb Navigation */}
        <nav className="hidden md:flex items-center gap-1.5 text-sm font-medium text-slate-500 dark:text-slate-400">
          <Link to="/" className="hover:text-primary-600 transition-colors">Home</Link>
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={crumb.path}>
              <span className="text-slate-300 dark:text-slate-600">/</span>
              {idx === breadcrumbs.length - 1 ? (
                <span className="text-slate-800 dark:text-slate-200 font-semibold">{crumb.label}</span>
              ) : (
                <Link to={crumb.path} className="hover:text-primary-600 transition-colors">{crumb.label}</Link>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Right Section: Dark Mode, Notifications, Profile Toggle */}
      <div className="flex items-center gap-3">
        
        {/* Dark Mode Button */}
        <button
          onClick={toggleDarkMode}
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-50 hover:text-primary-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-primary-400 transition-colors"
          title="Toggle Dark/Light Mode"
        >
          {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        {/* Notification Bell with Panel */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative rounded-xl p-2 text-slate-500 hover:bg-slate-50 hover:text-primary-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-primary-400 transition-colors"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-3.5 w-80 rounded-2xl border border-slate-100 bg-white py-2 shadow-xl ring-1 ring-black/5 dark:border-slate-800 dark:bg-slate-900 z-50">
              <div className="flex items-center justify-between px-4 py-2 border-b border-slate-50 dark:border-slate-800">
                <span className="font-bold text-slate-800 dark:text-slate-100">Notifications</span>
                {unreadCount > 0 && (
                  <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-semibold text-primary-600 dark:bg-primary-950/40 dark:text-primary-400">
                    {unreadCount} new
                  </span>
                )}
              </div>

              {/* Notification List */}
              <div className="max-h-80 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="px-4 py-6 text-center text-sm text-slate-400">
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div 
                      key={n._id}
                      onClick={() => {
                        if (!n.read) markAsRead(n._id);
                      }}
                      className={`flex flex-col px-4 py-3 text-left transition-colors cursor-pointer border-b border-slate-50/50 dark:border-slate-800/50
                        ${n.read ? 'hover:bg-slate-50 dark:hover:bg-slate-800/40' : 'bg-primary-50/20 dark:bg-primary-950/10 hover:bg-primary-50/30'}
                      `}
                    >
                      <div className="flex justify-between items-start gap-1">
                        <span className={`text-sm font-semibold ${n.read ? 'text-slate-700 dark:text-slate-300' : 'text-slate-900 dark:text-slate-100'}`}>
                          {n.title}
                        </span>
                        {!n.read && (
                          <span className="h-2 w-2 rounded-full bg-primary-500 mt-1.5 shrink-0" />
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 leading-normal">
                        {n.message}
                      </p>
                      <span className="mt-1.5 text-[9px] text-slate-400">
                        {new Date(n.createdAt).toLocaleDateString()} at {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};

export default Header;
