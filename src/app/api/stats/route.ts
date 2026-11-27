import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/server';
import { INITIAL_STATS } from '@/services/stats.service';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const activeOnly = searchParams.get('active') !== 'false';

  try {
    const supabase = createAdminClient();
    if (supabase) {
      let query = supabase.from('company_stats').select('*');
      if (activeOnly) {
        query = query.eq('is_active', true);
      }
      const { data, error } = await query.order('display_order', { ascending: true });
      if (!error && data && data.length > 0) {
        return NextResponse.json(data);
      }
    }
  } catch (err) {
    console.error('API get stats error:', err);
  }

  let result = INITIAL_STATS;
  if (activeOnly) {
    result = result.filter(s => s.is_active);
  }
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const supabase = createAdminClient();

    if (supabase) {
      const { data, error } = await supabase
        .from('company_stats')
        .insert([{
          value: body.value,
          label: body.label,
          display_order: body.display_order ?? 0,
          is_active: body.is_active ?? true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }])
        .select()
        .single();

      if (!error && data) {
        revalidatePath('/', 'layout');
        return NextResponse.json(data, { status: 201 });
      }

      if (error) {
        console.error('Supabase admin create stat error:', error);
      }
    }

    const fallbackStat = {
      ...body,
      id: 'stat-' + Date.now(),
      created_at: new Date().toISOString(),
    };
    revalidatePath('/', 'layout');
    return NextResponse.json(fallbackStat, { status: 201 });
  } catch (error) {
    console.error('Server error creating stat:', error);
    return NextResponse.json({ error: 'Server error creating stat' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { id, updates } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Stat ID is required' }, { status: 400 });
    }

    const supabase = createAdminClient();
    if (supabase) {
      const { data, error } = await supabase
        .from('company_stats')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (!error && data) {
        revalidatePath('/', 'layout');
        return NextResponse.json(data);
      }
      if (error) {
        console.error('Supabase admin update stat error:', error);
      }
    }

    revalidatePath('/', 'layout');
    return NextResponse.json({ id, ...updates, updated_at: new Date().toISOString() });
  } catch (error) {
    console.error('Server error updating stat:', error);
    return NextResponse.json({ error: 'Server error updating stat' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Stat ID is required' }, { status: 400 });
    }

    const supabase = createAdminClient();
    if (supabase) {
      const { error } = await supabase.from('company_stats').delete().eq('id', id);
      if (error) {
        console.error('Supabase admin delete stat error:', error);
      }
    }

    revalidatePath('/', 'layout');
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Server error deleting stat:', error);
    return NextResponse.json({ error: 'Server error deleting stat' }, { status: 500 });
  }
}
