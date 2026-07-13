import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { Film, Mail, Lock, User, Eye, EyeOff, UserPlus, CheckCircle } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface FormValues {
  displayName: string;
  email: string;
  password: string;
  confirmPassword: string;
  terms: boolean;
}

export default function Register() {
  const { signUp } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<FormValues>();

  const password = watch('password');

  const onSubmit = async (data: FormValues) => {
    setLoading(true);
    const { error } = await signUp(data.email, data.password, data.displayName);
    setLoading(false);
    if (error) {
      showToast(error, 'error');
    } else {
      showToast('Account created! Welcome to CineMatch.', 'success');
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-20 pb-10 relative overflow-hidden">
      <div className="absolute inset-0 bg-red-glow opacity-30" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md glass-card p-8 rounded-2xl"
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
              <Film className="w-6 h-6 text-white" />
            </div>
            <span className="font-display text-2xl text-white">CINE<span className="text-primary">MATCH</span></span>
          </Link>
          <h1 className="text-2xl font-bold text-accent">Create Account</h1>
          <p className="text-ink-500 text-sm mt-1">Join thousands of movie lovers</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Field label="Display Name" error={errors.displayName?.message}>
            <User className="w-5 h-5 text-ink-500" />
            <input
              type="text"
              {...register('displayName', { required: 'Display name is required', minLength: { value: 2, message: 'Min 2 characters' } })}
              placeholder="John Doe"
              className="input-field pl-11"
            />
          </Field>

          <Field label="Email" error={errors.email?.message}>
            <Mail className="w-5 h-5 text-ink-500" />
            <input
              type="email"
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Invalid email' },
              })}
              placeholder="you@example.com"
              className="input-field pl-11"
            />
          </Field>

          <Field label="Password" error={errors.password?.message}>
            <Lock className="w-5 h-5 text-ink-500" />
            <input
              type={showPass ? 'text' : 'password'}
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 6, message: 'Min 6 characters' },
              })}
              placeholder="••••••••"
              className="input-field pl-11 pr-11"
            />
            <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 hover:text-accent">
              {showPass ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </Field>

          <Field label="Confirm Password" error={errors.confirmPassword?.message}>
            <Lock className="w-5 h-5 text-ink-500" />
            <input
              type={showPass ? 'text' : 'password'}
              {...register('confirmPassword', {
                required: 'Please confirm password',
                validate: (v) => v === password || 'Passwords do not match',
              })}
              placeholder="••••••••"
              className="input-field pl-11"
            />
          </Field>

          <label className="flex items-start gap-2 text-sm text-ink-600 cursor-pointer">
            <input
              type="checkbox"
              {...register('terms', { required: 'You must accept the terms' })}
              className="w-4 h-4 mt-0.5 rounded border-white/20 bg-ink-100 text-primary focus:ring-primary"
            />
            <span>I agree to the <a href="#" onClick={(e) => e.preventDefault()} className="text-primary">Terms</a> and <a href="#" onClick={(e) => e.preventDefault()} className="text-primary">Privacy Policy</a></span>
          </label>
          {errors.terms && <p className="text-xs text-red-400">{errors.terms.message}</p>}

          <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2">
            {loading ? <Spinner /> : <><UserPlus className="w-5 h-5" /> Create Account</>}
          </button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10" /></div>
          <div className="relative flex justify-center"><span className="bg-ink-50 px-3 text-xs text-ink-500">OR</span></div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => showToast('Social sign-up is a UI demo', 'info')} className="flex items-center justify-center gap-2 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-ink-700 hover:bg-white/10 transition-colors">Google</button>
          <button onClick={() => showToast('Social sign-up is a UI demo', 'info')} className="flex items-center justify-center gap-2 py-2.5 rounded-lg bg-white/5 border border-white/10 text-sm text-ink-700 hover:bg-white/10 transition-colors">Facebook</button>
        </div>

        <p className="text-center text-sm text-ink-600 mt-6">
          Already have an account? <Link to="/login" className="text-primary font-semibold hover:text-primary/80">Sign in</Link>
        </p>

        <div className="mt-6 p-3 rounded-lg bg-primary/5 border border-primary/20 flex items-center gap-2 text-xs text-ink-600">
          <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
          Email verification UI is shown for demo purposes. Your account is active immediately.
        </div>
      </motion.div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium text-ink-700 mb-1.5">{label}</label>
      <div className="relative flex items-center">{children}</div>
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  );
}

function Spinner() {
  return <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />;
}
