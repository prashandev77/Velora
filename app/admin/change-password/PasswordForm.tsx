'use client';

import { useActionState } from 'react';
import { LockKeyhole } from 'lucide-react';
import { changePassword } from './actions';

const fields = [
  ['current', 'Current password'],
  ['password', 'New password'],
  ['confirm', 'Confirm new password'],
] as const;

export default function PasswordForm({ email }: { email: string }) {
  const [result, action, pending] = useActionState(changePassword, {
    success: false,
    message: '',
  });

  return (
    <form
      action={action}
      className="space-y-5 rounded-2xl border bg-white p-5 sm:p-8 shadow-sm"
    >
      <div className="flex items-center gap-3 border-b pb-5">
        <LockKeyhole size={21} aria-hidden="true" />
        <input
          aria-label="Admin email"
          className="min-w-0 w-full text-sm"
          type="email"
          autoComplete="username"
          readOnly
          value={email}
        />
      </div>
      {fields.map(([name, label]) => (
        <label key={name} className="block text-sm font-medium">
          {label}
          <input
            name={name}
            type="password"
            required
            readOnly={pending}
            autoComplete={
              name === 'current' ? 'current-password' : 'new-password'
            }
            minLength={name === 'current' ? undefined : 12}
            maxLength={name === 'current' ? undefined : 128}
            aria-describedby={name === 'password' ? 'password-hint' : undefined}
            className="mt-2 block w-full rounded-lg border p-3 text-base font-normal"
          />
          {name === 'password' && (
            <span
              id="password-hint"
              className="block mt-2 text-xs font-normal text-gray-600"
            >
              Use 12 to 128 characters. Choose a unique password.
            </span>
          )}
        </label>
      ))}
      {result.message && !pending && (
        <p
          role={result.success ? 'status' : 'alert'}
          className={result.success ? 'text-teal-800' : 'text-red-800'}
        >
          {result.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-full bg-gray-900 px-5 py-3 text-white disabled:opacity-60"
      >
        {pending ? 'Updating…' : 'Update password'}
      </button>
    </form>
  );
}
