import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Film, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 pt-16 relative overflow-hidden">
      <div className="absolute inset-0 bg-red-glow opacity-20" />
      <div className="absolute top-1/3 left-1/4 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative text-center max-w-md"
      >
        <div className="relative inline-block mb-6">
          <h1 className="font-display text-[120px] md:text-[180px] leading-none text-primary">404</h1>
          <div className="absolute inset-0 flex items-center justify-center">
            <Film className="w-16 h-16 text-white/20" />
          </div>
        </div>

        <h2 className="text-2xl font-bold text-accent mb-3">Page Not Found</h2>
        <p className="text-ink-600 mb-8">
          Looks like this scene didn't make the final cut. The page you're looking for doesn't exist or has been moved.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="btn-primary flex items-center justify-center gap-2">
            <Home className="w-4 h-4" /> Go Home
          </Link>
          <Link to="/movies" className="btn-ghost flex items-center justify-center gap-2">
            <Search className="w-4 h-4" /> Browse Movies
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
