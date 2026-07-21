import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, MapPin, Search, Sparkles, TrendingUp, Truck, Users } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { TruckCard } from '@/components/trucks/TruckCard';
import { TruckCardSkeleton } from '@/components/ui/Skeleton';
import { CUISINES } from '@/types';
import type { FoodTruck } from '@/types';

export function HomePage() {
  const navigate = useNavigate();
  const [trucks, setTrucks] = useState<FoodTruck[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');

  useEffect(() => {
    supabase
      .from('food_trucks')
      .select('*')
      .eq('is_active', true)
      .order('rating', { ascending: false })
      .limit(6)
      .then(({ data }) => {
        setTrucks((data as FoodTruck[]) ?? []);
        setLoading(false);
      });
  }, []);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(query)}`);
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-ink-900 via-ink-800 to-brand-900">
        <div className="absolute inset-0 opacity-20">
          <img
            src="https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=1600"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-br from-ink-950/80 via-ink-900/70 to-brand-900/60" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm text-brand-200 text-sm font-medium mb-5 animate-fade-in">
              <Sparkles size={14} />
              Thousands of trucks. One platform.
            </div>
            <h1 className="font-display text-4xl md:text-6xl font-extrabold text-white leading-[1.1] tracking-tight animate-slide-up">
              Discover food trucks
              <span className="block text-brand-400">near you</span>
            </h1>
            <p className="mt-5 text-lg text-ink-300 leading-relaxed max-w-xl animate-slide-up">
              From tacos to BBQ to vegan bowls — find your next favorite meal on wheels.
              Search by cuisine, location, or rating across all 50 states.
            </p>

            <form onSubmit={handleSearch} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-lg animate-slide-up">
              <div className="relative flex-1">
                <Search size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search trucks, cuisines, or cities..."
                  className="w-full rounded-xl border-0 bg-white pl-12 pr-4 py-3.5 text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-brand-400 shadow-lg"
                />
              </div>
              <button type="submit" className="btn-primary px-6 py-3.5 shadow-lg justify-center">
                Search <ArrowRight size={18} />
              </button>
            </form>

            <div className="mt-8 flex flex-wrap gap-2 animate-fade-in">
              {CUISINES.slice(0, 6).map((c) => (
                <Link
                  key={c}
                  to={`/search?cuisine=${encodeURIComponent(c)}`}
                  className="px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm text-white text-sm hover:bg-white/20 transition-colors"
                >
                  {c}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-white border-b border-ink-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Truck, label: 'Food trucks', value: '2,400+' },
              { icon: MapPin, label: 'Cities', value: '180+' },
              { icon: Users, label: 'Happy customers', value: '1.2M+' },
              { icon: TrendingUp, label: 'Orders / month', value: '850K+' },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-brand-50 text-brand-600">
                  <Icon size={22} />
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-ink-900">{value}</p>
                  <p className="text-sm text-ink-500">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top trucks */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-ink-900">Top rated trucks</h2>
            <p className="mt-1 text-ink-500">The highest-rated food trucks on ChuckWagon</p>
          </div>
          <Link to="/search?sort=rating" className="hidden sm:flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
            View all <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <TruckCardSkeleton key={i} />)
            : trucks.map((truck) => <TruckCard key={truck.id} truck={truck} />)}
        </div>

        <div className="mt-8 text-center sm:hidden">
          <Link to="/search" className="btn-secondary">View all trucks</Link>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-ink-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-ink-900 text-center">How ChuckWagon works</h2>
          <p className="mt-2 text-ink-500 text-center max-w-xl mx-auto">
            Whether you're hungry or hustling, we've got you covered.
          </p>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { step: '01', title: 'Search & discover', desc: 'Browse thousands of trucks by cuisine, location, or rating. Save your favorites.' },
              { step: '02', title: 'Find your truck', desc: 'See live locations, menus, hours, and reviews before you head out.' },
              { step: '03', title: 'Enjoy the food', desc: 'Show up, order, and eat. Leave a review to help your favorite trucks grow.' },
            ].map(({ step, title, desc }) => (
              <div key={step} className="card p-6">
                <span className="font-display text-3xl font-extrabold text-brand-200">{step}</span>
                <h3 className="mt-3 font-display text-lg font-bold text-ink-900">{title}</h3>
                <p className="mt-1.5 text-sm text-ink-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Owner CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-500 to-brand-700 px-6 py-12 md:px-12 md:py-16">
          <div className="absolute -right-12 -bottom-12 opacity-10">
            <Truck size={200} className="text-white" />
          </div>
          <div className="relative max-w-lg">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-white">Own a food truck?</h2>
            <p className="mt-3 text-brand-100 leading-relaxed">
              Join thousands of owners growing their business on ChuckWagon. List your truck,
              manage your menu, share your location, and reach hungry customers across the country.
            </p>
            <Link to="/signup" className="mt-6 inline-flex btn bg-white text-brand-700 px-6 py-3 hover:bg-brand-50 font-semibold shadow-lg">
              List your truck <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
