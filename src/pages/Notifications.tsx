import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Bell, Check, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { fetchNotifications, markNotificationRead } from '../services/api';
import { supabase } from '../lib/supabase';
import type { Notification } from '../types';
import { EmptyAuth } from './Favorites';

export default function Notifications() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [notifs, setNotifs] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    fetchNotifications(user.id)
      .then(setNotifs)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  const markRead = async (id: string) => {
    await markNotificationRead(id);
    setNotifs((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = async () => {
    if (!user) return;
    await supabase.from('notifications').update({ read: true }).eq('user_id', user.id);
    setNotifs((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read', 'success');
  };

  const clearAll = async () => {
    if (!user) return;
    await supabase.from('notifications').delete().eq('user_id', user.id);
    setNotifs([]);
    showToast('Notifications cleared', 'info');
  };

  if (!user && !loading) return <EmptyAuth message="Sign in to see notifications" />;

  const unreadCount = notifs.filter((n) => !n.read).length;

  return (
    <div className="pt-20 pb-12 max-w-3xl mx-auto px-4 lg:px-8">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Bell className="w-8 h-8 text-primary" />
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-accent">Notifications</h1>
            <p className="text-ink-600 text-sm">{unreadCount} unread</p>
          </div>
        </div>
        {notifs.length > 0 && (
          <div className="flex gap-2">
            <button onClick={markAllRead} className="btn-ghost text-xs flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" /> Mark all read
            </button>
            <button onClick={clearAll} className="btn-ghost text-xs flex items-center gap-1.5 text-red-400">
              <Trash2 className="w-3.5 h-3.5" /> Clear all
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => <div key={i} className="h-20 rounded-xl bg-ink-100 skeleton" />)}
        </div>
      ) : notifs.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <Bell className="w-12 h-12 text-ink-400 mx-auto mb-4" />
          <p className="text-ink-600">No notifications yet</p>
          <Link to="/movies" className="text-primary text-sm mt-2 inline-block">Browse movies</Link>
        </div>
      ) : (
        <div className="space-y-2">
          {notifs.map((n, i) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className={`glass-card rounded-xl p-4 flex items-start gap-3 ${!n.read ? 'border-primary/30' : ''}`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${!n.read ? 'bg-primary/10' : 'bg-white/5'}`}>
                <Bell className={`w-5 h-5 ${!n.read ? 'text-primary' : 'text-ink-500'}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-semibold text-sm text-accent">{n.title}</p>
                  {!n.read && <span className="w-2 h-2 rounded-full bg-primary" />}
                </div>
                <p className="text-sm text-ink-600 mt-0.5">{n.message}</p>
                <p className="text-xs text-ink-500 mt-1">{new Date(n.created_at).toLocaleString()}</p>
              </div>
              {!n.read && (
                <button onClick={() => markRead(n.id)} className="text-ink-500 hover:text-primary transition-colors" title="Mark as read">
                  <Check className="w-4 h-4" />
                </button>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
