export type UserRole = 'customer' | 'owner';

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface FoodTruck {
  id: string;
  owner_id: string;
  name: string;
  description: string | null;
  cuisine_type: string | null;
  price_range: number;
  image_url: string | null;
  cover_url: string | null;
  phone: string | null;
  website: string | null;
  rating: number;
  review_count: number;
  is_active: boolean;
  city: string | null;
  state: string | null;
  zip: string | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
  updated_at: string;
}

export interface MenuItem {
  id: string;
  truck_id: string;
  name: string;
  description: string | null;
  price: number;
  category: string | null;
  image_url: string | null;
  is_available: boolean;
  created_at: string;
}

export interface TruckLocation {
  id: string;
  truck_id: string;
  address: string | null;
  city: string | null;
  state: string | null;
  latitude: number | null;
  longitude: number | null;
  day_of_week: number | null;
  start_time: string | null;
  end_time: string | null;
  is_current: boolean;
  created_at: string;
}

export interface Review {
  id: string;
  truck_id: string;
  user_id: string;
  rating: number;
  comment: string | null;
  created_at: string;
}

export interface ReviewWithProfile extends Review {
  profiles?: Pick<Profile, 'full_name' | 'avatar_url'> | null;
}

export interface Favorite {
  user_id: string;
  truck_id: string;
  created_at: string;
}

export const CUISINES = [
  'Mexican', 'Asian Fusion', 'BBQ', 'Italian', 'Vegan', 'Cajun',
  'American', 'Indian', 'Thai', 'Mediterranean', 'Desserts', 'Breakfast',
] as const;

export const DAYS_OF_WEEK = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
] as const;

export const US_STATES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA','KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ','NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT','VA','WA','WV','WI','WY',
] as const;
