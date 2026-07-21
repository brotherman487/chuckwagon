import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Loader2, Truck, User } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { Logo } from '@/components/ui/Logo';
import type { UserRole } from '@/types';

export function SignUpPage() {
  const { signUp } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('customer');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setSubmitting(true);
    const { error: err } = await signUp(email, password, fullName, role);
    setSubmitting(false);
    if (err) {
      setError(err);
    } else {
      toast('Account created. Welcome to ChuckWagon!', 'success');
      navigate(role === 'owner' ? '/dashboard' : '/', { replace: true });
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-gradient-to-br from-brand-50 via-ink-50 to-white">
      <div className="w-full max-w-md">
        <div className="card p-8 animate-slide-up">
          <div className="flex flex-col items-center text-center mb-6">
            <Logo size="md" />
            <h1 className="mt-4 font-display text-2xl font-bold text-ink-900">Join ChuckWagon</h1>
            <p className="mt-1 text-sm text-ink-500">Discover great food or grow your truck business</p>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-2 p-3 rounded-xl bg-red-50 text-red-700 text-sm animate-fade-in">
              <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="mb-5">
            <label className="block text-sm font-medium text-ink-700 mb-2">I want to...</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('customer')}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  role === 'customer'
                    ? 'border-brand-500 bg-brand-50'
                    : 'border-ink-200 hover:border-ink-300'
                }`}
              >
                <User size={20} className={role === 'customer' ? 'text-brand-500' : 'text-ink-400'} />
                <p className="mt-2 font-semibold text-sm text-ink-900">Find trucks</p>
                <p className="text-xs text-ink-500">Discover & save favorites</p>
              </button>
              <button
                type="button"
                onClick={() => setRole('owner')}
                className={`p-4 rounded-xl border-2 transition-all text-left ${
                  role === 'owner'
                    ? 'border-brand-500 bg-brand-50'
                    : 'border-ink-200 hover:border-ink-300'
                }`}
              >
                <Truck size={20} className={role === 'owner' ? 'text-brand-500' : 'text-ink-400'} />
                <p className="mt-2 font-semibold text-sm text-ink-900">List my truck</p>
                <p className="text-xs text-ink-500">Grow your business</p>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Full name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="input"
                placeholder="Jane Doe"
                autoComplete="name"
              />
            </div>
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
                placeholder="At least 6 characters"
                autoComplete="new-password"
              />
            </div>
            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? <Loader2 size={18} className="animate-spin" /> : 'Create account'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-ink-100 text-center">
            <p className="text-sm text-ink-500">
              Already have an account?{' '}
              <Link to="/signin" className="font-semibold text-brand-600 hover:text-brand-700">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
