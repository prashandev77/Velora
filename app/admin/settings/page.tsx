import { readSettings } from '@/lib/read-settings';
import Editor from './Editor';
export default async function SettingsPage() {
  const current = await readSettings().catch(() => null);
  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="mb-3">Website settings</h1>
      {current ? (
        <Editor {...current} />
      ) : (
        <p role="alert">Settings could not be loaded. Refresh to retry.</p>
      )}
    </div>
  );
}
