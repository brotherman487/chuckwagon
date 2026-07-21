/*
# Allow public (anon) browsing of marketplace content

## Overview
A marketplace should let visitors discover trucks, menus, and reviews without
forcing sign-up (matching Uber/DoorDash/Airbnb patterns). This migration widens
SELECT policies on public-facing tables to include the `anon` role. Writes
(favorites, reviews, truck management) remain authenticated-only.

## Changes
- `food_trucks`, `menu_items`, `truck_locations`, `reviews`, `profiles`:
  SELECT policies now `TO anon, authenticated`.
- All INSERT/UPDATE/DELETE policies unchanged (authenticated + ownership).
*/

DROP POLICY IF EXISTS "trucks_select_all" ON food_trucks;
CREATE POLICY "trucks_select_all" ON food_trucks FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "menu_select_all" ON menu_items;
CREATE POLICY "menu_select_all" ON menu_items FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "loc_select_all" ON truck_locations;
CREATE POLICY "loc_select_all" ON truck_locations FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "reviews_select_all" ON reviews;
CREATE POLICY "reviews_select_all" ON reviews FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "profiles_select_all" ON profiles;
CREATE POLICY "profiles_select_all" ON profiles FOR SELECT
  TO anon, authenticated USING (true);