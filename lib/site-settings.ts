import { z } from 'zod';
import { bookingPageContent as booking, footerContent } from './content';
// The browser CSP deliberately forbids dynamic code generation.
if (typeof window !== 'undefined') z.config({ jitless: true });


export const platforms = [
  'Facebook',
  'Instagram',
  'YouTube',
  'TikTok',
  'WhatsApp Business',
] as const;
export type Platform = (typeof platforms)[number];
const profile = (...domains: string[]) =>
  z
    .string()
    .trim()
    .max(1000)
    .refine((value) => {
      if (!value) return true;
      try {
        const url = new URL(value);
        return (
          url.protocol === 'https:' &&
          !url.username &&
          !url.password &&
          !url.port &&
          (url.pathname !== '/' || !!url.search) &&
          domains.some(
            (domain) =>
              url.hostname === domain || url.hostname.endsWith('.' + domain),
          )
        );
      } catch {
        return false;
      }
    }, 'Enter an HTTPS profile link for this platform or leave it empty.');
const title = z.string().trim().min(1).max(120);
const copy = z.string().trim().min(1).max(1500);
export const siteSchema = z.object({
  social: z.object({
    Facebook: profile('facebook.com', 'fb.me'),
    Instagram: profile('instagram.com'),
    YouTube: profile('youtube.com', 'youtu.be'),
    TikTok: profile('tiktok.com'),
    'WhatsApp Business': profile('wa.me', 'whatsapp.com'),
  }),
  intro: copy,
  reserve: copy,
  sections: z
    .array(z.object({ title, body: copy }))
    .length(booking.sections.length),
  methods: z.array(z.string().trim().min(1).max(100)).min(1).max(12),
  methodsIntro: copy,
  security: title,
  confirmation: copy,
  note: copy,
});
export type SiteSettings = z.infer<typeof siteSchema>;
export const defaults: SiteSettings = {
  social: {
    Facebook: 'https://www.facebook.com/share/1ZFeooWzA6/?mibextid=wwXIfr',
    Instagram:
      'https://www.instagram.com/aveloratravel.com.au?bqrl=MW80d2FtanB5Mzlhaw==',
    YouTube: 'https://youtube.com/@aveloratravelau?si=xoPwZUJjZHNy_J9e',
    TikTok: 'https://www.tiktok.com/@aveloratravel?_r=1&_t=ZS-9CegPaBwUWk',
    'WhatsApp Business':
      'https://wa.me/' + footerContent.contact.phone.replace(/\D/g, ''),
  },
  intro: booking.hero.subtitle,
  reserve: booking.reserveSection.subtitle,
  sections: booking.sections.map(({ title, body }) => ({ title, body })),
  methods: booking.paymentMethods.methods.map((m) => m.label),
  methodsIntro: booking.paymentMethods.subtitle,
  security: booking.securePayment.heading,
  confirmation: booking.securePayment.description,
  note: 'Avelora Travel works with carefully selected boutique hotels and partners across Sri Lanka. Early deposits allow us to secure the best availability for your travel dates.',
};
export function melbourneYear(date: Date) {
  return new Intl.DateTimeFormat('en-AU', {
    timeZone: 'Australia/Melbourne',
    year: 'numeric',
  }).format(date);
}
