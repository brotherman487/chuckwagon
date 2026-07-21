import { DollarSign } from 'lucide-react';

export function PriceRange({ range, className = '' }: { range: number; className?: string }) {
  return (
    <div className={`flex items-center gap-0.5 ${className}`}>
      {Array.from({ length: 4 }).map((_, i) => (
        <DollarSign
          key={i}
          size={14}
          className={i < range ? 'text-brand-500' : 'text-ink-200'}
        />
      ))}
    </div>
  );
}
