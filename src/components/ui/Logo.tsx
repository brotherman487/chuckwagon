import { Truck } from 'lucide-react';

export function Logo({ size = 'md', className = '' }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const dims = { sm: 'h-8 w-8', md: 'h-10 w-10', lg: 'h-12 w-12' }[size];
  const text = { sm: 'text-lg', md: 'text-xl', lg: 'text-2xl' }[size];

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className={`${dims} rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-glow`}>
        <Truck className="text-white" size={size === 'sm' ? 18 : size === 'md' ? 22 : 26} />
      </div>
      <span className={`font-display ${text} font-extrabold tracking-tight text-ink-900`}>
        Chuck<span className="text-brand-500">Wagon</span>
      </span>
    </div>
  );
}
