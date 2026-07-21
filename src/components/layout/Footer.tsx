import { Link } from 'react-router-dom';
import { Facebook, Instagram, Twitter, Truck } from 'lucide-react';
import { Logo } from '@/components/ui/Logo';

export function Footer() {
  return (
    <footer className="bg-ink-900 text-ink-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <div className="bg-white/95 rounded-xl px-3 py-2 inline-block">
              <Logo size="sm" />
            </div>
            <p className="mt-4 text-sm text-ink-400 leading-relaxed max-w-xs">
              The marketplace to discover, follow, and support thousands of food trucks across the United States.
            </p>
            <div className="flex gap-3 mt-4">
              {[Instagram, Twitter, Facebook].map((Icon, i) => (
                <a key={i} href="#" className="p-2 rounded-lg bg-ink-800 hover:bg-brand-600 transition-colors" aria-label="Social link">
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-white text-sm mb-3">Discover</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/search" className="hover:text-brand-400 transition-colors">Find trucks</Link></li>
              <li><Link to="/search?sort=rating" className="hover:text-brand-400 transition-colors">Top rated</Link></li>
              <li><Link to="/search?cuisine=Mexican" className="hover:text-brand-400 transition-colors">By cuisine</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white text-sm mb-3">For owners</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/signup" className="hover:text-brand-400 transition-colors">List your truck</Link></li>
              <li><Link to="/dashboard" className="hover:text-brand-400 transition-colors">Owner dashboard</Link></li>
              <li><a href="#" className="hover:text-brand-400 transition-colors">Resources</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white text-sm mb-3">Company</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-brand-400 transition-colors">About</a></li>
              <li><a href="#" className="hover:text-brand-400 transition-colors">Privacy</a></li>
              <li><a href="#" className="hover:text-brand-400 transition-colors">Terms</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-ink-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-ink-500">© {new Date().getFullYear()} ChuckWagon. All rights reserved.</p>
          <p className="text-sm text-ink-500 flex items-center gap-1.5">
            Made with <Truck size={14} className="text-brand-500" /> for food truck lovers
          </p>
        </div>
      </div>
    </footer>
  );
}
