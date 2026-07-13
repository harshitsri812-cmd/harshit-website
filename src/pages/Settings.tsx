import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { User, Save, Trash2, Bell, Shield, Palette } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabase';
import { EmptyAuth } from './Favorites';

interface ProfileForm {
  display_name: string;
  bio: string;
  avatar_url: string;
}

export default function Settings() {
  const { user, profile, refreshProfile, signOut } = useAuth();
  const { showToast } = useToast();
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<'profile' | 'notifications' | 'security' | 'appearance'>('profile');

  const { register, handleSubmit, watch, formState: { errors } } = useForm<ProfileForm>({
    defaultValues: {
      display_name: profile?.display_name ?? '',
      bio: profile?.bio ?? '',
      avatar_url: profile?.avatar_url ?? '',
    },
  });

  if (!user) return <EmptyAuth message="Sign in to access settings" />;

  const onSubmit = async (data: ProfileForm) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          display_name: data.display_name,
          bio: data.bio,
          avatar_url: data.avatar_url || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id);
      if (error) throw error;
      await refreshProfile();
      showToast('Profile updated successfully', 'success');
    } catch {
      showToast('Failed to update profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'appearance', label: 'Appearance', icon: Palette },
  ] as const;

  return (
    <div className="pt-20 pb-12 max-w-4xl mx-auto px-4 lg:px-8">
      <h1 className="text-3xl font-bold text-accent mb-8">Settings</h1>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Tabs */}
        <div className="flex md:flex-col gap-1 overflow-x-auto md:w-48 flex-shrink-0">
          {tabs.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  tab === t.id ? 'bg-primary/10 text-primary' : 'text-ink-600 hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="flex-1">
          {tab === 'profile' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-accent mb-4">Edit Profile</h2>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="flex items-center gap-4 mb-4">
                  {watch('avatar_url') ? (
                    <img src={watch('avatar_url')} alt="" className="w-20 h-20 rounded-full object-cover" />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-ink-200 flex items-center justify-center">
                      <User className="w-8 h-8 text-ink-500" />
                    </div>
                  )}
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-ink-700 mb-1.5">Avatar URL</label>
                    <input
                      type="url"
                      {...register('avatar_url')}
                      placeholder="https://example.com/avatar.jpg"
                      className="input-field text-sm"
                    />
                    <p className="text-xs text-ink-500 mt-1">Paste an image URL to set your avatar</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1.5">Display Name</label>
                  <input
                    type="text"
                    {...register('display_name', { required: 'Display name is required' })}
                    className="input-field"
                  />
                  {errors.display_name && <p className="text-xs text-red-400 mt-1">{errors.display_name.message}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-ink-700 mb-1.5">Bio</label>
                  <textarea
                    {...register('bio')}
                    rows={4}
                    placeholder="Tell us about yourself..."
                    className="input-field resize-none"
                  />
                </div>

                <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                  {saving ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Save className="w-4 h-4" /> Save Changes</>}
                </button>
              </form>
            </motion.div>
          )}

          {tab === 'notifications' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-semibold text-accent mb-2">Notification Preferences</h2>
              {['New movie recommendations', 'Trending movies this week', 'Replies to your reviews', 'Newsletter'].map((n, i) => (
                <div key={n} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
                  <span className="text-sm text-ink-700">{n}</span>
                  <Toggle defaultOn={i < 2} />
                </div>
              ))}
            </motion.div>
          )}

          {tab === 'security' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-semibold text-accent mb-2">Security</h2>
              <div className="space-y-3">
                <div className="p-4 rounded-lg bg-white/5">
                  <p className="text-sm text-accent font-medium">Email</p>
                  <p className="text-sm text-ink-600">{user.email}</p>
                </div>
                <div className="p-4 rounded-lg bg-white/5">
                  <p className="text-sm text-accent font-medium">Account ID</p>
                  <p className="text-sm text-ink-600 font-mono">{user.id}</p>
                </div>
                <button
                  onClick={async () => { await signOut(); showToast('Signed out', 'info'); }}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium hover:bg-red-500/20 transition-colors"
                >
                  <Trash2 className="w-4 h-4" /> Sign Out
                </button>
              </div>
            </motion.div>
          )}

          {tab === 'appearance' && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card rounded-2xl p-6">
              <h2 className="text-lg font-semibold text-accent mb-4">Appearance</h2>
              <div className="p-4 rounded-lg bg-white/5 mb-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-accent font-medium">Dark Mode</span>
                  <div className="w-12 h-6 bg-primary rounded-full flex items-center justify-end px-1">
                    <div className="w-4 h-4 bg-white rounded-full" />
                  </div>
                </div>
                <p className="text-xs text-ink-500 mt-1">Dark mode is always on. CineMatch looks best in the dark.</p>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

function Toggle({ defaultOn = false }: { defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn);
  return (
    <button
      onClick={() => setOn(!on)}
      className={`w-12 h-6 rounded-full transition-colors flex items-center px-1 ${on ? 'bg-primary justify-end' : 'bg-ink-200 justify-start'}`}
    >
      <div className="w-4 h-4 bg-white rounded-full transition-transform" />
    </button>
  );
}
