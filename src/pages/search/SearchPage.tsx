import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { TruckCard } from '@/components/trucks/TruckCard';
import { TruckCardSkeleton } from '@/components/ui/Skeleton';
import { useDebounce } from '@/hooks/useDebounce';
import { CUISINES, US_STATES } from '@/types';
import type { FoodTruck } from '@/types';

type SortOption = 'rating' | 'name' | 'reviews';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [trucks, setTrucks] = useState<FoodTruck[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const q = searchParams.get('q') || '';
  const debouncedQ = useDebounce(q, 350);
  const cuisine = searchParams.get('cuisine') || '';
  const state = searchParams.get('state') || '';
  const sort = (searchParams.get('sort') as SortOption) || 'rating';

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  useEffect(() => {
    setLoading(true);
    let query = supabase.from('food_trucks').select('*').eq('is_active', true);

    if (debouncedQ) query = query.or(`name.ilike.%${debouncedQ}%,description.ilike.%${debouncedQ}%,cuisine_type.ilike.%${debouncedQ}%,city.ilike.%${debouncedQ}%`);
    if (cuisine) query = query.eq('cuisine_type', cuisine);
    if (state) query = query.eq('state', state);

    if (sort === 'rating') query = query.order('rating', { ascending: false });
    else if (sort === 'name') query = query.order('name', { ascending: true });
    else if (sort === 'reviews') query = query.order('review_count', { ascending: false });

    query.then(({ data }) => {
      setTrucks((data as FoodTruck[]) ?? []);
      setLoading(false);
    });
  }, [debouncedQ, cuisine, state, sort]);

  const activeFilters = useMemo(() => {
    const count = [cuisine, state].filter(Boolean).length;
    return count;
  }, [cuisine, state]);

  function clearFilters() {
    const next = new URLSearchParams();
    if (q) next.set('q', q);
    setSearchParams(next);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-ink-900">
          {q ? `Results for "${q}"` : 'Discover food trucks'}
        </h1>
        <p className="mt-1 text-ink-500">
          {loading ? 'Searching...' : `${trucks.length} truck${trucks.length !== 1 ? 's' : ''} found`}
        </p>
      </div>

      {/* Search bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => updateParam('q', e.target.value)}
            placeholder="Search by name, cuisine, or city..."
            className="input pl-12"
          />
        </div>
        <div className="flex gap-3">
          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="input sm:w-44"
          >
            <option value="rating">Top rated</option>
            <option value="name">Name (A-Z)</option>
            <option value="reviews">Most reviewed</option>
          </select>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-secondary relative"
          >
            <SlidersHorizontal size={18} />
            <span className="hidden sm:inline">Filters</span>
            {activeFilters > 0 && (
              <span className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-brand-500 text-white text-xs flex items-center justify-center font-semibold">
                {activeFilters}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Filter panel */}
      {showFilters && (
        <div className="card p-5 mb-6 animate-slide-up">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-ink-900 flex items-center gap-2">
              <Filter size={16} /> Filters
            </h3>
            {activeFilters > 0 && (
              <button onClick={clearFilters} className="text-sm text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1">
                <X size={14} /> Clear all
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">Cuisine</label>
              <select value={cuisine} onChange={(e) => updateParam('cuisine', e.target.value)} className="input">
                <option value="">All cuisines</option>
                {CUISINES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700 mb-1.5">State</label>
              <select value={state} onChange={(e) => updateParam('state', e.target.value)} className="input">
                <option value="">All states</option>
                {US_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Active filter chips */}
      {(cuisine || state) && (
        <div className="flex flex-wrap gap-2 mb-6">
          {cuisine && (
            <button onClick={() => updateParam('cuisine', '')} className="badge bg-brand-100 text-brand-700 hover:bg-brand-200">
              {cuisine} <X size={12} />
            </button>
          )}
          {state && (
            <button onClick={() => updateParam('state', '')} className="badge bg-brand-100 text-brand-700 hover:bg-brand-200">
              {state} <X size={12} />
            </button>
          )}
        </div>
      )}

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => <TruckCardSkeleton key={i} />)}
        </div>
      ) : trucks.length === 0 ? (
        <div className="text-center py-20">
          <div className="inline-flex p-4 rounded-2xl bg-ink-100 text-ink-400 mb-4">
            <Search size={32} />
          </div>
          <h3 className="font-display text-lg font-bold text-ink-900">No trucks found</h3>
          <p className="mt-1 text-ink-500">Try adjusting your search or filters.</p>
          <button onClick={clearFilters} className="mt-4 btn-secondary">Clear filters</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {trucks.map((truck) => <TruckCard key={truck.id} truck={truck} />)}
        </div>
      )}
    </div>
  );
}
