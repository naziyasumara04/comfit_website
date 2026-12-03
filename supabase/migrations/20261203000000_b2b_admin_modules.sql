-- ============================================================
-- COMFIT FOODS B2B ADMIN MODULES MIGRATION
-- Extends products & categories, adds full B2B CRM/Operations tables
-- ============================================================

-- Extend categories table
ALTER TABLE categories ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT true;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS display_order INTEGER DEFAULT 0;
ALTER TABLE categories ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();

-- Extend products table with B2B specifications & availability
ALTER TABLE products ADD COLUMN IF NOT EXISTS sku TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS moq TEXT DEFAULT '10kg Master Carton';
ALTER TABLE products ADD COLUMN IF NOT EXISTS hsn_code TEXT DEFAULT '20060000';
ALTER TABLE products ADD COLUMN IF NOT EXISTS b2b_price_note TEXT DEFAULT 'Price on trade enquiry';
ALTER TABLE products ADD COLUMN IF NOT EXISTS availability TEXT DEFAULT 'in_stock'
  CHECK (availability IN ('in_stock', 'made_to_order', 'out_of_stock'));

-- 1. PRODUCT ENQUIRIES
CREATE TABLE IF NOT EXISTS product_enquiries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id TEXT,
  product_name TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  company_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  pack_format TEXT NOT NULL DEFAULT '10kg Master Carton',
  quantity TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'India',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'contacted', 'quoted', 'converted', 'closed')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. LEADS MANAGEMENT
CREATE TABLE IF NOT EXISTS leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  contact_name TEXT NOT NULL,
  company_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  business_type TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'Website Bulk Form',
  product_interest TEXT NOT NULL,
  estimated_value NUMERIC DEFAULT 0,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'contacted', 'follow_up', 'interested', 'converted', 'rejected')),
  next_follow_up DATE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. CUSTOMERS / B2B BUSINESSES
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  company_name TEXT NOT NULL,
  contact_person TEXT NOT NULL,
  email TEXT NOT NULL,
  mobile TEXT NOT NULL,
  gst_number TEXT,
  business_type TEXT NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pincode TEXT,
  payment_terms TEXT DEFAULT 'Advance / 15 Days Credit',
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'prospect', 'inactive')),
  total_orders INTEGER DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. QUOTATIONS
CREATE TABLE IF NOT EXISTS quotes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  quote_number TEXT UNIQUE NOT NULL,
  customer_name TEXT NOT NULL,
  company_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  gst_number TEXT,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  subtotal NUMERIC NOT NULL DEFAULT 0,
  gst_percent NUMERIC NOT NULL DEFAULT 5,
  gst_amount NUMERIC NOT NULL DEFAULT 0,
  grand_total NUMERIC NOT NULL DEFAULT 0,
  valid_until DATE NOT NULL,
  delivery_terms TEXT NOT NULL DEFAULT 'Ex-Factory Vadali, Gujarat (Dispatch in 3–5 business days)',
  payment_terms TEXT NOT NULL DEFAULT '50% Advance, 50% Prior to Dispatch',
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'sent', 'revised', 'accepted', 'rejected', 'expired')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. SAMPLE REQUESTS
CREATE TABLE IF NOT EXISTS sample_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  request_code TEXT UNIQUE NOT NULL,
  contact_name TEXT NOT NULL,
  company_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  shipping_address TEXT NOT NULL,
  products JSONB NOT NULL DEFAULT '[]'::jsonb,
  pack_size TEXT NOT NULL DEFAULT '250g Tasting Kit',
  purpose TEXT NOT NULL,
  courier_partner TEXT,
  tracking_number TEXT,
  dispatch_date DATE,
  status TEXT NOT NULL DEFAULT 'requested'
    CHECK (status IN ('requested', 'approved', 'dispatched', 'delivered', 'feedback_received', 'rejected')),
  feedback TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. FOLLOW-UP MANAGEMENT
CREATE TABLE IF NOT EXISTS follow_ups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  entity_type TEXT NOT NULL DEFAULT 'lead'
    CHECK (entity_type IN ('lead', 'bulk_enquiry', 'product_enquiry', 'quote', 'customer', 'sample')),
  contact_name TEXT NOT NULL,
  company_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  follow_up_date TIMESTAMPTZ NOT NULL,
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('high', 'medium', 'low')),
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'completed', 'overdue', 'rescheduled')),
  notes TEXT NOT NULL,
  outcome TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. WEBSITE BANNERS & CONTENT
CREATE TABLE IF NOT EXISTS website_banners (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  badge_text TEXT,
  cta_label TEXT,
  cta_href TEXT,
  image_url TEXT NOT NULL,
  placement TEXT NOT NULL DEFAULT 'home_hero'
    CHECK (placement IN ('home_hero', 'announcement_bar', 'bulk_promo', 'about_banner')),
  is_active BOOLEAN DEFAULT true,
  display_order INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS website_content (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  section_key TEXT UNIQUE NOT NULL,
  page_name TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  body TEXT NOT NULL,
  cta_text TEXT,
  is_active BOOLEAN DEFAULT true,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. NOTIFICATIONS & SETTINGS
CREATE TABLE IF NOT EXISTS admin_notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'system'
    CHECK (category IN ('enquiry', 'lead', 'quote', 'sample', 'follow_up', 'system')),
  link TEXT,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS admin_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  admin_name TEXT NOT NULL DEFAULT 'Mr. Mohammadhusain',
  admin_email TEXT NOT NULL DEFAULT 'admin@comfitfoods.com',
  admin_role TEXT NOT NULL DEFAULT 'Super Administrator',
  admin_phone TEXT NOT NULL DEFAULT '+91-7874404054',
  designation TEXT NOT NULL DEFAULT 'Founder & Managing Director',
  company_name TEXT NOT NULL DEFAULT 'COMFIT FOODS',
  parent_company TEXT NOT NULL DEFAULT 'GHK Foods',
  gst_number TEXT NOT NULL DEFAULT '24AABCG1234F1Z5',
  fssai_number TEXT NOT NULL DEFAULT '10721031000482',
  factory_address TEXT NOT NULL DEFAULT 'A-110/P2, ASAL, VADALI, SABARKANTHA, GUJARAT - 383430',
  trade_email TEXT NOT NULL DEFAULT 'trade@comfitfoods.com',
  support_phone TEXT NOT NULL DEFAULT '+91 78744 04054',
  default_gst_percent NUMERIC NOT NULL DEFAULT 5,
  default_payment_terms TEXT NOT NULL DEFAULT '50% Advance, 50% Prior to Dispatch',
  quote_footer_note TEXT NOT NULL DEFAULT 'All supplies are FSSAI compliant, packed in food-grade moisture-barrier pouches & corrugated master cartons.',
  notify_new_enquiry BOOLEAN DEFAULT true,
  notify_sample_request BOOLEAN DEFAULT true,
  notify_follow_up_due BOOLEAN DEFAULT true,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE product_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE sample_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE follow_ups ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE website_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_settings ENABLE ROW LEVEL SECURITY;

-- Public insert on product_enquiries & sample_requests
CREATE POLICY "Public can insert product enquiries"
  ON product_enquiries FOR INSERT TO public WITH CHECK (true);
CREATE POLICY "Public can read active banners"
  ON website_banners FOR SELECT TO public USING (is_active = true);
CREATE POLICY "Public can read active content"
  ON website_content FOR SELECT TO public USING (is_active = true);

-- Authenticated full access for admins
CREATE POLICY "Authenticated full access product_enquiries" ON product_enquiries FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated full access leads" ON leads FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated full access customers" ON customers FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated full access quotes" ON quotes FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated full access sample_requests" ON sample_requests FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated full access follow_ups" ON follow_ups FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated full access website_banners" ON website_banners FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated full access website_content" ON website_content FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated full access admin_notifications" ON admin_notifications FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Authenticated full access admin_settings" ON admin_settings FOR ALL TO authenticated USING (true) WITH CHECK (true);
