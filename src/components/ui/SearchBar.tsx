import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Mic, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Movie } from '../../types';
import { searchMovies } from '../../services/api';

export default function SearchBar({ compact = false }: { compact?: boolean }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Movie[]>([]);
  const [open, setOpen] = useState(false);
  const [listening, setListening] = useState(false);
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const boxRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    setQuery(searchParams.get('q') ?? '');
  }, [searchParams]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!query.trim()) {
      setResults([]);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      try {
        const r = await searchMovies(query.trim(), 6);
        setResults(r);
        setOpen(true);
      } catch {
        setResults([]);
      }
    }, 250);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [query]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setOpen(false);
    navigate(`/movies?q=${encodeURIComponent(query.trim())}`);
  };

  const voiceSearch = () => {
    const SR = window as unknown as { webkitSpeechRecognition?: new () => unknown; SpeechRecognition?: new () => unknown };
    const Rec = SR.webkitSpeechRecognition ?? SR.SpeechRecognition;
    if (!Rec) {
      setListening(false);
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rec = new (Rec as any)() as any;
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.onstart = () => setListening(true);
    rec.onresult = (e: { results: { 0: { 0: { transcript: string } } } }) => {
      const text = e.results[0][0].transcript;
      setQuery(text);
      navigate(`/movies?q=${encodeURIComponent(text)}`);
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    rec.start();
  };

  return (
    <div ref={boxRef} className={`relative ${compact ? 'w-full max-w-md' : 'w-full max-w-2xl'}`}>
      <form onSubmit={submit} className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-ink-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="Search movies, genres, actors..."
          className="w-full bg-ink-100/80 backdrop-blur-sm border border-white/10 rounded-full pl-11 pr-20 py-2.5 text-sm text-accent placeholder:text-ink-500 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
        />
        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
          {query && (
            <button type="button" onClick={() => { setQuery(''); setResults([]); }} className="p-1 text-ink-500 hover:text-accent">
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={voiceSearch}
            title="Voice search"
            className={`p-1.5 rounded-full transition-colors ${listening ? 'bg-primary text-white animate-pulse' : 'text-ink-500 hover:text-accent'}`}
          >
            <Mic className="w-4 h-4" />
          </button>
        </div>
      </form>

      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute top-full mt-2 w-full glass-card rounded-xl overflow-hidden z-50 shadow-2xl"
          >
            {results.map((m) => (
              <button
                key={m.id}
                onClick={() => { navigate(`/movie/${m.id}`); setOpen(false); setQuery(''); }}
                className="w-full flex items-center gap-3 p-2.5 hover:bg-white/5 transition-colors text-left"
              >
                <img src={m.poster_url} alt="" className="w-10 h-14 rounded object-cover flex-shrink-0" loading="lazy" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-accent truncate">{m.title}</p>
                  <p className="text-xs text-ink-500">{m.release_date?.substring(0, 4)} · {m.language}</p>
                </div>
                <span className="text-xs font-semibold text-primary">{Number(m.user_rating).toFixed(1)}</span>
              </button>
            ))}
            <button
              onClick={submit}
              className="w-full p-2.5 text-center text-sm text-primary hover:bg-white/5 border-t border-white/10"
            >
              See all results
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
