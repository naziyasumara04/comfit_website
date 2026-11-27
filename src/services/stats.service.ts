import { createClient } from '@/lib/supabase/client';
import { CompanyStat } from '@/types';

export const INITIAL_STATS: CompanyStat[] = [
  {
    id: 'stat-1',
    value: '4+',
    label: 'Years of Experience',
    display_order: 1,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'stat-2',
    value: '850+',
    label: 'Happy Clients Served',
    display_order: 2,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'stat-3',
    value: '210+',
    label: 'Active Distributors',
    display_order: 3,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'stat-4',
    value: '10+',
    label: 'Premium Products',
    display_order: 4,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'stat-5',
    value: '6+',
    label: 'States Covered',
    display_order: 5,
    is_active: true,
    created_at: new Date().toISOString(),
  },
];

let inMemoryStats: CompanyStat[] = [...INITIAL_STATS];

export async function getStats(options?: { activeOnly?: boolean }): Promise<CompanyStat[]> {
  try {
    if (typeof window !== 'undefined') {
      try {
        const queryParams = new URLSearchParams();
        if (options?.activeOnly !== undefined) queryParams.set('active', String(options.activeOnly));
        const res = await fetch(`/api/stats?${queryParams.toString()}`, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            inMemoryStats = data;
            return data as CompanyStat[];
          }
        }
      } catch (err) {
        console.warn('API stats fetch failed, checking client Supabase:', err);
      }
    }

    const supabase = createClient();
    if (supabase) {
      let query = supabase.from('company_stats').select('*');
      if (options?.activeOnly !== false) {
        query = query.eq('is_active', true);
      }
      const { data, error } = await query.order('display_order', { ascending: true });
      if (!error && data && data.length > 0) {
        inMemoryStats = data as CompanyStat[];
        return data as CompanyStat[];
      }
    }
  } catch (err) {
    console.warn('Supabase getStats fallback note:', err);
  }

  let result = inMemoryStats;
  if (options?.activeOnly !== false) {
    result = result.filter(s => s.is_active);
  }
  return result.sort((a, b) => a.display_order - b.display_order);
}

export async function createStat(data: Omit<CompanyStat, 'id' | 'created_at'>): Promise<CompanyStat> {
  const newStat: CompanyStat = {
    ...data,
    id: 'stat-' + Date.now(),
    created_at: new Date().toISOString(),
  };

  try {
    if (typeof window !== 'undefined') {
      const res = await fetch('/api/stats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        const created = await res.json();
        inMemoryStats.push(created);
        return created as CompanyStat;
      }
    }

    const supabase = createClient();
    if (supabase) {
      const { data: dbData, error } = await supabase
        .from('company_stats')
        .insert([newStat])
        .select()
        .single();
      if (!error && dbData) {
        inMemoryStats.push(dbData as CompanyStat);
        return dbData as CompanyStat;
      }
    }
  } catch (err) {
    console.warn('Supabase createStat error:', err);
  }

  inMemoryStats.push(newStat);
  return newStat;
}

export async function updateStat(id: string, updates: Partial<CompanyStat>): Promise<CompanyStat | null> {
  try {
    if (typeof window !== 'undefined') {
      const res = await fetch('/api/stats', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, updates }),
      });
      if (res.ok) {
        const updated = await res.json();
        const idx = inMemoryStats.findIndex(s => s.id === id);
        if (idx !== -1) inMemoryStats[idx] = updated;
        return updated as CompanyStat;
      }
    }

    const supabase = createClient();
    if (supabase) {
      const { data, error } = await supabase
        .from('company_stats')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (!error && data) {
        const idx = inMemoryStats.findIndex(s => s.id === id);
        if (idx !== -1) inMemoryStats[idx] = data as CompanyStat;
        return data as CompanyStat;
      }
    }
  } catch (err) {
    console.warn('Supabase updateStat error:', err);
  }

  const idx = inMemoryStats.findIndex(s => s.id === id);
  if (idx !== -1) {
    inMemoryStats[idx] = { ...inMemoryStats[idx], ...updates, updated_at: new Date().toISOString() };
    return inMemoryStats[idx];
  }
  return null;
}

export async function deleteStat(id: string): Promise<boolean> {
  try {
    if (typeof window !== 'undefined') {
      const res = await fetch(`/api/stats?id=${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        inMemoryStats = inMemoryStats.filter(s => s.id !== id);
        return true;
      }
    }

    const supabase = createClient();
    if (supabase) {
      const { error } = await supabase.from('company_stats').delete().eq('id', id);
      if (!error) {
        inMemoryStats = inMemoryStats.filter(s => s.id !== id);
        return true;
      }
    }
  } catch (err) {
    console.warn('Supabase deleteStat error:', err);
  }

  inMemoryStats = inMemoryStats.filter(s => s.id !== id);
  return true;
}
