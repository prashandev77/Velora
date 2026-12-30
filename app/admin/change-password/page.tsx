import { requireAdminAccess } from '@/utils/supabase/admin-auth';
import PasswordForm from './PasswordForm';

export default async function ChangePasswordPage() {
  const { user } = await requireAdminAccess({ touchActivity: false });
  return (
    <div className="mx-auto max-w-xl py-6">
      <h1 className="mb-4">Change password</h1>
      <p className="text-sm text-gray-600 mb-6">
        Your new password will work on both the live site and the preview.
      </p>
      <PasswordForm email={user.email ?? ''} />
    </div>
  );
}
