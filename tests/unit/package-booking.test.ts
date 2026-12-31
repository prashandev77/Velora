// @vitest-environment node
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createBooking } from '@/app/(public)/actions/booking';
import { createBookingInputSchema } from '@/lib/validations/public-booking';

const mocks = vi.hoisted(() => ({
    lookup: vi.fn(), insert: vi.fn(), send: vi.fn(), after: vi.fn(),
}));
vi.mock('@/lib/data', () => ({ getPackageById: mocks.lookup }));
vi.mock('@/lib/email', () => ({ sendBookingEmails: mocks.send }));
vi.mock('@/lib/verify-turnstile', () => ({ verifyTurnstileToken: async () => ({ ok: true }) }));
vi.mock('next/server', () => ({ after: mocks.after }));
vi.mock('@supabase/supabase-js', () => ({
    createClient: () => ({ from: () => ({ insert: mocks.insert }) }),
}));

const input = {
    packageId: '00000000-0000-0000-0000-000000000008',
    guestCount: 1, guestNames: ['Guest Name'], email: 'guest@example.com',
    travelDate: '2028-09-20', specialRequests: '',
};

beforeEach(() => {
    vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY', 'fixture');
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://example.invalid');
    mocks.lookup.mockResolvedValue({ title: 'Example' });
    mocks.insert.mockReturnValue({ abortSignal: async () => ({ error: null }) });
});
afterEach(() => {
    vi.clearAllMocks();
    vi.unstubAllEnvs();
});

it.each([input.packageId, 'f6d7827c-efe8-4caa-9133-eefc0291d072'])(
    'saves a published journey and schedules notification after the insert for %s', async packageId => {
        const result = await createBooking({ ...input, packageId });
        expect(result.success).toBe(true);
        expect(mocks.insert).toHaveBeenCalledWith(expect.objectContaining({
            package_id: packageId, name: input.guestNames[0], email: input.email,
            booking_ref: result.bookingId,
        }));
        expect(mocks.after).toHaveBeenCalledOnce();
        expect(mocks.send).not.toHaveBeenCalled();
        await mocks.after.mock.calls[0][0]();
        expect(mocks.send).toHaveBeenCalledWith(expect.objectContaining({
            customerEmail: input.email, bookingRef: result.bookingId,
        }));
    },
);
it('rejects missing or unpublished packages before saving or scheduling email', async () => {
    mocks.lookup.mockResolvedValueOnce(undefined);
    expect((await createBooking(input)).success).toBe(false);
    expect(mocks.insert).not.toHaveBeenCalled();
    expect(mocks.after).not.toHaveBeenCalled();
});
it('rejects malformed IDs, missing email and inconsistent guest details', () => {
    for (const invalid of [{ packageId: 'bad' }, { email: '' }, { email: 'invalid' }, { guestCount: 2 }, { guestNames: [' '] }]) {
        expect(createBookingInputSchema.safeParse({ ...input, ...invalid }).success).toBe(false);
    }
});
