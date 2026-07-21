import { Logo } from '@/components/ui/Logo';
import { Database, ExternalLink } from 'lucide-react';

export function SetupPage() {
  return (
    <div className="min-h-screen bg-ink-50 flex items-center justify-center p-6">
      <div className="max-w-lg w-full card p-8 space-y-6">
        <div className="flex justify-center">
          <Logo size="lg" />
        </div>

        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-xl bg-brand-100 text-brand-600 mx-auto">
            <Database size={24} />
          </div>
          <h1 className="text-2xl font-display font-bold text-ink-900">Supabase setup required</h1>
          <p className="text-ink-600">
            The dev server is running, but the app needs Supabase credentials to load data and auth.
          </p>
        </div>

        <ol className="space-y-3 text-sm text-ink-700 list-decimal list-inside">
          <li>
            Create a project at{' '}
            <a
              href="https://supabase.com/dashboard"
              target="_blank"
              rel="noreferrer"
              className="text-brand-600 hover:text-brand-700 inline-flex items-center gap-1"
            >
              supabase.com/dashboard
              <ExternalLink size={14} />
            </a>
          </li>
          <li>
            Copy your project URL and anon key from <strong>Project Settings → API</strong>
          </li>
          <li>
            Create a <code className="bg-ink-100 px-1.5 py-0.5 rounded text-xs">.env</code> file in the
            project root:
          </li>
        </ol>

        <pre className="bg-ink-900 text-ink-100 rounded-xl p-4 text-xs overflow-x-auto">
{`VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key`}
        </pre>

        <p className="text-sm text-ink-500 text-center">
          Restart the dev server after saving <code className="text-xs">.env</code>, then refresh this page.
        </p>
      </div>
    </div>
  );
}
