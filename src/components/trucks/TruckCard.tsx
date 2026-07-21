import { Link } from 'react-router-dom';
import { Heart, MapPin } from 'lucide-react';
import { StarRating } from '@/components/ui/StarRating';
import { PriceRange } from '@/components/ui/PriceRange';
import { useFavorite } from '@/hooks/useFavorite';
import { useAuth } from '@/context/AuthContext';
import type { FoodTruck } from '@/types';

export function TruckCard({ truck }: { truck: FoodTruck }) {
  const { user } = useAuth();
  const { isFavorited, toggle, loading } = useFavorite(truck.id);

  return (
    <Link
      to={`/trucks/${truck.id}`}
      className="card overflow-hidden group hover:shadow-card-hover hover:-translate-y-0.5 flex flex-col"
    >
      <div className="relative h-44 overflow-hidden bg-ink-100">
        {truck.image_url ? (
          <img
            src={truck.image_url}
            alt={truck.name}
            loading="lazy"
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center text-ink-300">
            <MapPin size={40} />
          </div>
        )}
        {truck.cuisine_type && (
          <span className="absolute top-3 left-3 badge bg-white/90 text-ink-800 backdrop-blur-sm">
            {truck.cuisine_type}
          </span>
        )}
        {user && (
          <button
            onClick={(e) => { e.preventDefault(); toggle(); }}
            disabled={loading}
            className="absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-sm hover:bg-white transition-all hover:scale-110 active:scale-95"
            aria-label={isFavorited ? 'Remove favorite' : 'Add favorite'}
          >
            <Heart
              size={18}
              className={isFavorited ? 'fill-red-500 text-red-500' : 'text-ink-400'}
            />
          </button>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display font-bold text-ink-900 group-hover:text-brand-600 transition-colors line-clamp-1">
            {truck.name}
          </h3>
          <StarRating rating={Number(truck.rating)} size={14} showValue reviewCount={truck.review_count} />
        </div>

        <p className="mt-1.5 text-sm text-ink-500 line-clamp-2 flex-1">
          {truck.description || 'No description available.'}
        </p>

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-sm text-ink-500">
            <MapPin size={14} className="text-brand-400" />
            <span>{truck.city ? `${truck.city}, ${truck.state}` : 'Location TBD'}</span>
          </div>
          <PriceRange range={truck.price_range} />
        </div>
      </div>
    </Link>
  );
}
