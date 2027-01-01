'use client';

import { useState, type FormEvent } from 'react';
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { subscribe } from '@/app/newsletter';
import TurnstileWidget from '../TurnstileWidget';

const messages = {
  received:
    'Thank you. If confirmation is needed, look for an email from Avelora Travel and follow the link.',
  preview: 'Preview complete. No subscription was created or email sent.',
  invalid: 'Check your name, email address and consent, then try again.',
  busy: 'Please wait a minute before trying again.',
  error: 'We couldn’t process your request. Please try again shortly.',
};

export default function Newsletter({ preview }: { preview: boolean }) {
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<keyof typeof messages>();
  const [token, setToken] = useState('');
  const [attempt, setAttempt] = useState(0);
  const protectedForm = !preview && !!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    data.set('cf-turnstile-response', token);
    setPending(true);
    setResult(undefined);
    try {
      setResult(await subscribe(data));
    } catch {
      setResult('error');
    } finally {
      setPending(false);
      setToken('');
      setAttempt((n) => n + 1);
    }
  }
  return (
    <section id="newsletter" tabIndex={-1} aria-labelledby="newsletter-title">
      <div>
        <span className="news-kicker">
          <Mail size={17} aria-hidden /> The Avelora Journal
        </span>
        <h2 id="newsletter-title">
          Stay inspired <i>with Avelora</i>
        </h2>
        <p>
          Discover quieter corners of Sri Lanka, island escapes and new journeys in our travel
          newsletter.
        </p>
      </div>
      {result === 'received' || result === 'preview' ? (
        <div role="status" className="news-success">
          <CheckCircle2 aria-hidden />
          <p>{messages[result]}</p>
        </div>
      ) : (
        <form onSubmit={submit}>
          {preview && <p className="news-preview">Preview only · No emails will be sent</p>}
          <div className="news-fields">
            <label>
              First name (optional)
              <input
                name="name"
                autoComplete="given-name"
                maxLength={60}
                placeholder="First name"
              />
            </label>
            <label>
              Email address
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                placeholder="you@example.com"
              />
            </label>
          </div>
          <input name="website" hidden tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <label className="news-consent">
            <input type="checkbox" required name="consent" value="yes" />I agree to receive travel
            stories and offers by email from Avelora Travel.
          </label>
          {protectedForm && (
            <TurnstileWidget key={attempt} onToken={setToken} onExpire={() => setToken('')} />
          )}
          <button className="pill dark" disabled={pending || (protectedForm && !token)}>
            {pending ? 'Subscribing…' : 'Subscribe'}
            <ArrowRight className="ico" aria-hidden />
          </button>
          <small>
            Unsubscribe at any time. <a href="/privacy">Privacy Policy</a>
          </small>
          {result && <p role="alert">{messages[result]}</p>}
        </form>
      )}
    </section>
  );
}
