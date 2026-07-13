import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export default function Pagination({ page, totalPages, onPageChange }: Props) {
  if (totalPages <= 1) return null;

  const pages: (number | string)[] = [];
  const add = (p: number | string) => pages.push(p);

  if (page > 2) add(1);
  if (page > 3) add('...');
  for (let i = Math.max(1, page - 1); i <= Math.min(totalPages, page + 1); i++) add(i);
  if (page < totalPages - 2) add('...');
  if (page < totalPages - 1) add(totalPages);

  return (
    <div className="flex items-center justify-center gap-1.5 mt-8">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="w-9 h-9 rounded-lg flex items-center justify-center bg-ink-100 border border-white/10 text-accent hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      {pages.map((p, i) =>
        typeof p === 'number' ? (
          <button
            key={i}
            onClick={() => onPageChange(p)}
            className={`min-w-9 h-9 px-2 rounded-lg text-sm font-medium transition-colors ${
              p === page ? 'bg-primary text-white' : 'bg-ink-100 border border-white/10 text-accent hover:bg-white/10'
            }`}
          >
            {p}
          </button>
        ) : (
          <span key={i} className="text-ink-500 px-1">…</span>
        )
      )}
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="w-9 h-9 rounded-lg flex items-center justify-center bg-ink-100 border border-white/10 text-accent hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
