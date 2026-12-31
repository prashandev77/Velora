'use client';

import { useRef, useState } from 'react';
import Image from 'next/image';
import type { Photo } from '@/lib/media';

const endpoint = '/api/admin/upload-image';
async function request<T>(init?: RequestInit): Promise<T> {
  const res = await fetch(endpoint, { cache: 'no-store', ...init });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Please try again.');
  return data;
}
const btn =
  'rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-100 disabled:opacity-50';
type Props = { limit?: number; exclude?: string[]; onPick?: (urls: string[]) => void; label?: string };

export default function MediaPicker({
  limit = Infinity,
  exclude = [],
  onPick,
  label = 'Photo library',
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState('');
  const [selection, setSelection] = useState<string[]>([]);
  const [unused, setUnused] = useState(false);
  async function open() {
    dialog.current?.showModal();
    setPhotos([]);
    setSelection([]);
    setNotice('');
    setUnused(false);
    setBusy('Loading photographs…');
    try {
      setPhotos(await request<Photo[]>());
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Unable to open library.');
    } finally {
      setBusy('');
    }
  }
  async function upload(files: File[]) {
    const errors: string[] = [];
    setNotice('');
    setUnused(false);
    // Send each photo separately to respect the per-request size limit.
    for (const [i, file] of files.entries()) {
      setBusy('Uploading ' + (i + 1) + ' of ' + files.length + '…');
      try {
        if (file.size > 4194304) throw new Error('Exceeds 4 MB');
        const body = new FormData();
        body.set('file', file);
        body.set('folder', 'guides');
        const data = await request<{ url: string; path: string; optimizedSize: number }>({
          method: 'POST',
          body,
        });
        setPhotos((prev) => [
          {
            url: data.url,
            path: data.path,
            size: data.optimizedSize,
            created: new Date().toISOString(),
            usage: [],
          },
          ...prev,
        ]);
        if (onPick) setSelection((prev) => (prev.length < limit ? [...prev, data.url] : prev));
      } catch (e) {
        errors.push(file.name + ' — ' + (e instanceof Error ? e.message : 'Upload failed'));
      }
    }
    setNotice(errors.length ? errors.join(' · ') : files.length + ' uploaded.');
    setBusy('');
  }
  async function remove(photo: Photo) {
    if (
      !confirm('Permanently delete ' + photo.path + '? Check unsaved drafts and any external use first.')
    )
      return;
    setBusy('Checking usage…');
    setNotice('');
    try {
      await request({
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: photo.path }),
      });
      setPhotos((prev) => prev.filter((p) => p.path !== photo.path));
      setNotice('Photo deleted.');
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Could not delete.');
    } finally {
      setBusy('');
    }
  }
  const visible = photos.filter((p) => !unused || !p.usage.length);
  return (
    <>
      <button className={btn + ' mb-2'} type="button" onClick={open}>
        {label}
      </button>
      <dialog
        aria-label="Photo library"
        ref={dialog}
        className="m-auto w-[94vw] max-w-5xl rounded-2xl bg-white text-gray-900 shadow-xl backdrop:bg-black/50"
        onCancel={(e) => {
          if (busy.startsWith('Uploading')) e.preventDefault();
        }}
      >
        <div className="flex max-h-[85dvh] flex-col">
          <div className="p-4 border-b border-gray-200 space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-xl">Photo library</h2>
              <button
                className={btn}
                type="button"
                disabled={busy.startsWith('Uploading')}
                onClick={() => dialog.current?.close()}
              >
                Close
              </button>
            </div>
            <p className="text-xs text-gray-600">Public photos · WebP, JPEG, PNG or AVIF · 4 MB each</p>
            <div className="flex items-center flex-wrap gap-3">
              <label className={btn + ' relative cursor-pointer focus-within:ring-2'}>
                Upload photos
                <input
                  aria-label="Upload photos"
                  className="absolute inset-0 w-full opacity-0 cursor-pointer"
                  type="file"
                  multiple
                  disabled={!!busy}
                  accept="image/webp,image/jpeg,image/png,image/avif"
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    e.target.value = '';
                    if (files.length) void upload(files);
                  }}
                />
              </label>
              {!onPick && (
                <label className="text-sm">
                  <input
                    type="checkbox"
                    checked={unused}
                    onChange={(e) => setUnused(e.target.checked)}
                  />{' '}
                  Unused only
                </label>
              )}
              <span role="status" className="text-sm break-all">
                {busy || notice || visible.length + ' photos'}
              </span>
            </div>
          </div>
          <div className="overflow-y-auto p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {visible.map((p) => {
              const index = selection.indexOf(p.url);
              return (
                <div className="rounded-xl border border-gray-200 overflow-hidden" key={p.path}>
                  <button
                    type="button"
                    className="relative block w-full aspect-[4/3] bg-stone-100"
                    aria-label={'Select ' + p.path}
                    aria-pressed={index >= 0}
                    disabled={
                      !onPick ||
                      !!busy ||
                      exclude.includes(p.url) ||
                      (index < 0 && selection.length >= limit && limit !== 1)
                    }
                    onClick={() =>
                      setSelection(
                        index >= 0
                          ? selection.filter((url) => url !== p.url)
                          : limit === 1
                            ? [p.url]
                            : [...selection, p.url],
                      )
                    }
                  >
                    <Image unoptimized fill className="object-cover" src={p.url} alt={p.path} />
                    {index >= 0 && (
                      <span className="absolute inset-0 border-4 border-amber-500 text-right">
                        <b className="bg-amber-500 px-2 py-1">{index + 1}</b>
                      </span>
                    )}
                  </button>
                  <div className="p-2 space-y-2 text-xs">
                    <p className="truncate" title={p.path}>
                      {p.path}
                    </p>
                    <p>
                      {Math.ceil(p.size / 1024)} KB · {p.usage.join(', ') || 'Unused'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        className="underline py-1"
                        onClick={async () => {
                          try {
                            await navigator.clipboard.writeText(p.url);
                            setNotice('URL copied.');
                          } catch {
                            prompt('Copy image URL', p.url);
                          }
                        }}
                      >
                        Copy URL
                      </button>
                      {!onPick && (
                        <button
                          type="button"
                          className="text-red-700 disabled:text-gray-400 py-1"
                          disabled={!!busy || !!p.usage.length}
                          onClick={() => remove(p)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {onPick && (
            <div className="border-t border-gray-200 p-3 flex items-center justify-between text-sm">
              <span>
                Selected in order · {selection.length}
                {Number.isFinite(limit) ? ' / ' + limit : ''}
              </span>
              <button
                type="button"
                disabled={!!busy || !selection.length}
                className="rounded-xl px-4 py-3 bg-gray-900 text-white disabled:opacity-50"
                onClick={() => {
                  onPick(selection);
                  dialog.current?.close();
                }}
              >
                Insert selected
              </button>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
