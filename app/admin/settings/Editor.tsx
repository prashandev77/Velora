'use client';
import { useActionState, startTransition } from 'react';
import { platforms, type SiteSettings } from '@/lib/site-settings';
import { saveSettings } from './actions';
import { SocialIcon } from '@/components/Social';

const card = 'rounded-2xl border bg-white p-5 sm:p-8 space-y-5';
const field =
  'mt-2 block w-full border rounded-lg p-3 text-base font-normal bg-white';
function Copy({
  name,
  label,
  value,
  rows = 3,
}: {
  name: string;
  label: string;
  value: string;
  rows?: number;
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <textarea
        name={name}
        className={field}
        required
        maxLength={1500}
        rows={rows}
        defaultValue={value}
      />
    </label>
  );
}
export default function Editor({
  settings: s,
  revision,
}: {
  settings: SiteSettings;
  revision: number;
}) {
  const [state, submit, pending] = useActionState(saveSettings, {
    revision,
    message: '',
    success: false,
  });
  return (
    <form
      className="space-y-6 pb-10"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => submit(form));
      }}
    >
      <p>
        Changes apply to all pages using these settings. Only enter information
        that visitors can see.
      </p>
      <section className={card}>
        <h2>Social media</h2>
        <p className="text-sm">
          Paste full HTTPS links for the footer and Contact page. Leave a field
          blank to hide its icon. WhatsApp also controls the floating chat
          button.
        </p>
        {platforms.map((name) => (
          <label className="block text-sm font-medium" key={name}>
            <span className="flex items-center gap-3">
              <SocialIcon name={name} />
              {name}
            </span>
            <input
              className={field}
              type="url"
              name={name}
              defaultValue={s.social[name]}
              maxLength={1000}
              placeholder="https://…"
            />
          </label>
        ))}
      </section>
      <section className={card}>
        <h2>Booking &amp; Payment</h2>
        <p className="text-sm">
          These fields change public information only. Review your separate
          legal terms whenever payment policies change.
        </p>
        <Copy
          name="methods"
          label="Payment methods (one per line, up to 12)"
          value={s.methods.join('\n')}
        />
        <Copy
          name="methodsIntro"
          label="Payment methods introduction"
          value={s.methodsIntro}
          rows={2}
        />
        <Copy name="intro" label="Page introduction" value={s.intro} />
        <Copy name="reserve" label="How it works" value={s.reserve} rows={2} />
      </section>
      {s.sections.map((section, i) => (
        <section key={i} className={card}>
          <h2>
            {
              [
                'Deposit requirements',
                'Balance payment terms',
                'Planning',
                'Booking changes',
                'Cancellations',
                'Travel insurance',
                'External factors',
                'Local partners',
              ][i]
            }
          </h2>
          <label className="block text-sm font-medium">
            Heading
            <input
              className={field}
              name={'title' + i}
              defaultValue={section.title}
              required
              maxLength={120}
            />
          </label>
          <Copy name={'body' + i} value={section.body} label="Details" />
        </section>
      ))}
      <section className={card}>
        <h2>Payment confirmation</h2>
        <label className="block text-sm font-medium">
          Heading
          <input
            className={field}
            name="security"
            defaultValue={s.security}
            required
            maxLength={120}
          />
        </label>
        <Copy
          name="confirmation"
          label="Confirmation details"
          value={s.confirmation}
        />
        <Copy name="note" label="Additional information" value={s.note} />
      </section>
      <div className="sticky bottom-20 lg:bottom-3 bg-white shadow-lg border rounded-xl p-4 flex flex-wrap items-center justify-between gap-2">
        <span
          role="status"
          className={state.success ? 'text-teal-800' : 'text-red-800'}
        >
          {state.message}
        </span>
        <button
          type="submit"
          className="rounded-full px-6 py-3 bg-gray-900 text-white"
          disabled={pending}
        >
          {pending ? 'Saving…' : 'Save settings'}
        </button>
      </div>
    </form>
  );
}
