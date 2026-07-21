import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';

export function NotFoundPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-ink-50 to-white">
      <div className="text-center max-w-md animate-slide-up">
        <div className="flex justify-center mb-6">
          <Logo size="md" />
        </div>
        <p className="font-display text-7xl md:text-8xl font-extrabold text-brand-200">404</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-ink-900">Page not found</h1>
        <p className="mt-2 text-ink-500">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/" className="btn-primary">
            <Home size={18} /> Go home
          </Link>
          <Link to="/search" className="btn-secondary">
            <Compass size={18} /> Browse trucks
          </Link>
        </div>
      </div>
    </div>
  );
}
