-- Run this in the Supabase SQL Editor for the existing live project if signup,
-- profile loading, product reads, or order reads fail because RLS policies or
-- the auth profile trigger are missing.

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS role TEXT NOT NULL DEFAULT 'restaurant';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'profiles_role_check'
      AND conrelid = 'public.profiles'::regclass
  ) THEN
    ALTER TABLE public.profiles
      ADD CONSTRAINT profiles_role_check
      CHECK (role IN ('farmer', 'restaurant', 'admin')) NOT VALID;
  END IF;
END;
$$;

ALTER TABLE public.profiles
  VALIDATE CONSTRAINT profiles_role_check;

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role TEXT)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = _user_id
      AND role = _role
  )
$$;

DROP POLICY IF EXISTS "Profiles: owner select" ON public.profiles;
DROP POLICY IF EXISTS "Profiles: admin select all" ON public.profiles;
DROP POLICY IF EXISTS "Profiles: owner insert" ON public.profiles;
DROP POLICY IF EXISTS "Profiles: owner update" ON public.profiles;

CREATE POLICY "Profiles: owner select" ON public.profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Profiles: admin select all" ON public.profiles
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Profiles: owner insert" ON public.profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Profiles: owner update" ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "Products: auth read" ON public.products;
DROP POLICY IF EXISTS "Products: farmer insert" ON public.products;
DROP POLICY IF EXISTS "Products: farmer update" ON public.products;
DROP POLICY IF EXISTS "Products: farmer delete" ON public.products;

CREATE POLICY "Products: auth read" ON public.products
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Products: farmer insert" ON public.products
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = farmer_id AND public.has_role(auth.uid(), 'farmer'));

CREATE POLICY "Products: farmer update" ON public.products
  FOR UPDATE TO authenticated
  USING (auth.uid() = farmer_id OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (auth.uid() = farmer_id OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Products: farmer delete" ON public.products
  FOR DELETE TO authenticated
  USING (auth.uid() = farmer_id OR public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Orders: restaurant select own" ON public.orders;
DROP POLICY IF EXISTS "Orders: farmer select related" ON public.orders;
DROP POLICY IF EXISTS "Orders: admin select all" ON public.orders;
DROP POLICY IF EXISTS "Orders: restaurant insert" ON public.orders;
DROP POLICY IF EXISTS "Orders: restaurant update own" ON public.orders;

CREATE POLICY "Orders: restaurant select own" ON public.orders
  FOR SELECT TO authenticated
  USING (auth.uid() = restaurant_id);

CREATE POLICY "Orders: farmer select related" ON public.orders
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.order_items oi
      JOIN public.products p ON p.id = oi.product_id
      WHERE oi.order_id = orders.id
        AND p.farmer_id = auth.uid()
    )
  );

CREATE POLICY "Orders: admin select all" ON public.orders
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Orders: restaurant insert" ON public.orders
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = restaurant_id AND public.has_role(auth.uid(), 'restaurant'));

CREATE POLICY "Orders: restaurant update own" ON public.orders
  FOR UPDATE TO authenticated
  USING (auth.uid() = restaurant_id OR public.has_role(auth.uid(), 'admin'))
  WITH CHECK (auth.uid() = restaurant_id OR public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "OrderItems: select via order" ON public.order_items;
DROP POLICY IF EXISTS "OrderItems: restaurant insert" ON public.order_items;

CREATE POLICY "OrderItems: select via order" ON public.order_items
  FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.restaurant_id = auth.uid())
    OR EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_id AND p.farmer_id = auth.uid())
    OR public.has_role(auth.uid(), 'admin')
  );

CREATE POLICY "OrderItems: restaurant insert" ON public.order_items
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.orders o
      WHERE o.id = order_id
        AND o.restaurant_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Deliveries: parties select" ON public.deliveries;
DROP POLICY IF EXISTS "Deliveries: admin manage" ON public.deliveries;

CREATE POLICY "Deliveries: parties select" ON public.deliveries
  FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_id AND o.restaurant_id = auth.uid())
    OR EXISTS (
      SELECT 1
      FROM public.order_items oi
      JOIN public.products p ON p.id = oi.product_id
      WHERE oi.order_id = deliveries.order_id
        AND p.farmer_id = auth.uid()
    )
    OR public.has_role(auth.uid(), 'admin')
  );

CREATE POLICY "Deliveries: admin manage" ON public.deliveries
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, phone, role, business_name, location)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', NEW.email),
    NEW.email,
    NEW.raw_user_meta_data->>'phone',
    COALESCE(NULLIF(NEW.raw_user_meta_data->>'role', ''), 'restaurant'),
    NEW.raw_user_meta_data->>'business_name',
    NEW.raw_user_meta_data->>'location'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_products_farmer ON public.products(farmer_id);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_orders_restaurant ON public.orders(restaurant_id);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product ON public.order_items(product_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_order ON public.deliveries(order_id);
