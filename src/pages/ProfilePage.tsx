import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Heart, Loader2, Pencil, Star, Utensils } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { StarRating } from '@/components/ui/StarRating';
import type { FoodTruck, ReviewWithProfile } from '@/types';

export function ProfilePage() {
  const { user, profile, updateProfile } = useAuth();
  const { toast } = useToast();

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [saving, setSaving] = useState(false);

  const [favCount, setFavCount] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [recentReviews, setRecentReviews] = useState<ReviewWithProfile[]>([]);
  const [favTrucks, setFavTrucks] = useState<FoodTruck[]>([]);
  const [loading, setLoading] = useState(true);

  useState(() => {
    if (!user) return;
    Promise.all([
      supabase.from('favorites').select('truck_id, food_trucks(*)').eq('user_id', user.id).order('created_at', { ascending: false }).limit(3),
      supabase.from('reviews').select('*, food_trucks(name)').eq('user_id', user.id).order('created_at', { ascending: false }).limit(3),
      supabase.from('reviews').select('id').eq('user_id', user.id),
    ]).then(([favs, reviews, allReviews]) => {
      setFavTrucks((favs.data ?? []).map((r: Record<string, unknown>) => r.food_trucks as FoodTruck).filter(Boolean));
      setFavCount((favs.data ?? []).length);
      setRecentReviews((reviews.data as ReviewWithProfile[]) ?? []);
      setReviewCount((allReviews.data ?? []).length);
      setLoading(false);
    });
  });

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    await updateProfile({ full_name: fullName });
    setSaving(false);
    setEditing(false);
    toast('Profile updated');
  }

  if (!user) return null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="card p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="h-20 w-20 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white flex items-center justify-center font-display text-2xl font-bold flex-shrink-0">
            {(profile?.full_name || user.email || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            {editing ? (
              <form onSubmit={handleSave} className="flex flex-col sm:flex-row gap-2">
                <input
                  className="input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your name"
                />
                <div className="flex gap-2">
                  <button type="submit" disabled={saving} className="btn-primary text-sm">
                    {saving ? <Loader2 size={16} className="animate-spin" /> : 'Save'}
                  </button>
                  <button type="button" onClick={() => { setEditing(false); setFullName(profile?.full_name || ''); }} className="btn-secondary text-sm">
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
                <h1 className="font-display text-2xl font-bold text-ink-900">
                  {profile?.full_name || 'ChuckWagon Member'}
                </h1>
                <p className="text-sm text-ink-500">{user.email}</p>
                <span className="mt-1.5 inline-flex badge bg-brand-50 text-brand-700 capitalize">{profile?.role}</span>
              </>
            )}
          </div>
          {!editing && (
            <button onClick={() => setEditing(true)} className="btn-ghost text-sm">
              <Pencil size={16} /> Edit
            </button>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="card p-5 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-red-50 text-red-500"><Heart size={22} /></div>
          <div>
            <p className="font-display text-2xl font-bold text-ink-900">{loading ? '—' : favCount}</p>
            <p className="text-sm text-ink-500">Favorites</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-brand-50 text-brand-500"><Star size={22} /></div>
          <div>
            <p className="font-display text-2xl font-bold text-ink-900">{loading ? '—' : reviewCount}</p>
            <p className="text-sm text-ink-500">Reviews written</p>
          </div>
        </div>
      </div>

      {/* Recent favorites */}
      <section className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-bold text-ink-900">Recent favorites</h2>
          <Link to="/favorites" className="text-sm font-semibold text-brand-600 hover:text-brand-700">View all</Link>
        </div>
        {loading ? (
          <div className="card p-8 text-center text-ink-400"><Loader2 size={24} className="animate-spin mx-auto" /></div>
        ) : favTrucks.length === 0 ? (
          <div className="card p-8 text-center">
            <Heart size={28} className="mx-auto text-ink-300 mb-2" />
            <p className="text-ink-500 text-sm">No favorites yet.</p>
            <Link to="/search" className="mt-3 inline-flex btn-secondary text-sm">Discover trucks</Link>
          </div>
        ) : (
          <div className="space-y-2">
            {favTrucks.map((t) => (
              <Link key={t.id} to={`/trucks/${t.id}`} className="card p-4 flex items-center gap-3 hover:shadow-card-hover transition-all">
                <div className="h-12 w-12 rounded-lg overflow-hidden bg-ink-100 flex-shrink-0">
                  {t.image_url && <img src={t.image_url} alt="" className="h-full w-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-ink-900 text-sm truncate">{t.name}</p>
                  <p className="text-xs text-ink-500">{t.cuisine_type} · {t.city}</p>
                </div>
                <StarRating rating={Number(t.rating)} size={12} showValue />
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Recent reviews */}
      <section>
        <h2 className="font-display text-lg font-bold text-ink-900 mb-4">Your recent reviews</h2>
        {loading ? (
          <div className="card p-8 text-center text-ink-400"><Loader2 size={24} className="animate-spin mx-auto" /></div>
        ) : recentReviews.length === 0 ? (
          <div className="card p-8 text-center">
            <AlertCircle size={28} className="mx-auto text-ink-300 mb-2" />
            <p className="text-ink-500 text-sm">You haven't written any reviews yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {recentReviews.map((r) => (
              <div key={r.id} className="card p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Utensils size={16} className="text-brand-400" />
                    <span className="font-semibold text-sm text-ink-900">
                      {(r as unknown as { food_trucks?: { name: string } }).food_trucks?.name || 'Truck'}
                    </span>
                  </div>
                  <StarRating rating={r.rating} size={12} />
                </div>
                {r.comment && <p className="text-sm text-ink-600">{r.comment}</p>}
                <p className="mt-1 text-xs text-ink-400">{new Date(r.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
