'use server';
import { updateTag, revalidatePath } from 'next/cache';
import { requireAdminAccess } from '@/utils/supabase/admin-auth';
import { siteSchema, defaults } from '@/lib/site-settings';

export async function saveSettings(
  previous: { revision: number; message: string; success: boolean },
  form: FormData,
) {
  const { supabase } = await requireAdminAccess();
  const parsed = siteSchema.safeParse({
    ...Object.fromEntries(form),
    social: Object.fromEntries(
      Object.keys(defaults.social).map((key) => [key, form.get(key)]),
    ),
    sections: defaults.sections.map((_, i) => ({
      title: form.get('title' + i),
      body: form.get('body' + i),
    })),
    methods: String(form.get('methods') || '')
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean),
  });
  const revision = Number(previous.revision);
  const fail = (message: string) => ({ revision, message, success: false });
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return fail(issue.path.join(' · ') + ' — ' + issue.message);
  }
  if (!Number.isSafeInteger(revision) || revision < 0)
    return fail('Reload this page before saving.');
  const { data, error } = await supabase
    .from('site_settings')
    .update({ content: parsed.data, revision: revision + 1 })
    .eq('id', 1)
    .eq('revision', revision)
    .select('revision')
    .maybeSingle();
  if (error) return fail('Unable to save changes. Please try again.');
  if (!data)
    return fail(
      'Settings changed elsewhere. Reload and check the latest version before saving.',
    );
  updateTag('site-settings');
  revalidatePath('/', 'layout');
  return {
    revision: data.revision as number,
    message: 'Website settings saved.',
    success: true,
  };
}
