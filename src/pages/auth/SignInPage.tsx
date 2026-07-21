import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AlertCircle, Loader2, Truck, User, Store } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { Logo } from '@/components/ui/Logo';

export function SignInPage() {
  const { signIn } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const { error: err } = await signIn(email, password);
    setSubmitting(false);
    if (err) {
      setError(err);
    } else {
      toast('Welcome back!', 'success');
      navigate(from, { replace: true });
    }
  }

  async function demoLogin(role: 'customer' | 'owner') {
    const demoEmail = role === 'owner' ? 'owner1@chuckwagon.demo' : 'demo@chuckwagon.demo';
    const demoPassword = 'password123';
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError(null);
    setSubmitting(true);
    const { error: err } = await signIn(demoEmail, demoPassword);
    setSubmitting(false);
    if (err) {
      setError(err);
    } else {
      toast(role === 'owner' ? 'Signed in as owner' : 'Signed in as customer', 'success');
      navigate(from, { replace: true });
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-brand-50 via-ink-50 to-white">
      <div className="w-full max-w-md">
        <div className="card p-8 animate-slide-up">
          <div className="flex flex-col items-center text-center mb-6">
            <Logo size="md" />
            <h1 className="mt-4 font-display text-2xl font-bold text-ink-900">Welcome back</h1>
            <p className="mt-1 text-sm text-ink-500">Sign in to manage your trucks and favorites</p>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2 p-3 rounded-xl bg-red-50 text-red-700 text-sm animate-fade-in">
              <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input"
                placeholder="you@example.com"
                autoComplete="email"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input"
                placeholder="••••••••"
                autoComplete="current-password"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? <Loader2 size={18} className="animate-spin" /> : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-ink-100 text-center">
            <p className="text-sm text-ink-500">
              New to ChuckWagon?{' '}
              <Link to="/signup" className="font-semibold text-brand-600 hover:text-brand-700">
                Create an account
              </Link>
            </p>
          </div>

          <div className="mt-6 space-y-2.5">
            <p className="text-center text-xs font-semibold text-ink-500 uppercase tracking-wide">Quick demo access</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => demoLogin('customer')}
                disabled={submitting}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border-2 border-brand-200 hover:border-brand-400 hover:bg-brand-50 text-sm font-semibold text-ink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                <User className="w-4 h-4 text-brand-500 group-hover:scale-110 transition-transform" />
                Customer
              </button>
              <button
                type="button"
                onClick={() => demoLogin('owner')}
                disabled={submitting}
                className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border-2 border-brand-200 hover:border-brand-400 hover:bg-brand-50 text-sm font-semibold text-ink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                <Store className="w-4 h-4 text-brand-500 group-hover:scale-110 transition-transform" />
                Owner
              </button>
            </div>
            <p className="text-center text-xs text-ink-400">No sign-up needed — just click to explore</p>
          </div>
        </div>
      </div>
    </div>
  );
}
