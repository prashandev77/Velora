import { z } from 'zod';
import { isValidEmail } from '@/lib/contact-validation';

export const createBookingInputSchema = z.object({
    // The original catalogue uses PostgreSQL UUIDs without RFC version bits.
    // Check the shape here and published membership in the server action.
    packageId: z.guid(),
    email: z.string().trim().max(254).refine(isValidEmail),
    travelDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    guestCount: z.number().int().min(1).max(20),
    guestNames: z.array(z.string().trim().min(2).max(120)).min(1).max(20),
    specialRequests: z.string().max(2000),
    turnstileToken: z.string().optional(),
}).refine(data => data.guestCount === data.guestNames.length, { path: ['guestNames'] });
