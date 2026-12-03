import {
  Category,
  ProductEnquiry,
  Lead,
  Customer,
  Quote,
  SampleRequest,
  FollowUp,
  WebsiteBanner,
  WebsiteContentBlock,
  AdminNotification,
  AdminSettings,
} from '@/types';

type B2BResource =
  | 'categories'
  | 'product-enquiries'
  | 'leads'
  | 'customers'
  | 'quotes'
  | 'samples'
  | 'follow-ups'
  | 'banners'
  | 'content'
  | 'notifications'
  | 'settings';

async function fetchResource<T>(resource: B2BResource): Promise<T[]> {
  try {
    const res = await fetch(`/api/admin/${resource}`, { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data)) return data as T[];
    }
  } catch (err) {
    console.error(`Failed to load ${resource}:`, err);
  }
  return [];
}

async function createResource<T>(resource: B2BResource, payload: Partial<T>): Promise<T | null> {
  const res = await fetch(`/api/admin/${resource}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Failed to create ${resource}`);
  return (await res.json()) as T;
}

async function updateResource<T>(resource: B2BResource, id: string, updates: Partial<T>): Promise<T | null> {
  const res = await fetch(`/api/admin/${resource}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, updates }),
  });
  if (!res.ok) throw new Error(`Failed to update ${resource}`);
  return (await res.json()) as T;
}

async function deleteResource(resource: B2BResource, id: string): Promise<boolean> {
  const res = await fetch(`/api/admin/${resource}?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return res.ok;
}

// Categories
export const getCategories = () => fetchResource<Category>('categories');
export const createCategory = (data: Partial<Category>) => createResource<Category>('categories', data);
export const updateCategory = (id: string, updates: Partial<Category>) => updateResource<Category>('categories', id, updates);
export const deleteCategory = (id: string) => deleteResource('categories', id);

// Product Enquiries
export const getProductEnquiries = () => fetchResource<ProductEnquiry>('product-enquiries');
export const createProductEnquiry = (data: Partial<ProductEnquiry>) => createResource<ProductEnquiry>('product-enquiries', data);
export const updateProductEnquiry = (id: string, updates: Partial<ProductEnquiry>) => updateResource<ProductEnquiry>('product-enquiries', id, updates);
export const deleteProductEnquiry = (id: string) => deleteResource('product-enquiries', id);

// Leads
export const getLeads = () => fetchResource<Lead>('leads');
export const createLead = (data: Partial<Lead>) => createResource<Lead>('leads', data);
export const updateLead = (id: string, updates: Partial<Lead>) => updateResource<Lead>('leads', id, updates);
export const deleteLead = (id: string) => deleteResource('leads', id);

// Customers
export const getCustomers = () => fetchResource<Customer>('customers');
export const createCustomer = (data: Partial<Customer>) => createResource<Customer>('customers', data);
export const updateCustomer = (id: string, updates: Partial<Customer>) => updateResource<Customer>('customers', id, updates);
export const deleteCustomer = (id: string) => deleteResource('customers', id);

// Quotes
export const getQuotes = () => fetchResource<Quote>('quotes');
export const createQuote = (data: Partial<Quote>) => createResource<Quote>('quotes', data);
export const updateQuote = (id: string, updates: Partial<Quote>) => updateResource<Quote>('quotes', id, updates);
export const deleteQuote = (id: string) => deleteResource('quotes', id);

// Sample Requests
export const getSampleRequests = () => fetchResource<SampleRequest>('samples');
export const createSampleRequest = (data: Partial<SampleRequest>) => createResource<SampleRequest>('samples', data);
export const updateSampleRequest = (id: string, updates: Partial<SampleRequest>) => updateResource<SampleRequest>('samples', id, updates);
export const deleteSampleRequest = (id: string) => deleteResource('samples', id);

// Follow-ups
export const getFollowUps = () => fetchResource<FollowUp>('follow-ups');
export const createFollowUp = (data: Partial<FollowUp>) => createResource<FollowUp>('follow-ups', data);
export const updateFollowUp = (id: string, updates: Partial<FollowUp>) => updateResource<FollowUp>('follow-ups', id, updates);
export const deleteFollowUp = (id: string) => deleteResource('follow-ups', id);

// Banners & Content
export const getBanners = () => fetchResource<WebsiteBanner>('banners');
export const createBanner = (data: Partial<WebsiteBanner>) => createResource<WebsiteBanner>('banners', data);
export const updateBanner = (id: string, updates: Partial<WebsiteBanner>) => updateResource<WebsiteBanner>('banners', id, updates);
export const deleteBanner = (id: string) => deleteResource('banners', id);

export const getContentBlocks = () => fetchResource<WebsiteContentBlock>('content');
export const createContentBlock = (data: Partial<WebsiteContentBlock>) => createResource<WebsiteContentBlock>('content', data);
export const updateContentBlock = (id: string, updates: Partial<WebsiteContentBlock>) => updateResource<WebsiteContentBlock>('content', id, updates);
export const deleteContentBlock = (id: string) => deleteResource('content', id);

// Notifications
export const getNotifications = () => fetchResource<AdminNotification>('notifications');
export const createNotification = (data: Partial<AdminNotification>) => createResource<AdminNotification>('notifications', data);
export const updateNotification = (id: string, updates: Partial<AdminNotification>) => updateResource<AdminNotification>('notifications', id, updates);
export const deleteNotification = (id: string) => deleteResource('notifications', id);
export const markAllNotificationsRead = async (): Promise<boolean> => {
  const res = await fetch('/api/admin/notifications', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ markAllRead: true }),
  });
  return res.ok;
};

// Settings
export const getAdminSettings = async (): Promise<AdminSettings | null> => {
  const list = await fetchResource<AdminSettings>('settings');
  return list[0] || null;
};
export const saveAdminSettings = (updates: Partial<AdminSettings>) =>
  updateResource<AdminSettings>('settings', 'default', updates);
