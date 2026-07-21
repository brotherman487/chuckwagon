import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CalendarDays,
  Heart,
  Loader2,
  MapPin,
  Pencil,
  ReceiptText,
  Settings2,
  Star,
  Ticket,
  Trophy,
  Truck,
  Users,
  Utensils,
  Wallet,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { StarRating } from '@/components/ui/StarRating';
import type { LucideIcon } from 'lucide-react';
import { CUSTOMER_PROFILE_MOCK } from '@/data/mockProfiles';
import type { FoodTruck, ReviewWithProfile } from '@/types';

export function ProfilePage() {
  const { user, profile, updateProfile } = useAuth();
  const { toast } = useToast();

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(profile?.full_name || CUSTOMER_PROFILE_MOCK.name);
  const [saving, setSaving] = useState(false);

  const [favCount, setFavCount] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);
  const [recentReviews, setRecentReviews] = useState<ReviewWithProfile[]>([]);
  const [favTrucks, setFavTrucks] = useState<FoodTruck[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setFullName(profile?.full_name || CUSTOMER_PROFILE_MOCK.name);
  }, [profile?.full_name]);

  useEffect(() => {
    if (!user) return;

    let active = true;
    setLoading(true);

    Promise.all([
      supabase.from('favorites').select('truck_id, food_trucks(*)').eq('user_id', user.id).order('created_at', { ascending: false }).limit(3),
      supabase.from('reviews').select('*, food_trucks(name)').eq('user_id', user.id).order('created_at', { ascending: false }).limit(3),
      supabase.from('reviews').select('id').eq('user_id', user.id),
    ]).then(([favs, reviews, allReviews]) => {
      if (!active) return;
      setFavTrucks((favs.data ?? []).map((r: Record<string, unknown>) => r.food_trucks as FoodTruck).filter(Boolean));
      setFavCount((favs.data ?? []).length);
      setRecentReviews((reviews.data as ReviewWithProfile[]) ?? []);
      setReviewCount((allReviews.data ?? []).length);
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [user]);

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

  const displayName = profile?.full_name || CUSTOMER_PROFILE_MOCK.name;
  const username = profile?.full_name ? `@${displayName.toLowerCase().replace(/\s+/g, '')}` : CUSTOMER_PROFILE_MOCK.username;
  const location = CUSTOMER_PROFILE_MOCK.location;
  const memberSince = CUSTOMER_PROFILE_MOCK.memberSince;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <section className="card overflow-hidden">
        <div className="bg-gradient-to-r from-brand-500 via-brand-600 to-brand-700 px-6 py-10 text-white relative">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.45),_transparent_35%)]" />
          <div className="relative flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              <div className="h-24 w-24 rounded-3xl bg-white/15 border border-white/20 backdrop-blur flex items-center justify-center text-3xl font-display font-bold">
                {(displayName || 'U').charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/80">Customer profile account</p>
                <h1 className="font-display text-3xl md:text-4xl font-bold mt-2">{displayName}</h1>
                <p className="mt-1 text-white/80">{username}</p>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-white/90">
                  <span className="inline-flex items-center gap-1.5"><MapPin size={14} /> {location}</span>
                  <span className="inline-flex items-center gap-1.5"><CalendarDays size={14} /> Member since {memberSince}</span>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {CUSTOMER_PROFILE_MOCK.favoriteCuisine.map((item) => (
                    <span key={item} className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white border border-white/20">
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex gap-3">
              {!editing && (
                <button onClick={() => setEditing(true)} className="btn bg-white text-brand-700 hover:bg-brand-50 text-sm">
                  <Pencil size={16} /> Edit profile
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InfoCard icon={Users} label="Favorite cuisine" value={CUSTOMER_PROFILE_MOCK.favoriteCuisine.join(', ')} />
            <InfoCard icon={ReceiptText} label="Profile summary" value={CUSTOMER_PROFILE_MOCK.profileSummary} />
            <InfoCard icon={Wallet} label="Rewards" value={`${CUSTOMER_PROFILE_MOCK.rewards.points} ChuckPoints`} />
          </div>

          {editing && (
            <form onSubmit={handleSave} className="mt-6 flex flex-col sm:flex-row gap-2">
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
                <button type="button" onClick={() => { setEditing(false); setFullName(profile?.full_name || CUSTOMER_PROFILE_MOCK.name); }} className="btn-secondary text-sm">
                  Cancel
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      <section>
        <SectionTitle
          eyebrow="Food preferences"
          title="Used for recommendations"
          description="These mock preferences show how the customer account can personalize discovery."
          icon={Utensils}
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <TagCard title="Favorite cuisines" items={CUSTOMER_PROFILE_MOCK.preferences.favoriteCuisines} />
          <TagCard title="Favorite dishes" items={CUSTOMER_PROFILE_MOCK.preferences.favoriteDishes} />
          <TagCard title="Dietary preferences" items={CUSTOMER_PROFILE_MOCK.preferences.dietaryPreferences} />
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ListSection
          icon={Truck}
          title="Saved trucks"
          description="Like Airbnb favorites."
          items={CUSTOMER_PROFILE_MOCK.savedTrucks.map((truck) => `${truck.name} - ${truck.cuisine} - ${truck.city}`)}
        />
        <ListSection
          icon={Users}
          title="Following"
          description="These trucks send location, specials, event, and menu updates."
          items={CUSTOMER_PROFILE_MOCK.following.map((truck) => `${truck.name} - ${truck.updates.join(', ')}`)}
        />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <PassportCard />
        <RewardsCard />
        <SettingsCard />
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ReviewsCard />
        <OrdersCard />
      </section>

      {/* Live account data from Supabase, if present */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section>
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
    </div>
  );
}

function SectionTitle({ eyebrow, title, description, icon: Icon }: { eyebrow: string; title: string; description: string; icon: LucideIcon }) {
  return (
    <div className="mb-4">
      <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-600 mb-1">
        <Icon size={14} /> {eyebrow}
      </div>
      <h2 className="font-display text-2xl font-bold text-ink-900">{title}</h2>
      <p className="mt-1 text-sm text-ink-500 max-w-2xl">{description}</p>
    </div>
  );
}

function InfoCard({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-ink-100 bg-ink-50 p-4">
      <Icon size={18} className="text-brand-500 mb-2" />
      <p className="text-xs uppercase tracking-wide text-ink-500 font-semibold">{label}</p>
      <p className="mt-1 text-sm text-ink-700 leading-relaxed">{value}</p>
    </div>
  );
}

function TagCard({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="card p-5">
      <h3 className="font-semibold text-ink-900 mb-3">{title}</h3>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <span key={item} className="badge bg-brand-50 text-brand-700">{item}</span>
        ))}
      </div>
    </div>
  );
}

function ListSection({ icon: Icon, title, description, items }: { icon: LucideIcon; title: string; description: string; items: string[] }) {
  return (
    <div className="card p-5">
      <div className="flex items-start gap-3 mb-4">
        <div className="p-2 rounded-xl bg-brand-50 text-brand-600"><Icon size={18} /></div>
        <div>
          <h3 className="font-semibold text-ink-900">{title}</h3>
          <p className="text-sm text-ink-500">{description}</p>
        </div>
      </div>
      <div className="space-y-3">
        {items.map((item) => (
          <div key={item} className="rounded-xl border border-ink-100 bg-white px-4 py-3 text-sm text-ink-700">{item}</div>
        ))}
      </div>
    </div>
  );
}

function PassportCard() {
  const passport = CUSTOMER_PROFILE_MOCK.passport;
  return (
    <div className="card p-5 lg:col-span-1">
      <div className="flex items-center gap-2 mb-4 text-brand-600 font-semibold text-sm uppercase tracking-wide">
        <Trophy size={16} /> Food passport
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Metric label="Trucks tried" value={`${passport.trucksVisited} trucks visited`} />
        <Metric label="Cities explored" value={`${passport.citiesExplored} cities`} />
      </div>
      <div className="mt-4 rounded-xl bg-ink-50 p-4">
        <p className="text-xs uppercase tracking-wide text-ink-500 font-semibold">Favorite meal</p>
        <p className="mt-1 text-sm font-medium text-ink-800">{passport.favoriteMeal}</p>
      </div>
      <div className="mt-4 space-y-2">
        {passport.badges.map((badge) => (
          <div key={badge.name} className="rounded-xl border border-ink-100 px-4 py-3">
            <p className="font-semibold text-ink-900 text-sm">{badge.name}</p>
            <p className="text-xs text-ink-500">{badge.detail}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function RewardsCard() {
  const rewards = CUSTOMER_PROFILE_MOCK.rewards;
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4 text-brand-600 font-semibold text-sm uppercase tracking-wide">
        <Wallet size={16} /> Rewards
      </div>
      <div className="rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 p-5 text-white">
        <p className="text-xs uppercase tracking-[0.2em] text-white/80">Loyalty wallet</p>
        <p className="mt-2 text-3xl font-display font-bold">{rewards.points} ChuckPoints</p>
        <p className="mt-1 text-sm text-white/85">Coupons, discounts, and points in one place.</p>
      </div>
      <div className="mt-4 space-y-2">
        <h4 className="text-sm font-semibold text-ink-900">Coupons</h4>
        {rewards.coupons.map((coupon) => (
          <div key={coupon} className="rounded-xl border border-ink-100 px-4 py-3 text-sm text-ink-700">{coupon}</div>
        ))}
      </div>
      <div className="mt-4 space-y-2">
        <h4 className="text-sm font-semibold text-ink-900">Discounts</h4>
        {rewards.discounts.map((discount) => (
          <div key={discount} className="rounded-xl border border-ink-100 px-4 py-3 text-sm text-ink-700">{discount}</div>
        ))}
      </div>
    </div>
  );
}

function SettingsCard() {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4 text-brand-600 font-semibold text-sm uppercase tracking-wide">
        <Settings2 size={16} /> Account settings
      </div>
      <div className="space-y-2">
        {CUSTOMER_PROFILE_MOCK.settings.map((setting) => (
          <div key={setting} className="flex items-center justify-between rounded-xl border border-ink-100 px-4 py-3 text-sm text-ink-700">
            <span>{setting}</span>
            <span className="text-ink-300">-</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReviewsCard() {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4 text-brand-600 font-semibold text-sm uppercase tracking-wide">
        <Star size={16} /> Reviews
      </div>
      <div className="space-y-3">
        {CUSTOMER_PROFILE_MOCK.reviews.map((review) => (
          <div key={review.truck} className="rounded-xl border border-ink-100 px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <p className="font-semibold text-ink-900 text-sm">{review.truck}</p>
              <span className="text-xs font-semibold text-brand-600">{review.helpfulVotes} helpful</span>
            </div>
            <p className="mt-1 text-sm text-ink-600">{review.comment}</p>
            <p className="mt-1 text-xs text-ink-400">{review.photos} photo{review.photos === 1 ? '' : 's'} attached</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function OrdersCard() {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4 text-brand-600 font-semibold text-sm uppercase tracking-wide">
        <Ticket size={16} /> Orders
      </div>
      <div className="space-y-4">
        <div>
          <h4 className="text-sm font-semibold text-ink-900 mb-2">Active orders</h4>
          <div className="space-y-2">
            {CUSTOMER_PROFILE_MOCK.orders.active.map((order) => (
              <div key={order.receipt} className="rounded-xl border border-ink-100 px-4 py-3 text-sm text-ink-700">
                <div className="flex items-center justify-between gap-3">
                  <span>{order.name}</span>
                  <span className="text-xs font-semibold text-brand-600">{order.status}</span>
                </div>
                <p className="mt-1 text-xs text-ink-400">Receipt {order.receipt}</p>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-ink-900 mb-2">Past orders</h4>
          <div className="space-y-2">
            {CUSTOMER_PROFILE_MOCK.orders.past.map((order) => (
              <div key={order.receipt} className="rounded-xl border border-ink-100 px-4 py-3 text-sm text-ink-700">
                <div className="flex items-center justify-between gap-3">
                  <span>{order.name}</span>
                  <span className="text-xs text-ink-500">{order.status}</span>
                </div>
                <p className="mt-1 text-xs text-ink-400">Receipt {order.receipt}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl bg-ink-50 p-4 text-sm text-ink-700">
          <p className="font-semibold text-ink-900">Receipts</p>
          <p className="mt-1 text-ink-500">{CUSTOMER_PROFILE_MOCK.orders.receipts.join('  •  ')}</p>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-ink-50 px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-ink-500 font-semibold">{label}</p>
      <p className="mt-1 text-sm font-semibold text-ink-900">{value}</p>
    </div>
  );
}
