'use server';

import { isAdminUser, requireAdminAccess } from '@/utils/supabase/admin-auth';

export type PasswordResult = { success: boolean; message: string };
const failure = (message: string) => ({ success: false, message });

export async function changePassword(
  _previous: PasswordResult,
  form: FormData,
): Promise<PasswordResult> {
  try {
    const { supabase, user } = await requireAdminAccess();
    if (!user.email) return failure('Sign in again using your admin email.');

    const current = form.get('current');
    const password = form.get('password');
    if (typeof current !== 'string' || !current)
      return failure('Enter your current password.');
    if (
      typeof password !== 'string' ||
      password.length < 12 ||
      password.length > 128
    )
      return failure('Choose a password with 12 to 128 characters.');
    if (password !== form.get('confirm'))
      return failure('The new passwords do not match. Please try again.');
    if (password === current)
      return failure('Choose a password different from your current one.');

    // Reauthenticate only the signed-in user. Never accept a target account from the form.
    const { data, error } = await supabase.auth.signInWithPassword({
      email: user.email,
      password: current,
    });
    if (error?.status === 429)
      return failure('Too many attempts. Wait a few minutes and try again.');
    if (
      error ||
      !data.session ||
      data.user?.id !== user.id ||
      !isAdminUser(data.user)
    )
      return failure(
        'Could not verify your current password. Check it and try again.',
      );

    const update = await supabase.auth.updateUser({ password });
    if (update.error?.code === 'weak_password')
      return failure(
        'Choose a stronger password with upper and lowercase letters, numbers and symbols.',
      );
    if (update.error || !update.data.user)
      return failure(
        'Could not update your password. Sign in again and retry.',
      );
    return {
      success: true,
      message: 'Password changed. Use your new password next time you sign in.',
    };
  } catch {
    return failure(
      'Could not confirm the change. Please sign in again and retry.',
    );
  }
}
