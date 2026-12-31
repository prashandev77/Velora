import { submitInquiry } from '@/app/(public)/plan-your-trip/actions';

// A dropped connection must not leave the visitor on "Sending…" forever.
// Do not replay a POST automatically: it may have reached the booking system.
export async function sendEnquiry(data: FormData) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      submitInquiry(data),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('Enquiry timed out')), 25000);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}
