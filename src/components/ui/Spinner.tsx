export default function Spinner({ size = 'md', label }: { size?: 'sm' | 'md' | 'lg'; label?: string }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12">
      <div className={`${sizes[size]} border-2 border-white/10 border-t-primary rounded-full animate-spin`} />
      {label && <p className="text-ink-600 text-sm">{label}</p>}
    </div>
  );
}
