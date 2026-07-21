import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

export function useFavorite(truckId: string) {
  const { user } = useAuth();
  const [isFavorited, setIsFavorited] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setIsFavorited(false);
      return;
    }
    let active = true;
    supabase
      .from('favorites')
      .select('truck_id')
      .eq('user_id', user.id)
      .eq('truck_id', truckId)
      .maybeSingle()
      .then(({ data }) => {
        if (active) setIsFavorited(!!data);
      });
    return () => { active = false; };
  }, [user, truckId]);

  const toggle = useCallback(async () => {
    if (!user || loading) return;
    setLoading(true);
    if (isFavorited) {
      await supabase.from('favorites').delete().eq('user_id', user.id).eq('truck_id', truckId);
      setIsFavorited(false);
    } else {
      await supabase.from('favorites').insert({ user_id: user.id, truck_id: truckId });
      setIsFavorited(true);
    }
    setLoading(false);
  }, [user, truckId, isFavorited, loading]);

  return { isFavorited, toggle, loading };
}
