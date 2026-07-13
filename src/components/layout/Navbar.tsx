import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Film, Home, Flame, Star, Sparkles, Heart, Bookmark, User, LogOut, Settings, LayoutDashboard, Bell, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import SearchBar from '../ui/SearchBar';
import { fetchNotifications } from '../../services/api';
import type { Notification } from '../../types';

const navLinks = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/movies', label: 'Movies', icon: Film },
  { to: '/trending', label: 'Trending', icon: Flame },
  { to: '/top-rated', label: 'Top Rated', icon: Star },
  { to: '/recommended', label: 'For You', icon: Sparkles },
  { to: '/categories', label: 'Categories', icon: Film },
];

export default function Navbar() {
  const { user, profile, isAdmin, signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifs, setNotifs] = useState<Notification[]>([]);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    if (user) {
      fetchNotifications(user.id).then(setNotifs).catch(() => {});
    }
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    setProfileOpen(false);
    showToast('Signed out successfully', 'info');
    navigate('/');
  };

  const unreadCount = notifs.filter((n) => !n.read).length;

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-ink/95 backdrop-blur-xl border-b border-white/5' : 'bg-gradient-to-b from-black/80 to-transparent'
      }`}>
        <nav className="max-w-[1600px] mx-auto px-4 lg:px-8 h-16 flex items-center gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
              <Film className="w-5 h-5 text-white" />
            </div>
            <span className="font-display text-xl tracking-wide text-white hidden sm:block">
              CINE<span className="text-primary">MATCH</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive ? 'text-primary' : 'text-ink-700 hover:text-accent'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* Search */}
          <div className="flex-1 max-w-md hidden md:block">
            <SearchBar compact />
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-2 ml-auto">
            {user ? (
              <>
                <Link to="/notifications" className="relative p-2 rounded-lg hover:bg-white/5 transition-colors hidden sm:block" title="Notifications">
                  <Bell className="w-5 h-5 text-ink-700" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-primary text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* Profile dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 p-1 pr-2 rounded-lg hover:bg-white/5 transition-colors"
                  >
                    {profile?.avatar_url ? (
                      <img src={profile.avatar_url} alt="" className="w-8 h-8 rounded-full object-cover" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-ink-200 flex items-center justify-center text-sm font-semibold text-accent">
                        {profile?.display_name?.charAt(0).toUpperCase() ?? 'U'}
                      </div>
                    )}
                    <ChevronDown className={`w-4 h-4 text-ink-600 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {profileOpen && (
                      <>
                        <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                        <motion.div
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          className="absolute right-0 top-full mt-2 w-56 glass-card rounded-xl overflow-hidden z-50 shadow-2xl"
                        >
                          <div className="p-3 border-b border-white/5">
                            <p className="text-sm font-semibold text-accent truncate">{profile?.display_name}</p>
                            <p className="text-xs text-ink-500 truncate">{user.email}</p>
                          </div>
                          <div className="p-1.5">
                            <DropdownLink to="/profile" icon={User} label="Profile" onClick={() => setProfileOpen(false)} />
                            <DropdownLink to="/favorites" icon={Heart} label="Favorites" onClick={() => setProfileOpen(false)} />
                            <DropdownLink to="/watchlist" icon={Bookmark} label="Watchlist" onClick={() => setProfileOpen(false)} />
                            <DropdownLink to="/settings" icon={Settings} label="Settings" onClick={() => setProfileOpen(false)} />
                            {isAdmin && <DropdownLink to="/admin" icon={LayoutDashboard} label="Admin Dashboard" onClick={() => setProfileOpen(false)} />}
                          </div>
                          <div className="p-1.5 border-t border-white/5">
                            <button
                              onClick={handleSignOut}
                              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-ink-700 hover:bg-white/5 hover:text-primary transition-colors"
                            >
                              <LogOut className="w-4 h-4" />
                              Sign Out
                            </button>
                          </div>
                        </motion.div>
                      </>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link to="/login" className="px-4 py-2 text-sm font-medium text-ink-700 hover:text-accent transition-colors">
                  Sign In
                </Link>
                <Link to="/register" className="btn-primary text-sm">
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-white/5 transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 lg:hidden bg-ink/95 backdrop-blur-xl pt-16"
          >
            <div className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-4rem)]">
              <div className="md:hidden mb-4">
                <SearchBar />
              </div>
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-colors ${
                        isActive ? 'bg-primary/10 text-primary' : 'text-ink-700 hover:bg-white/5'
                      }`
                    }
                  >
                    <Icon className="w-5 h-5" />
                    {link.label}
                  </NavLink>
                );
              })}
              <div className="pt-4 border-t border-white/5 space-y-1">
                {user ? (
                  <>
                    <MobileLink to="/profile" icon={User} label="Profile" onClick={() => setMobileOpen(false)} />
                    <MobileLink to="/favorites" icon={Heart} label="Favorites" onClick={() => setMobileOpen(false)} />
                    <MobileLink to="/watchlist" icon={Bookmark} label="Watchlist" onClick={() => setMobileOpen(false)} />
                    <MobileLink to="/settings" icon={Settings} label="Settings" onClick={() => setMobileOpen(false)} />
                    {isAdmin && <MobileLink to="/admin" icon={LayoutDashboard} label="Admin" onClick={() => setMobileOpen(false)} />}
                    <button
                      onClick={() => { handleSignOut(); setMobileOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-ink-700 hover:bg-white/5"
                    >
                      <LogOut className="w-5 h-5" />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <div className="flex flex-col gap-2 pt-2">
                    <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-ghost text-center">Sign In</Link>
                    <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary text-center">Sign Up</Link>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function DropdownLink({ to, icon: Icon, label, onClick }: { to: string; icon: typeof User; label: string; onClick: () => void }) {
  return (
    <Link to={to} onClick={onClick} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-ink-700 hover:bg-white/5 hover:text-accent transition-colors">
      <Icon className="w-4 h-4" />
      {label}
    </Link>
  );
}

function MobileLink({ to, icon: Icon, label, onClick }: { to: string; icon: typeof User; label: string; onClick: () => void }) {
  return (
    <Link to={to} onClick={onClick} className="flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium text-ink-700 hover:bg-white/5">
      <Icon className="w-5 h-5" />
      {label}
    </Link>
  );
}
