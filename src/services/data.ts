/* eslint-disable @typescript-eslint/no-explicit-any */
import { supabase } from '@/integration/supabase/client';

// Tables safe for generic helpers. In Supabase mode, RLS is enforced server-side.
export type TableName = 'profiles' | 'products' | 'orders' | 'order_items' | 'deliveries';

export async function getAll<T = unknown>(table: TableName, opts?: {
  column?: string;
  ascending?: boolean;
  filters?: Record<string, string | number | boolean>;
  search?: { column: string; query: string };
  range?: { from: number; to: number };
}): Promise<T[]> {
  let q = (supabase.from(table as any) as any).select('*');
  if (opts?.filters) {
    for (const [k, v] of Object.entries(opts.filters)) q = q.eq(k, v);
  }
  if (opts?.search) q = q.ilike(opts.search.column, `%${opts.search.query}%`);
  if (opts?.column) q = q.order(opts.column, { ascending: opts.ascending ?? false });
  if (opts?.range) q = q.range(opts.range.from, opts.range.to);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as T[];
}

export async function getById<T = any>(table: TableName, id: string): Promise<T | null> {
  const { data, error } = await (supabase.from(table as any) as any).select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return (data ?? null) as T | null;
}

export async function createRecord<T = any>(table: TableName, values: Record<string, any>): Promise<T> {
  const { data, error } = await (supabase.from(table as any) as any).insert(values).select().single();
  if (error) throw error;
  return data as T;
}

export async function updateRecord<T = any>(table: TableName, id: string, values: Record<string, any>): Promise<T> {
  const { data, error } = await (supabase.from(table as any) as any).update(values).eq('id', id).select().single();
  if (error) throw error;
  return data as T;
}

export async function deleteRecord(table: TableName, id: string): Promise<void> {
  const { error } = await (supabase.from(table as any) as any).delete().eq('id', id);
  if (error) throw error;
}
