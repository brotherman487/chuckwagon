import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, ExternalLink, Globe, Heart, Loader2, MapPin, Phone, Star, Utensils } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/Toast';
import { useFavorite } from '@/hooks/useFavorite';
import { StarRating } from '@/components/ui/StarRating';
import { PriceRange } from '@/components/ui/PriceRange';
import { TruckCard } from '@/components/trucks/TruckCard';
import { DAYS_OF_WEEK } from '@/types';
import type { FoodTruck, MenuItem, TruckLocation, ReviewWithProfile } from '@/types';

export function TruckDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const { isFavorited, toggle: toggleFav, loading: favLoading } = useFavorite(id!);

  const [truck, setTruck] = useState<FoodTruck | null>(null);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [locations, setLocations] = useState<TruckLocation[]>([]);
  const [reviews, setReviews] = useState<ReviewWithProfile[]>([]);
  const [similar, setSimilar] = useState<FoodTruck[]>([]);
  const [loading, setLoading] = useState(true);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      supabase.from('food_trucks').select('*').eq('id', id).maybeSingle(),
      supabase.from('menu_items').select('*').eq('truck_id', id).order('category', { ascending: true }),
      supabase.from('truck_locations').select('*').eq('truck_id', id).order('is_current', { ascending: false }),
      supabase.from('reviews').select('*, profiles:profiles(full_name, avatar_url)').eq('truck_id', id).order('created_at', { ascending: false }),
    ]).then(async ([t, m, l, r]) => {
      const truckData = t.data as FoodTruck;
      setTruck(truckData);
      setMenu((m.data as MenuItem[]) ?? []);
      setLocations((l.data as TruckLocation[]) ?? []);
      setReviews((r.data as ReviewWithProfile[]) ?? []);
      setLoading(false);

      if (truckData?.cuisine_type) {
        const { data: sim } = await supabase
          .from('food_trucks')
          .select('*')
          .eq('cuisine_type', truckData.cuisine_type)
          .neq('id', id)
          .eq('is_active', true)
          .order('rating', { ascending: false })
          .limit(3);
        setSimilar((sim as FoodTruck[]) ?? []);
      }
    });
  }, [id]);

  async function submitReview(e: FormEvent) {
    e.preventDefault();
    if (!user || !id) return;
    setSubmittingReview(true);
    const { data, error } = await supabase
      .from('reviews')
      .insert({ truck_id: id, user_id: user.id, rating: reviewRating, comment: reviewComment })
      .select('*, profiles:profiles(full_name, avatar_url)')
      .maybeSingle();
    if (error) {
      toast(error.message, 'error');
    } else if (data) {
      setReviews([data as ReviewWithProfile, ...reviews]);
      setReviewComment('');
      toast('Review posted', 'success');
      const { data: updated } = await supabase.from('food_trucks').select('*').eq('id', id).maybeSingle();
      if (updated) setTruck(updated as FoodTruck);
    }
    setSubmittingReview(false);
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 flex items-center justify-center">
        <Loader2 size={32} className="animate-spin text-brand-500" />
      </div>
    );
  }

  if (!truck) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-ink-900">Truck not found</h1>
        <Link to="/search" className="mt-4 inline-flex btn-primary">Browse trucks</Link>
      </div>
    );
  }

  const menuByCategory = menu.reduce<Record<string, MenuItem[]>>((acc, item) => {
    const cat = item.category || 'Other';
    (acc[cat] ??= []).push(item);
    return acc;
  }, {});

  return (
    <div className="animate-fade-in">
      {/* Cover */}
      <div className="relative h-56 md:h-72 bg-ink-800 overflow-hidden">
        {truck.cover_url && (
          <img src={truck.cover_url} alt="" className="h-full w-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 to-ink-950/20" />
        <div className="absolute top-4 left-4">
          <Link to="/search" className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/90 backdrop-blur-sm text-ink-800 text-sm font-medium hover:bg-white transition-colors">
            <ArrowLeft size={16} /> Back
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header card */}
        <div className="-mt-16 relative">
          <div className="card p-6 md:p-8">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-shrink-0">
                <div className="h-28 w-28 md:h-32 md:w-32 rounded-2xl overflow-hidden border-4 border-white shadow-lg bg-ink-100">
                  {truck.image_url ? (
                    <img src={truck.image_url} alt={truck.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-ink-300">
                      <Utensils size={40} />
                    </div>
                  )}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl md:text-3xl font-bold text-ink-900">{truck.name}</h1>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      {truck.cuisine_type && <span className="badge bg-brand-50 text-brand-700">{truck.cuisine_type}</span>}
                      <PriceRange range={truck.price_range} />
                      <StarRating rating={Number(truck.rating)} showValue reviewCount={truck.review_count} />
                    </div>
                  </div>
                  {user && (
                    <button
                      onClick={toggleFav}
                      disabled={favLoading}
                      className={`btn-secondary flex-shrink-0 ${isFavorited ? 'border-red-200 bg-red-50 text-red-600 hover:bg-red-100' : ''}`}
                    >
                      <Heart size={18} className={isFavorited ? 'fill-red-500 text-red-500' : ''} />
                      <span className="hidden sm:inline">{isFavorited ? 'Saved' : 'Save'}</span>
                    </button>
                  )}
                </div>
                <p className="mt-3 text-ink-600 leading-relaxed">{truck.description}</p>
                <div className="mt-4 flex flex-wrap gap-4 text-sm text-ink-500">
                  {truck.city && (
                    <span className="flex items-center gap-1.5">
                      <MapPin size={16} className="text-brand-400" /> {truck.city}, {truck.state}
                    </span>
                  )}
                  {truck.phone && (
                    <a href={`tel:${truck.phone}`} className="flex items-center gap-1.5 hover:text-brand-600">
                      <Phone size={16} className="text-brand-400" /> {truck.phone}
                    </a>
                  )}
                  {truck.website && (
                    <a href={truck.website} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 hover:text-brand-600">
                      <Globe size={16} className="text-brand-400" /> Website <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
          {/* Left: Menu + Reviews */}
          <div className="lg:col-span-2 space-y-8">
            {/* Menu */}
            <section>
              <h2 className="font-display text-xl font-bold text-ink-900 mb-4 flex items-center gap-2">
                <Utensils size={20} className="text-brand-500" /> Menu
              </h2>
              {menu.length === 0 ? (
                <p className="text-ink-500 text-sm">No menu items listed yet.</p>
              ) : (
                <div className="space-y-6">
                  {Object.entries(menuByCategory).map(([category, items]) => (
                    <div key={category}>
                      <h3 className="text-sm font-semibold text-ink-500 uppercase tracking-wide mb-3">{category}</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {items.map((item) => (
                          <div key={item.id} className={`card p-4 flex gap-3 ${!item.is_available ? 'opacity-50' : ''}`}>
                            {item.image_url && (
                              <div className="h-16 w-16 rounded-xl overflow-hidden flex-shrink-0 bg-ink-100">
                                <img src={item.image_url} alt={item.name} className="h-full w-full object-cover" loading="lazy" />
                              </div>
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <h4 className="font-semibold text-ink-900 text-sm">{item.name}</h4>
                                <span className="font-semibold text-brand-600 text-sm whitespace-nowrap">${item.price.toFixed(2)}</span>
                              </div>
                              {item.description && <p className="mt-0.5 text-xs text-ink-500 line-clamp-2">{item.description}</p>}
                              {!item.is_available && <span className="text-xs text-red-500 font-medium">Unavailable</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Reviews */}
            <section>
              <h2 className="font-display text-xl font-bold text-ink-900 mb-4">
                Reviews ({reviews.length})
              </h2>

              {/* Write review */}
              {user ? (
                <form onSubmit={submitReview} className="card p-5 mb-6">
                  <h3 className="font-semibold text-ink-900 mb-3">Leave a review</h3>
                  <div className="flex items-center gap-1 mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <button key={i} type="button" onClick={() => setReviewRating(i + 1)} className="p-0.5 hover:scale-110 transition-transform">
                        <Star size={24} className={i < reviewRating ? 'fill-brand-400 text-brand-400' : 'fill-ink-100 text-ink-200'} />
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Share your experience..."
                    rows={3}
                    className="input resize-none"
                  />
                  <button type="submit" disabled={submittingReview} className="mt-3 btn-primary text-sm">
                    {submittingReview ? <Loader2 size={16} className="animate-spin" /> : 'Post review'}
                  </button>
                </form>
              ) : (
                <div className="card p-5 mb-6 text-center">
                  <p className="text-ink-600 text-sm">
                    <Link to="/signin" className="font-semibold text-brand-600 hover:text-brand-700">Sign in</Link> to leave a review.
                  </p>
                </div>
              )}

              {/* Review list */}
              {reviews.length === 0 ? (
                <p className="text-ink-500 text-sm">No reviews yet. Be the first!</p>
              ) : (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <div key={review.id} className="card p-5">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="h-10 w-10 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center font-semibold text-sm">
                          {(review.profiles?.full_name || 'A').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-ink-900 text-sm">{review.profiles?.full_name || 'Anonymous'}</p>
                          <StarRating rating={review.rating} size={12} />
                        </div>
                        <span className="ml-auto text-xs text-ink-400">
                          {new Date(review.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                      {review.comment && <p className="text-sm text-ink-600 leading-relaxed">{review.comment}</p>}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right: Locations */}
          <div>
            <section>
              <h2 className="font-display text-xl font-bold text-ink-900 mb-4 flex items-center gap-2">
                <MapPin size={20} className="text-brand-500" /> Locations
              </h2>
              {locations.length === 0 ? (
                <p className="text-ink-500 text-sm">No locations listed.</p>
              ) : (
                <div className="space-y-3">
                  {locations.map((loc) => (
                    <div key={loc.id} className="card p-4">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${loc.is_current ? 'bg-green-50 text-green-600' : 'bg-ink-100 text-ink-500'}`}>
                          <MapPin size={16} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-ink-900 text-sm">
                            {loc.address || 'Location'}
                            {loc.is_current && <span className="ml-2 badge bg-green-100 text-green-700">Live now</span>}
                          </p>
                          <p className="text-sm text-ink-500">{loc.city}, {loc.state}</p>
                          {loc.day_of_week !== null && (
                            <p className="mt-1 text-xs text-ink-400 flex items-center gap-1">
                              <Clock size={12} />
                              {DAYS_OF_WEEK[loc.day_of_week]}
                              {loc.start_time && ` · ${loc.start_time.slice(0, 5)}–${(loc.end_time || '').slice(0, 5)}`}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>

        {/* Similar trucks */}
        {similar.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-xl font-bold text-ink-900 mb-4">More {truck.cuisine_type} trucks</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {similar.map((t) => <TruckCard key={t.id} truck={t} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
