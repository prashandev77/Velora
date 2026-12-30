import { beforeEach, expect, it, vi } from 'vitest';
import { changePassword } from '@/app/admin/change-password/actions';

const mocks = vi.hoisted(() => ({
  login: vi.fn(),
  update: vi.fn(),
  access: vi.fn(),
}));
vi.mock('@/utils/supabase/admin-auth', () => ({
  requireAdminAccess: mocks.access,
  isAdminUser: (user: { app_metadata: { role: string } }) =>
    user.app_metadata.role === 'admin',
}));

const user = {
  id: 'sample',
  email: 'demo@example.com',
  app_metadata: { role: 'admin' },
};
const next = 'new-fixture-value';
function submit(password = next, confirm = password) {
  const form = new FormData();
  form.set('current', 'old-fixture-value');
  form.set('password', password);
  form.set('confirm', confirm);
  form.set('email', 'ignored@example.com');
  return changePassword({ message: '', success: false }, form);
}

beforeEach(() => {
  vi.resetAllMocks();
  mocks.access.mockResolvedValue({
    user,
    supabase: {
      auth: {
        signInWithPassword: mocks.login,
        updateUser: mocks.update,
      },
    },
  });
  mocks.login.mockResolvedValue({ data: { session: {}, user } });
  mocks.update.mockResolvedValue({ data: { user } });
});

it('uses only the signed-in account and returns no passwords', async () => {
  const result = await submit();
  expect(result.success).toBe(true);
  expect(mocks.login).toHaveBeenCalledWith({
    email: user.email,
    password: 'old-fixture-value',
  });
  expect(mocks.update).toHaveBeenCalledWith({ password: next });
  expect(JSON.stringify(result)).not.toContain('fixture');
});
it('rejects mismatched, short and reused passwords before signing in', async () => {
  for (const result of [
    await submit(next, 'typo'),
    await submit('short'),
    await submit('old-fixture-value'),
  ])
    expect(result.success).toBe(false);
  expect(mocks.login).not.toHaveBeenCalled();
});
it('stops when access expires, current credentials fail or the returned identity differs', async () => {
  mocks.access.mockRejectedValueOnce(new Error('expired'));
  mocks.login
    .mockResolvedValueOnce({ error: { status: 400 } })
    .mockResolvedValueOnce({
      data: { session: {}, user: { ...user, id: 'other' } },
    });
  for (let i = 0; i < 3; i++) expect((await submit()).success).toBe(false);
  expect(mocks.update).not.toHaveBeenCalled();
});
it('reports a rejected change without exposing the provider response', async () => {
  mocks.update.mockResolvedValueOnce({
    error: { code: 'weak_password', message: 'sensitive' },
  });
  const result = await submit();
  expect(result.success).toBe(false);
  expect(result.message).not.toContain('sensitive');
});
