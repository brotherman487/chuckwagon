import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { TruckCard } from '@/components/trucks/TruckCard';
import { TruckCardSkeleton } from '@/components/ui/Skeleton';
import type { FoodTruck } from '@/types';

export function FavoritesPage() {
  const { user } = useAuth();
  const [trucks, setTrucks] = useState<FoodTruck[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('favorites')
      .select('truck_id, food_trucks(*)')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        const list = (data ?? []).map((r: Record<string, unknown>) => r.food_trucks as FoodTruck).filter(Boolean);
        setTrucks(list);
        setLoading(false);
      });
  }, [user]);

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl md:text-3xl font-bold text-ink-900 flex items-center gap-2">
          <Heart size={26} className="text-brand-500" /> Your favorites
        </h1>
        <p className="mt-1 text-ink-500">Trucks you've saved for later</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => <TruckCardSkeleton key={i} />)}
        </div>
      ) : trucks.length === 0 ? (
        <div className="text-center py-20">
          <div className="inline-flex p-4 rounded-2xl bg-brand-50 text-brand-400 mb-4">
            <Heart size={32} />
          </div>
          <h3 className="font-display text-lg font-bold text-ink-900">No favorites yet</h3>
          <p className="mt-1 text-ink-500">Tap the heart on any truck to save it here.</p>
          <Link to="/search" className="mt-4 inline-flex btn-primary">Discover trucks</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {trucks.map((truck) => <TruckCard key={truck.id} truck={truck} />)}
        </div>
      )}
    </div>
  );
}
