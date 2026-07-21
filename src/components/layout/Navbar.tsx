import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, Heart, LayoutDashboard, LogOut, Menu, Search, Truck, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Logo } from '@/components/ui/Logo';

export function Navbar() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'text-brand-600 bg-brand-50' : 'text-ink-600 hover:text-ink-900 hover:bg-ink-100'
    }`;

  function handleSignOut() {
    signOut();
    navigate('/');
    setMobileOpen(false);
    setMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-ink-100">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex-shrink-0">
            <Logo size="sm" />
          </Link>

          <div className="hidden md:flex items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>Discover</NavLink>
            <NavLink to="/search" className={navLinkClass}>Search</NavLink>
            {user && <NavLink to="/favorites" className={navLinkClass}>Favorites</NavLink>}
            {profile?.role === 'owner' && <NavLink to="/dashboard" className={navLinkClass}>Dashboard</NavLink>}
          </div>

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <div className="relative" ref={menuRef}>
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-ink-100 transition-colors"
                >
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white flex items-center justify-center font-semibold text-sm">
                    {(profile?.full_name || user.email || 'U').charAt(0).toUpperCase()}
                  </div>
                  <span className="text-sm font-medium text-ink-700 max-w-28 truncate">{profile?.full_name || 'Account'}</span>
                  <ChevronDown size={16} className={`text-ink-400 transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
                </button>
                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-ink-100 py-1 animate-scale-in origin-top-right">
                    <Link to="/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink-700 hover:bg-ink-50">
                      <UserIcon size={16} /> Profile
                    </Link>
                    <Link to="/favorites" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink-700 hover:bg-ink-50">
                      <Heart size={16} /> Favorites
                    </Link>
                    {profile?.role === 'owner' && (
                      <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-ink-700 hover:bg-ink-50">
                        <LayoutDashboard size={16} /> Dashboard
                      </Link>
                    )}
                    <div className="border-t border-ink-100 my-1" />
                    <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50">
                      <LogOut size={16} /> Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/signin" className="btn-ghost text-sm">Sign in</Link>
                <Link to="/signup" className="btn-primary text-sm">Get started</Link>
              </>
            )}
          </div>

          <button
            className="md:hidden p-2 rounded-lg text-ink-600 hover:bg-ink-100"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="md:hidden border-t border-ink-100 bg-white animate-slide-up">
          <div className="px-4 py-3 space-y-1">
            <Link to="/" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-ink-700 hover:bg-ink-100">
              <Search size={18} /> Discover
            </Link>
            <Link to="/search" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-ink-700 hover:bg-ink-100">
              <Search size={18} /> Search
            </Link>
            {user && (
              <>
                <Link to="/favorites" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-ink-700 hover:bg-ink-100">
                  <Heart size={18} /> Favorites
                </Link>
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-ink-700 hover:bg-ink-100">
                  <UserIcon size={18} /> Profile
                </Link>
              </>
            )}
            {profile?.role === 'owner' && (
              <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-ink-700 hover:bg-ink-100">
                <LayoutDashboard size={18} /> Dashboard
              </Link>
            )}
            <div className="pt-2 border-t border-ink-100">
              {user ? (
                <button onClick={handleSignOut} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-600 hover:bg-red-50">
                  <LogOut size={18} /> Sign out
                </button>
              ) : (
                <div className="flex flex-col gap-2 px-3 py-2">
                  <Link to="/signin" onClick={() => setMobileOpen(false)} className="btn-secondary w-full justify-center">Sign in</Link>
                  <Link to="/signup" onClick={() => setMobileOpen(false)} className="btn-primary w-full justify-center">
                    <Truck size={16} /> List your truck
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
