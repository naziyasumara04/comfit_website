export type ProductAvailability = 'in_stock' | 'made_to_order' | 'out_of_stock';

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  short_description: string;
  image_url: string;
  gallery?: string[];
  pack_size: string;
  color_code?: string;
  sku?: string;
  moq?: string;
  hsn_code?: string;
  b2b_price_note?: string;
  availability?: ProductAvailability;
  is_featured: boolean;
  is_active: boolean;
  ingredients?: string;
  shelf_life?: string;
  storage?: string;
  applications?: string[];
  created_at: string;
  updated_at?: string;
}

export type InquiryStatus = 'pending' | 'contacted' | 'in_discussion' | 'closed';

export interface BulkInquiry {
  id: string;
  full_name: string;
  company_name: string;
  email: string;
  phone: string;
  business_type: string;
  product_interest: string;
  estimated_quantity: string;
  delivery_region?: string;
  message: string;
  status: InquiryStatus;
  created_at: string;
}

export type ContactStatus = 'unread' | 'read' | 'replied';

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status?: ContactStatus;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image_url?: string;
  is_active?: boolean;
  display_order?: number;
  created_at: string;
  updated_at?: string;
}

export interface AdminProfile {
  id: string;
  full_name: string;
  role: 'admin' | 'superadmin' | 'editor';
  created_at: string;
}

export interface CompanyStat {
  id: string;
  value: string;
  label: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

// ==========================================
// B2B ADMIN MANAGEMENT TYPES
// ==========================================

export type ProductEnquiryStatus = 'pending' | 'contacted' | 'quoted' | 'converted' | 'closed';

export interface ProductEnquiry {
  id: string;
  product_id?: string;
  product_name: string;
  customer_name: string;
  company_name: string;
  email: string;
  phone: string;
  pack_format: string;
  quantity: string;
  city: string;
  message: string;
  status: ProductEnquiryStatus;
  created_at: string;
  updated_at?: string;
}

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'follow_up'
  | 'interested'
  | 'converted'
  | 'rejected';

export type PriorityLevel = 'high' | 'medium' | 'low';

export interface Lead {
  id: string;
  contact_name: string;
  company_name: string;
  email: string;
  phone: string;
  business_type: string;
  source: string;
  product_interest: string;
  estimated_value: number;
  priority: PriorityLevel;
  status: LeadStatus;
  next_follow_up?: string;
  notes?: string;
  created_at: string;
  updated_at?: string;
}

export type CustomerStatus = 'active' | 'prospect' | 'inactive';

export interface Customer {
  id: string;
  company_name: string;
  contact_person: string;
  email: string;
  mobile: string;
  gst_number?: string;
  business_type: string;
  address: string;
  city: string;
  state: string;
  pincode?: string;
  payment_terms?: string;
  status: CustomerStatus;
  total_orders?: number;
  notes?: string;
  created_at: string;
  updated_at?: string;
}

export interface QuoteItem {
  product_name: string;
  pack_format: string;
  quantity_kg: number;
  unit_price: number;
  total: number;
}

export type QuoteStatus = 'draft' | 'sent' | 'revised' | 'accepted' | 'rejected' | 'expired';

export interface Quote {
  id: string;
  quote_number: string;
  customer_name: string;
  company_name: string;
  email: string;
  phone: string;
  gst_number?: string;
  items: QuoteItem[];
  subtotal: number;
  gst_percent: number;
  gst_amount: number;
  grand_total: number;
  valid_until: string;
  delivery_terms: string;
  payment_terms: string;
  notes?: string;
  status: QuoteStatus;
  created_at: string;
  updated_at?: string;
}

export type SampleStatus =
  | 'requested'
  | 'approved'
  | 'dispatched'
  | 'delivered'
  | 'feedback_received'
  | 'rejected';

export interface SampleRequest {
  id: string;
  request_code: string;
  contact_name: string;
  company_name: string;
  email: string;
  phone: string;
  shipping_address: string;
  products: string[];
  pack_size: string;
  purpose: string;
  courier_partner?: string;
  tracking_number?: string;
  dispatch_date?: string;
  status: SampleStatus;
  feedback?: string;
  created_at: string;
  updated_at?: string;
}

export type FollowUpStatus = 'pending' | 'completed' | 'overdue' | 'rescheduled';
export type FollowUpEntityType =
  | 'lead'
  | 'bulk_enquiry'
  | 'product_enquiry'
  | 'quote'
  | 'customer'
  | 'sample';

export interface FollowUp {
  id: string;
  title: string;
  entity_type: FollowUpEntityType;
  contact_name: string;
  company_name: string;
  phone?: string;
  email?: string;
  follow_up_date: string;
  priority: PriorityLevel;
  status: FollowUpStatus;
  notes: string;
  outcome?: string;
  created_at: string;
  updated_at?: string;
}

export type BannerPlacement = 'home_hero' | 'announcement_bar' | 'bulk_promo' | 'about_banner';

export interface WebsiteBanner {
  id: string;
  title: string;
  subtitle: string;
  badge_text?: string;
  cta_label?: string;
  cta_href?: string;
  image_url: string;
  placement: BannerPlacement;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at?: string;
}

export interface WebsiteContentBlock {
  id: string;
  section_key: string;
  page_name: string;
  title: string;
  subtitle?: string;
  body: string;
  cta_text?: string;
  is_active: boolean;
  updated_at: string;
}

export type NotificationCategory =
  | 'enquiry'
  | 'lead'
  | 'quote'
  | 'sample'
  | 'follow_up'
  | 'system';

export interface AdminNotification {
  id: string;
  title: string;
  message: string;
  category: NotificationCategory;
  link?: string;
  is_read: boolean;
  created_at: string;
}

export interface AdminSettings {
  id: string;
  admin_name: string;
  admin_email: string;
  admin_role: string;
  admin_phone: string;
  designation: string;
  company_name: string;
  parent_company: string;
  gst_number: string;
  fssai_number: string;
  factory_address: string;
  trade_email: string;
  support_phone: string;
  default_gst_percent: number;
  default_payment_terms: string;
  quote_footer_note: string;
  notify_new_enquiry: boolean;
  notify_sample_request: boolean;
  notify_follow_up_due: boolean;
  updated_at: string;
}
