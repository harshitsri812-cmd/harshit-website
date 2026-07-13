import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Film, Sparkles, Heart, TrendingUp, Users, Award, Target, Zap } from 'lucide-react';

export default function About() {
  const features = [
    { icon: Sparkles, title: 'AI-Powered Recommendations', desc: 'Our engine analyzes your favorites, ratings, and watch history to suggest movies you\'ll love.' },
    { icon: TrendingUp, title: 'Trending & Popular', desc: 'Stay up-to-date with what\'s trending in the cinema world, updated in real-time.' },
    { icon: Heart, title: 'Personal Collections', desc: 'Build your favorites and watchlist to keep track of movies you love and want to see.' },
    { icon: Award, title: 'Ratings & Reviews', desc: 'Rate movies and share your reviews with the community.' },
  ];

  const stats = [
    { value: '32+', label: 'Movies' },
    { value: '16', label: 'Genres' },
    { value: '∞', label: 'Recommendations' },
    { value: '24/7', label: 'Available' },
  ];

  return (
    <div className="pt-16">
      {/* Hero */}
      <div className="relative h-[50vh] min-h-[400px] overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-ink via-ink-50 to-ink" />
        <div className="absolute inset-0 bg-red-glow opacity-40" />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative text-center px-4"
        >
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-6">
            <Film className="w-8 h-8 text-white" />
          </div>
          <h1 className="font-display text-5xl md:text-7xl text-white mb-4 tracking-wide">
            CINE<span className="text-primary">MATCH</span> AI
          </h1>
          <p className="text-lg md:text-xl text-ink-600 max-w-2xl mx-auto">
            Your personal movie recommendation engine. Discover films tailored to your unique taste.
          </p>
        </motion.div>
      </div>

      <div className="max-w-5xl mx-auto px-4 lg:px-8 py-16">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="glass-card rounded-2xl p-6 text-center"
            >
              <p className="text-3xl md:text-4xl font-bold text-primary">{s.value}</p>
              <p className="text-sm text-ink-600 mt-1">{s.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Mission */}
        <div className="glass-card rounded-2xl p-8 mb-12 text-center">
          <Target className="w-10 h-10 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-accent mb-3">Our Mission</h2>
          <p className="text-ink-600 leading-relaxed max-w-2xl mx-auto">
            We believe finding your next favorite movie shouldn't be overwhelming. CineMatch AI uses your taste profile
            to cut through the noise and deliver personalized recommendations that actually match what you love to watch.
          </p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass-card rounded-2xl p-6"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="font-semibold text-accent mb-2">{f.title}</h3>
                <p className="text-sm text-ink-600 leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>

        {/* Tech */}
        <div className="glass-card rounded-2xl p-8 mb-12">
          <Zap className="w-10 h-10 text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-accent mb-6 text-center">Built with Modern Tech</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Supabase', 'PostgreSQL', 'React Router', 'React Hook Form'].map((t) => (
              <span key={t} className="px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm text-ink-700">{t}</span>
            ))}
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link to="/register" className="btn-primary inline-flex items-center gap-2">
            <Users className="w-5 h-5" /> Join CineMatch Today
          </Link>
        </div>
      </div>
    </div>
  );
}
