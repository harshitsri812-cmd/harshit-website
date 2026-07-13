import { Link } from 'react-router-dom';
import { Film, Twitter, Instagram, Youtube, Github, Mail } from 'lucide-react';
import { useState } from 'react';
import { useToast } from '../../context/ToastContext';

export default function Footer() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');

  const subscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    showToast('Subscribed! Check your inbox for updates.', 'success');
    setEmail('');
  };

  return (
    <footer className="bg-ink-50 border-t border-white/5 mt-16">
      {/* Newsletter */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="glass-card p-8 md:p-12 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-red-glow opacity-50" />
          <div className="relative">
            <h2 className="text-2xl md:text-3xl font-bold text-accent mb-2">Stay in the Scene</h2>
            <p className="text-ink-600 mb-6 max-w-md mx-auto">
              Get the latest movie recommendations, trending releases, and personalized picks delivered weekly.
            </p>
            <form onSubmit={subscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="input-field flex-1"
              />
              <button type="submit" className="btn-primary whitespace-nowrap">Subscribe</button>
            </form>
          </div>
        </div>
      </div>

      {/* Links */}
      <div className="max-w-7xl mx-auto px-4 pb-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Film className="w-4 h-4 text-white" />
              </div>
              <span className="font-display text-lg text-white">CINE<span className="text-primary">MATCH</span></span>
            </div>
            <p className="text-sm text-ink-500 leading-relaxed">
              AI-powered movie recommendations tailored to your taste. Discover your next favorite film.
            </p>
          </div>

          <FooterColumn title="Explore" links={[
            { label: 'Home', to: '/' },
            { label: 'Movies', to: '/movies' },
            { label: 'Trending', to: '/trending' },
            { label: 'Top Rated', to: '/top-rated' },
            { label: 'Categories', to: '/categories' },
          ]} />

          <FooterColumn title="Account" links={[
            { label: 'Sign In', to: '/login' },
            { label: 'Sign Up', to: '/register' },
            { label: 'Favorites', to: '/favorites' },
            { label: 'Watchlist', to: '/watchlist' },
            { label: 'Settings', to: '/settings' },
          ]} />

          <FooterColumn title="Company" links={[
            { label: 'About', to: '/about' },
            { label: 'Contact', to: '/contact' },
          ]} />
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-white/5">
          <p className="text-sm text-ink-500">© 2024 CineMatch AI. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <SocialLink icon={Twitter} />
            <SocialLink icon={Instagram} />
            <SocialLink icon={Youtube} />
            <SocialLink icon={Github} />
            <SocialLink icon={Mail} />
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: { label: string; to: string }[] }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-accent mb-3">{title}</h3>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.label}>
            <Link to={l.to} className="text-sm text-ink-500 hover:text-primary transition-colors">{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SocialLink({ icon: Icon }: { icon: typeof Twitter }) {
  return (
    <a href="#" onClick={(e) => e.preventDefault()} className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-ink-600 hover:bg-primary hover:text-white hover:border-primary transition-colors">
      <Icon className="w-4 h-4" />
    </a>
  );
}
