import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/server';
import { getB2BStore, B2BStoreData } from '@/lib/b2b-store';

type ResourceKey = keyof B2BStoreData;

const TABLE_MAP: Record<ResourceKey, string> = {
  categories: 'categories',
  'product-enquiries': 'product_enquiries',
  leads: 'leads',
  customers: 'customers',
  quotes: 'quotes',
  samples: 'sample_requests',
  'follow-ups': 'follow_ups',
  banners: 'website_banners',
  content: 'website_content',
  notifications: 'admin_notifications',
  settings: 'admin_settings',
};

function isValidResource(val: string): val is ResourceKey {
  return val in TABLE_MAP;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  if (!isValidResource(resource)) {
    return NextResponse.json({ error: 'Unknown resource' }, { status: 404 });
  }

  const table = TABLE_MAP[resource];
  const store = getB2BStore();

  try {
    const supabase = createAdminClient();
    if (supabase) {
      const orderCol = resource === 'categories' || resource === 'banners'
        ? 'display_order'
        : resource === 'settings' || resource === 'content'
          ? 'updated_at'
          : 'created_at';
      const ascending = resource === 'categories' || resource === 'banners';

      const { data, error } = await supabase
        .from(table)
        .select('*')
        .order(orderCol, { ascending });

      if (!error && data && data.length > 0) {
        return NextResponse.json(data);
      }
    }
  } catch (err) {
    console.warn(`Supabase GET ${table} fallback:`, err);
  }

  return NextResponse.json(store[resource]);
}

export async function POST(
  request: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  if (!isValidResource(resource)) {
    return NextResponse.json({ error: 'Unknown resource' }, { status: 404 });
  }

  try {
    const body = await request.json();
    const table = TABLE_MAP[resource];
    const store = getB2BStore();
    const nowIso = new Date().toISOString();

    const supabase = createAdminClient();
    if (supabase) {
      const payload = {
        ...body,
        ...(resource !== 'content' && resource !== 'settings' ? { created_at: nowIso } : {}),
        updated_at: nowIso,
      };
      const { data, error } = await supabase
        .from(table)
        .insert([payload])
        .select()
        .single();

      if (!error && data) {
        if (resource === 'banners' || resource === 'content' || resource === 'categories') {
          revalidatePath('/', 'layout');
        }
        return NextResponse.json(data, { status: 201 });
      }
      if (error) {
        console.warn(`Supabase POST ${table} fallback:`, error.message);
      }
    }

    const created = {
      ...body,
      id: `${resource}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      created_at: nowIso,
      updated_at: nowIso,
    };

    const list = store[resource] as unknown as Record<string, unknown>[];
    list.unshift(created);

    if (resource === 'product-enquiries') {
      store.notifications.unshift({
        id: `notif-${Date.now()}`,
        title: `New Product Enquiry — ${body.product_name || 'Product'}`,
        message: `${body.company_name || body.customer_name} inquired about ${body.quantity || 'bulk supply'}.`,
        category: 'enquiry',
        link: '/admin/product-enquiries',
        is_read: false,
        created_at: nowIso,
      });
    }

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error(`Error creating ${resource}:`, error);
    return NextResponse.json({ error: `Failed to create ${resource}` }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  if (!isValidResource(resource)) {
    return NextResponse.json({ error: 'Unknown resource' }, { status: 404 });
  }

  try {
    const { id, updates } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const table = TABLE_MAP[resource];
    const store = getB2BStore();
    const nowIso = new Date().toISOString();

    const supabase = createAdminClient();
    if (supabase) {
      const updatePayload =
        resource === 'notifications'
          ? { ...updates }
          : { ...updates, updated_at: nowIso };

      if (resource === 'settings') {
        const { data, error } = await supabase
          .from(table)
          .upsert([{ id, ...updatePayload }])
          .select()
          .single();
        if (!error && data) {
          return NextResponse.json(data);
        }
      } else {
        const { data, error } = await supabase
          .from(table)
          .update(updatePayload)
          .eq('id', id)
          .select()
          .single();

        if (!error && data) {
          if (resource === 'banners' || resource === 'content' || resource === 'categories') {
            revalidatePath('/', 'layout');
          }
          return NextResponse.json(data);
        }
      }
    }

    const list = store[resource] as unknown as Record<string, unknown>[];
    const idx = list.findIndex((item) => item.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates, updated_at: nowIso };
      return NextResponse.json(list[idx]);
    }

    // If settings or not found, upsert in memory
    if (resource === 'settings') {
      const record = { id, ...updates, updated_at: nowIso };
      list[0] = record;
      return NextResponse.json(record);
    }

    return NextResponse.json({ error: 'Record not found' }, { status: 404 });
  } catch (error) {
    console.error(`Error updating ${resource}:`, error);
    return NextResponse.json({ error: `Failed to update ${resource}` }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  if (!isValidResource(resource)) {
    return NextResponse.json({ error: 'Unknown resource' }, { status: 404 });
  }

  try {
    const body = await request.json();
    const table = TABLE_MAP[resource];
    const store = getB2BStore();

    // Bulk mark all notifications read
    if (resource === 'notifications' && body.markAllRead) {
      const supabase = createAdminClient();
      if (supabase) {
        await supabase.from(table).update({ is_read: true }).eq('is_read', false);
      }
      store.notifications = store.notifications.map((n) => ({ ...n, is_read: true }));
      return NextResponse.json({ success: true });
    }

    // Fallback to PUT logic for single item patch
    const { id, ...updates } = body;
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const supabase = createAdminClient();
    if (supabase) {
      const { data, error } = await supabase
        .from(table)
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (!error && data) {
        return NextResponse.json(data);
      }
    }

    const list = store[resource] as unknown as Record<string, unknown>[];
    const idx = list.findIndex((item) => item.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...updates, updated_at: new Date().toISOString() };
      return NextResponse.json(list[idx]);
    }

    return NextResponse.json({ error: 'Record not found' }, { status: 404 });
  } catch (error) {
    console.error(`Error patching ${resource}:`, error);
    return NextResponse.json({ error: `Failed to patch ${resource}` }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ resource: string }> }
) {
  const { resource } = await context.params;
  if (!isValidResource(resource)) {
    return NextResponse.json({ error: 'Unknown resource' }, { status: 404 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const table = TABLE_MAP[resource];
    const store = getB2BStore();

    const supabase = createAdminClient();
    if (supabase) {
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (!error && (resource === 'banners' || resource === 'content' || resource === 'categories')) {
        revalidatePath('/', 'layout');
      }
    }

    const list = store[resource] as unknown as Record<string, unknown>[];
    const filtered = list.filter((item) => item.id !== id);
    (store as unknown as Record<string, unknown>)[resource] = filtered;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(`Error deleting ${resource}:`, error);
    return NextResponse.json({ error: `Failed to delete ${resource}` }, { status: 500 });
  }
}
