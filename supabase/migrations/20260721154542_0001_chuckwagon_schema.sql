/*
# ChuckWagon Marketplace Schema

## Overview
Creates the core schema for ChuckWagon, a nationwide food truck marketplace.
Supports two user roles (customers and truck owners), truck discovery with
geolocation, menus, reviews, and favorites.

## New Tables

1. `profiles` — extends auth.users with public profile data (full_name, avatar_url, role).
2. `food_trucks` — a truck listing owned by a user. Includes cuisine, price range,
   rating, review_count, home base (city/state/zip), and current lat/lng.
3. `menu_items` — items on a truck's menu (name, price, category, availability).
4. `truck_locations` — scheduled or current locations for a truck.
5. `reviews` — customer reviews of trucks (rating 1-5, comment).
6. `favorites` — customer saved trucks (composite PK user_id+truck_id).

## Security (RLS)
- `profiles`: all authenticated can read; owner can insert/update own row.
- `food_trucks`: all authenticated can read; owner can insert/update/delete own.
- `menu_items`, `truck_locations`: all authenticated can read; owner manages
  items for trucks they own (EXISTS subquery check).
- `reviews`: all authenticated can read; users manage their own reviews.
- `favorites`: users read/insert/delete their own favorites only.

## Notes
1. Owner columns default to `auth.uid()` so inserts omitting the owner still
   satisfy the INSERT WITH CHECK predicate.
2. Composite PK on `favorites` prevents duplicate favorites.
3. Triggers auto-create a profile on signup and recompute truck rating after
   review changes.
4. Indexes added for common query paths.
*/

-- Profiles
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  avatar_url text,
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer','owner')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "profiles_select_all" ON profiles;
CREATE POLICY "profiles_select_all" ON profiles FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
CREATE POLICY "profiles_insert_own" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

-- Food trucks
CREATE TABLE IF NOT EXISTS food_trucks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  cuisine_type text,
  price_range int NOT NULL DEFAULT 2 CHECK (price_range BETWEEN 1 AND 4),
  image_url text,
  cover_url text,
  phone text,
  website text,
  rating numeric(2,1) NOT NULL DEFAULT 0,
  review_count int NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  city text,
  state text,
  zip text,
  latitude numeric(9,6),
  longitude numeric(9,6),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE food_trucks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "trucks_select_all" ON food_trucks;
CREATE POLICY "trucks_select_all" ON food_trucks FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "trucks_insert_own" ON food_trucks;
CREATE POLICY "trucks_insert_own" ON food_trucks FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "trucks_update_own" ON food_trucks;
CREATE POLICY "trucks_update_own" ON food_trucks FOR UPDATE
  TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "trucks_delete_own" ON food_trucks;
CREATE POLICY "trucks_delete_own" ON food_trucks FOR DELETE
  TO authenticated USING (auth.uid() = owner_id);

-- Menu items
CREATE TABLE IF NOT EXISTS menu_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  truck_id uuid NOT NULL REFERENCES food_trucks(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  price numeric(8,2) NOT NULL CHECK (price >= 0),
  category text,
  image_url text,
  is_available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "menu_select_all" ON menu_items;
CREATE POLICY "menu_select_all" ON menu_items FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "menu_insert_own" ON menu_items;
CREATE POLICY "menu_insert_own" ON menu_items FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM food_trucks WHERE id = menu_items.truck_id AND owner_id = auth.uid())
  );

DROP POLICY IF EXISTS "menu_update_own" ON menu_items;
CREATE POLICY "menu_update_own" ON menu_items FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM food_trucks WHERE id = menu_items.truck_id AND owner_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM food_trucks WHERE id = menu_items.truck_id AND owner_id = auth.uid())
  );

DROP POLICY IF EXISTS "menu_delete_own" ON menu_items;
CREATE POLICY "menu_delete_own" ON menu_items FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM food_trucks WHERE id = menu_items.truck_id AND owner_id = auth.uid())
  );

-- Truck locations
CREATE TABLE IF NOT EXISTS truck_locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  truck_id uuid NOT NULL REFERENCES food_trucks(id) ON DELETE CASCADE,
  address text,
  city text,
  state text,
  latitude numeric(9,6),
  longitude numeric(9,6),
  day_of_week int CHECK (day_of_week BETWEEN 0 AND 6),
  start_time time,
  end_time time,
  is_current boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE truck_locations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "loc_select_all" ON truck_locations;
CREATE POLICY "loc_select_all" ON truck_locations FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "loc_insert_own" ON truck_locations;
CREATE POLICY "loc_insert_own" ON truck_locations FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM food_trucks WHERE id = truck_locations.truck_id AND owner_id = auth.uid())
  );

DROP POLICY IF EXISTS "loc_update_own" ON truck_locations;
CREATE POLICY "loc_update_own" ON truck_locations FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM food_trucks WHERE id = truck_locations.truck_id AND owner_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM food_trucks WHERE id = truck_locations.truck_id AND owner_id = auth.uid())
  );

DROP POLICY IF EXISTS "loc_delete_own" ON truck_locations;
CREATE POLICY "loc_delete_own" ON truck_locations FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM food_trucks WHERE id = truck_locations.truck_id AND owner_id = auth.uid())
  );

-- Reviews
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  truck_id uuid NOT NULL REFERENCES food_trucks(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  rating int NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment text,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "reviews_select_all" ON reviews;
CREATE POLICY "reviews_select_all" ON reviews FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "reviews_insert_own" ON reviews;
CREATE POLICY "reviews_insert_own" ON reviews FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "reviews_update_own" ON reviews;
CREATE POLICY "reviews_update_own" ON reviews FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "reviews_delete_own" ON reviews;
CREATE POLICY "reviews_delete_own" ON reviews FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Favorites
CREATE TABLE IF NOT EXISTS favorites (
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  truck_id uuid NOT NULL REFERENCES food_trucks(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, truck_id)
);
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "fav_select_own" ON favorites;
CREATE POLICY "fav_select_own" ON favorites FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "fav_insert_own" ON favorites;
CREATE POLICY "fav_insert_own" ON favorites FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "fav_delete_own" ON favorites;
CREATE POLICY "fav_delete_own" ON favorites FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_food_trucks_owner ON food_trucks(owner_id);
CREATE INDEX IF NOT EXISTS idx_food_trucks_cuisine ON food_trucks(cuisine_type);
CREATE INDEX IF NOT EXISTS idx_food_trucks_city_state ON food_trucks(city, state);
CREATE INDEX IF NOT EXISTS idx_food_trucks_active ON food_trucks(is_active);
CREATE INDEX IF NOT EXISTS idx_food_trucks_rating ON food_trucks(rating DESC);
CREATE INDEX IF NOT EXISTS idx_menu_items_truck ON menu_items(truck_id);
CREATE INDEX IF NOT EXISTS idx_truck_locations_truck ON truck_locations(truck_id);
CREATE INDEX IF NOT EXISTS idx_reviews_truck ON reviews(truck_id);
CREATE INDEX IF NOT EXISTS idx_reviews_user ON reviews(user_id);

-- updated_at trigger helper
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_profiles_updated ON profiles;
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_food_trucks_updated ON food_trucks;
CREATE TRIGGER trg_food_trucks_updated BEFORE UPDATE ON food_trucks
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'avatar_url');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Recompute truck rating + review_count after review changes
CREATE OR REPLACE FUNCTION recompute_truck_rating()
RETURNS trigger AS $$
BEGIN
  UPDATE food_trucks
  SET rating = COALESCE((SELECT AVG(rating) FROM reviews WHERE truck_id = NEW.truck_id), 0),
      review_count = (SELECT COUNT(*) FROM reviews WHERE truck_id = NEW.truck_id)
  WHERE id = NEW.truck_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION recompute_truck_rating_delete()
RETURNS trigger AS $$
BEGIN
  UPDATE food_trucks
  SET rating = COALESCE((SELECT AVG(rating) FROM reviews WHERE truck_id = OLD.truck_id), 0),
      review_count = (SELECT COUNT(*) FROM reviews WHERE truck_id = OLD.truck_id)
  WHERE id = OLD.truck_id;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS trg_reviews_rating_insert ON reviews;
CREATE TRIGGER trg_reviews_rating_insert AFTER INSERT ON reviews
  FOR EACH ROW EXECUTE FUNCTION recompute_truck_rating();

DROP TRIGGER IF EXISTS trg_reviews_rating_update ON reviews;
CREATE TRIGGER trg_reviews_rating_update AFTER UPDATE ON reviews
  FOR EACH ROW EXECUTE FUNCTION recompute_truck_rating();

DROP TRIGGER IF EXISTS trg_reviews_rating_delete ON reviews;
CREATE TRIGGER trg_reviews_rating_delete AFTER DELETE ON reviews
  FOR EACH ROW EXECUTE FUNCTION recompute_truck_rating_delete();