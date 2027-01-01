'use server';

import { headers } from 'next/headers';
import { z } from 'zod';
import { verifyTurnstileToken } from '@/lib/verify-turnstile';

const signup = z.object({
  email: z.string().trim().max(254).email().toLowerCase(),
  name: z
    .string()
    .trim()
    .max(60)
    .regex(/^[^<>\r\n]*$/),
  consent: z.literal('yes'),
});

// Best-effort burst protection per warm instance, alongside the honeypot and double opt-in.
const attempts = new Map<string, { count: number; until: number }>();
function limited(ip: string) {
  const now = Date.now();
  const previous = attempts.get(ip);
  if (previous && previous.until > now) return ++previous.count > 6;
  for (const [key, value] of attempts) if (value.until <= now) attempts.delete(key);
  if (attempts.size >= 5000) return true;
  attempts.set(ip, { count: 1, until: now + 60000 });
  return false;
}

export async function subscribe(form: FormData) {
  const parsed = signup.safeParse(Object.fromEntries(form));
  if (!parsed.success) return 'invalid';
  if (process.env.VERCEL_ENV !== 'production') return 'preview';
  if (form.get('website')) return 'received';
  const key = process.env.MAILERLITE_API_KEY?.trim();
  const group = process.env.MAILERLITE_GROUP_ID?.trim();
  if (!key || !group || !/^\d+$/.test(group)) return 'error';
  const ip = (await headers()).get('x-vercel-forwarded-for')?.split(',')[0].trim();
  if (ip && limited(ip)) return 'busy';
  const check = await verifyTurnstileToken(String(form.get('cf-turnstile-response') || ''));
  if (!check.ok) return 'error';

  const { email, name } = parsed.data;
  const endpoint = 'https://connect.mailerlite.com/api/subscribers';
  const options = {
    headers: {
      Authorization: 'Bearer ' + key,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    cache: 'no-store' as const,
    redirect: 'error' as const,
    signal: AbortSignal.timeout(9000),
  };
  try {
    // Preserve existing profiles and opt-outs. Never disclose list membership in the response.
    const lookup = await fetch(endpoint + '/' + encodeURIComponent(email), options);
    if (lookup.ok) {
      const { data } = await lookup.json();
      if (!data?.status) return 'error';
      if (data.status !== 'active' && data.status !== 'unconfirmed') return 'received';
      if (data.groups?.some((g: { id: string }) => g.id === group)) return 'received';
    } else if (lookup.status !== 404) return lookup.status === 429 ? 'busy' : 'error';

    // POST adds group membership without replacing other groups. MailerLite manages double opt-in.
    const result = await fetch(endpoint, {
      ...options,
      method: 'POST',
      body: JSON.stringify({
        email,
        groups: [group],
        ...(name && lookup.status === 404 ? { fields: { name } } : {}),
      }),
    });
    if (result.status === 429) return 'busy';
    return result.ok ? 'received' : 'error';
  } catch {
    return 'error';
  }
}
