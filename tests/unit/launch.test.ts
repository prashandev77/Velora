// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { middleware } from '@/middleware';
import { getAllPackages } from '@/lib/data';
import { sendBookingEmails } from '@/lib/email';
import { sendEnquiry } from '@/lib/enquiry-request';

const { send, submit } = vi.hoisted(() => ({ send: vi.fn(), submit: vi.fn() }));
vi.mock('resend', () => ({
  Resend: class {
    emails = { send };
  },
}));
vi.mock('@/app/(public)/plan-your-trip/actions', () => ({
  submitInquiry: submit,
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it('passes the same unique CSP to the Next renderer and the browser', async () => {
  const page = async () =>
    middleware(new NextRequest('https://www.aveloratravel.com.au/'));
  const { headers } = await page();
  const nonce = headers.get('x-middleware-request-x-nonce');
  expect(nonce).toBeTruthy();
  expect(headers.get('content-security-policy')).toContain(
    "'nonce-" + nonce + "'",
  );
  expect(headers.get('x-middleware-request-content-security-policy')).toBe(
    headers.get('content-security-policy'),
  );
  expect((await page()).headers.get('content-security-policy')).not.toBe(
    headers.get('content-security-policy'),
  );
});

it('retries a failed catalogue request and never converts an outage into zero records', async () => {
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.invalid');
  vi.stubEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', 'fixture');
  const fetcher = vi
    .fn()
    .mockImplementation(() =>
      Promise.resolve(
        Response.json({ message: 'Unavailable' }, { status: 403 }),
      ),
    );
  vi.stubGlobal('fetch', fetcher);
  vi.spyOn(console, 'error').mockImplementation(() => {});
  fetcher
    .mockImplementationOnce(() =>
      Promise.resolve(
        Response.json({ message: 'Unavailable' }, { status: 403 }),
      ),
    )
    .mockImplementationOnce(() =>
      Promise.resolve(Response.json([{ id: 'fixture', title: 'Avelora' }])),
    );
  expect(await getAllPackages()).toMatchObject([{ title: 'Avelora' }]);
  await expect(getAllPackages()).rejects.toThrow('published journeys');
});

it('bounds the waiting time without automatically resubmitting an enquiry', async () => {
  vi.useFakeTimers();
  submit.mockReturnValueOnce(new Promise(() => {}));
  const request = expect(sendEnquiry(new FormData())).rejects.toThrow(
    'timed out',
  );
  await vi.advanceTimersByTimeAsync(25000);
  await request;
  expect(submit).toHaveBeenCalledTimes(1);
});

it('sends both simulated notifications and reports a resolved provider error', async () => {
  vi.stubEnv('RESEND_API_KEY', 'fixture-only');
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  send
    .mockResolvedValueOnce({ data: { id: 'customer' }, error: null })
    .mockResolvedValueOnce({ error: { name: 'provider_error' } });
  await sendBookingEmails({
    customerEmail: 'visitor@example.com',
    customerName: 'Example',
    bookingRef: 'AT-SAMPLE',
  });
  expect(send).toHaveBeenCalledTimes(2);
  expect(send.mock.calls[0][0].to).toBe('visitor@example.com');
  expect(send.mock.calls[1][0].to).toBe('info@aveloratravel.com.au');
  expect(errors).toHaveBeenCalledWith(
    '[email] Booking notification failed',
    'business',
    'provider_error',
  );
});
