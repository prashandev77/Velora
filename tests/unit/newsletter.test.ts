// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { subscribe } from '@/app/newsletter';

vi.mock('next/headers', () => ({ headers: async () => new Headers() }));
const request = vi.fn();
const group = '208375895177562072';
function signup() {
  const data = new FormData();
  data.set('name', 'Ada');
  data.set('email', 'Ada@example.com');
  data.set('consent', 'yes');
  return data;
}
beforeEach(() => {
  vi.stubEnv('VERCEL_ENV', 'production');
  vi.stubEnv('MAILERLITE_API_KEY', 'test-only');
  vi.stubEnv('MAILERLITE_GROUP_ID', group);
  vi.stubEnv('TURNSTILE_SECRET_KEY', '');
  vi.stubGlobal('fetch', request);
});
afterEach(() => {
  request.mockReset();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});
it('simulates previews even if a key is present', async () => {
  vi.stubEnv('VERCEL_ENV', 'preview');
  expect(await subscribe(signup())).toBe('preview');
  expect(request).not.toHaveBeenCalled();
});
it('blocks missing consent, invalid addresses and bots before submitting', async () => {
  const data = signup();
  data.delete('consent');
  expect(await subscribe(data)).toBe('invalid');
  data.set('consent', 'yes');
  data.set('email', 'invalid');
  expect(await subscribe(data)).toBe('invalid');
  const bot = signup();
  bot.set('website', 'spam');
  expect(await subscribe(bot)).toBe('received');
  expect(request).not.toHaveBeenCalled();
});
it('sends the exact group ID, without overriding confirmation status', async () => {
  request
    .mockResolvedValueOnce(new Response(null, { status: 404 }))
    .mockResolvedValueOnce(new Response(null, { status: 201 }));
  expect(await subscribe(signup())).toBe('received');
  expect(request.mock.calls[1][0]).toBe('https://connect.mailerlite.com/api/subscribers');
  expect(JSON.parse(request.mock.calls[1][1].body)).toEqual({
    email: 'ada@example.com',
    fields: { name: 'Ada' },
    groups: [group],
  });
});
it.each(['unsubscribed', 'bounced', 'junk', 'active', 'unconfirmed'])(
  'does not reactivate or duplicate a %s contact',
  async (status) => {
    request.mockResolvedValueOnce(
      Response.json({
        data: {
          status,
          groups: status === 'active' || status === 'unconfirmed' ? [{ id: group }] : [],
        },
      }),
    );
    expect(await subscribe(signup())).toBe('received');
    expect(request).toHaveBeenCalledTimes(1);
  },
);
it('retains existing subscriber details', async () => {
  request
    .mockResolvedValueOnce(Response.json({ data: { status: 'active', groups: [] } }))
    .mockResolvedValueOnce(new Response());
  expect(await subscribe(signup())).toBe('received');
  expect(JSON.parse(request.mock.calls[1][1].body)).toEqual({
    email: 'ada@example.com',
    groups: [group],
  });
});
it('handles errors without exposing provider details', async () => {
  request
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(new Response(null, { status: 429 }));
  expect(await subscribe(signup())).toBe('error');
  expect(await subscribe(signup())).toBe('busy');
});
