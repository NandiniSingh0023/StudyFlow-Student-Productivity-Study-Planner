import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, Settings, User } from 'lucide-react';
import { NAV_ITEMS } from './Sidebar';
import NotificationDropdown from './NotificationDropdown';

function getInitials(name = 'Student') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

function TopNavbar({
  user = { name: 'Student User', email: 'student@studyflow.edu' },
  notifications = [],
  onOpenSidebar = () => {},
  onLogout = () => {},
}) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const activeNav = NAV_ITEMS.find((item) =>
    location.pathname.startsWith(item.to)
  );
  const pageTitle = activeNav ? activeNav.label : 'StudyFlow';

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8">
      <div className="flex h-full items-center justify-between gap-4">
        {/* Left: Mobile drawer trigger + current page title */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open navigation menu"
            className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden focus-ring"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">
              {pageTitle}
            </h1>
            <p className="hidden sm:block text-xs text-slate-400 leading-none">
              {todayLabel}
            </p>
          </div>
        </div>

        {/* Right: Notifications & User dropdown */}
        <div className="flex items-center gap-2 sm:gap-3">
          <NotificationDropdown notifications={notifications} />

          <div className="h-6 w-px bg-slate-200 hidden sm:block" />

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              className="flex items-center gap-2.5 rounded-xl py-1.5 pl-1.5 pr-2.5 hover:bg-slate-100 transition-colors focus-ring"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                {getInitials(user?.name)}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-semibold text-slate-900 leading-tight max-w-[140px] truncate">
                  {user?.name || 'Student'}
                </p>
                <p className="text-[11px] text-slate-400 leading-tight max-w-[140px] truncate">
                  {user?.email || ''}
                </p>
              </div>
              <ChevronDown className="h-4 w-4 text-slate-400 hidden sm:block" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-2xl bg-white border border-slate-200 shadow-xl z-40 py-1.5">
                <div className="px-4 py-2.5 border-b border-slate-100 md:hidden">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {user?.name || 'Student'}
                  </p>
                  <p className="text-xs text-slate-400 truncate">
                    {user?.email || ''}
                  </p>
                </div>

                <Link
                  to="/settings"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <User className="h-4 w-4 text-slate-400" />
                  <span>Profile</span>
                </Link>
                <Link
                  to="/settings"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <Settings className="h-4 w-4 text-slate-400" />
                  <span>Preferences</span>
                </Link>

                <div className="my-1 border-t border-slate-100" />

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default TopNavbar;
