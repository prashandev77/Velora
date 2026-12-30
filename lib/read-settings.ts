import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { unstable_cache } from 'next/cache';
import { siteSchema, defaults } from './site-settings';

export async function readSettings() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('Missing website settings connection');
  const { data, error } = await createClient(url, key)
    .from('site_settings')
    .select('content,revision')
    .eq('id', 1)
    .abortSignal(AbortSignal.timeout(4000))
    .single();
  if (error || !data) throw new Error('Cannot read website settings');
  return {
    revision: data.revision as number,
    settings: siteSchema.parse({ ...defaults, ...data.content }),
  };
}
const cached = unstable_cache(readSettings, ['public-site-settings'], {
  tags: ['site-settings'],
  revalidate: 300,
});
export async function publicSettings() {
  try {
    return (await cached()).settings;
  } catch {
    console.error('Website settings unavailable, using defaults');
    return defaults;
  }
}
