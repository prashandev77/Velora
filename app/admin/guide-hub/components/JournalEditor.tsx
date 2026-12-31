'use client';

import { useState } from 'react';
import Image from 'next/image';
import { z } from 'zod';
import { journalBlock, journalContent, youtubeEmbed } from '@/lib/journal';
import type { GuideBlock } from '@/lib/types';
import GuideBlocks from '@/components/GuideBlocks';
import MediaPicker from '../../components/MediaPicker';
import RichTextEditor from './RichTextEditor';

const btn =
  'text-sm font-medium rounded-lg px-3 py-2 border border-gray-200 bg-white hover:bg-gray-100 disabled:opacity-40';
const field = 'w-full min-w-0 text-sm p-3 border border-gray-200 rounded-lg bg-white';
const blockList = z.array(journalBlock);
export function readBlocks(raw: string) {
  try {
    return blockList.safeParse(JSON.parse(raw));
  } catch {
    return null;
  }
}
function move<T>(list: T[], i: number, offset: number) {
  const copy = list.slice();
  copy.splice(i + offset, 0, ...copy.splice(i, 1));
  return copy;
}

function Order({
  i,
  length,
  reorder,
  remove,
}: {
  i: number;
  length: number;
  reorder: (direction: number) => void;
  remove: () => void;
}) {
  return (
    <div className="flex gap-1">
      <button
        type="button"
        className={btn}
        aria-label="Move up"
        disabled={i === 0}
        onClick={() => reorder(-1)}
      >
        ↑
      </button>
      <button
        type="button"
        className={btn}
        aria-label="Move down"
        disabled={i === length - 1}
        onClick={() => reorder(1)}
      >
        ↓
      </button>
      <button type="button" className={btn + ' text-red-700'} onClick={remove}>
        Remove
      </button>
    </div>
  );
}

export default function JournalEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (raw: string) => void;
}) {
  const parsed = readBlocks(value);
  const [tab, setTab] = useState<'Write' | 'Preview' | 'JSON'>(parsed?.success ? 'Write' : 'JSON');
  const [revision, setRevision] = useState(0);
  const blocks = parsed?.data || [];
  const check = journalContent.safeParse(blocks);
  const issue = check.error?.issues[0];
  const error = !parsed
    ? 'Check the JSON syntax.'
    : !parsed.success
      ? 'Invalid article structure. Check the block types and fields.'
      : issue
        ? 'Block ' + (Number(issue.path[0]) + 1) + ' — ' + issue.message
        : '';
  const save = (next: GuideBlock[]) => onChange(JSON.stringify(next, null, 2));
  function restructure(next: GuideBlock[]) {
    setRevision((v) => v + 1);
    save(next);
  }
  function add(block: GuideBlock) {
    save([...blocks, block]);
  }
  return (
    <section className="space-y-4 text-gray-900 min-w-0">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="font-semibold">Article content</h2>
        <div className="flex gap-1">
          {(['Write', 'Preview', 'JSON'] as const).map((t) => (
            <button
              type="button"
              key={t}
              disabled={t !== 'JSON' && !parsed?.success}
              aria-pressed={tab === t}
              className={tab === t ? 'rounded-lg bg-gray-900 text-white text-sm px-3 py-2' : btn}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      {tab === 'JSON' || !parsed?.success ? (
        <textarea
          aria-label="Content blocks JSON"
          className={field + ' font-mono'}
          rows={15}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      ) : tab === 'Preview' ? (
        <div className="rounded-xl bg-white py-6 break-words">
          {blocks.length ? (
            <GuideBlocks blocks={blocks} />
          ) : (
            <p className="text-center text-sm">Add content to preview your article.</p>
          )}
        </div>
      ) : (
        <>
          {blocks.map((b, i) => {
            const update = (block: GuideBlock) => save(blocks.map((old, j) => (j === i ? block : old)));
            return (
              <div
                key={revision + '-' + i}
                className="bg-white rounded-xl p-3 border border-gray-200 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs uppercase tracking-wide text-gray-600">
                    {i + 1} · {b.type}
                  </span>
                  <Order
                    i={i}
                    length={blocks.length}
                    reorder={(d) => restructure(move(blocks, i, d))}
                    remove={() => {
                      if (confirm('Remove this block from the article?'))
                        restructure(blocks.filter((_, j) => j !== i));
                    }}
                  />
                </div>
                {b.type === 'rich-text' &&
                  (/<(?:iframe|figure|table|div|h[456]|section|video|details)\b/i.test(b.html) ? (
                    <label className="block text-xs">
                      Existing HTML with embedded content
                      <textarea
                        className={field + ' mt-2 font-mono'}
                        rows={7}
                        value={b.html}
                        onChange={(e) => update({ ...b, html: e.target.value })}
                      />
                    </label>
                  ) : (
                    <RichTextEditor content={b.html} onChange={(html) => update({ ...b, html })} />
                  ))}
                {b.type === 'video' && (
                  <>
                    <input
                      className={field}
                      placeholder="Paste a YouTube link"
                      aria-label="YouTube URL"
                      value={b.url}
                      onChange={(e) => update({ ...b, url: e.target.value.trim() })}
                    />
                    {youtubeEmbed(b.url) && (
                      <p className="text-xs text-emerald-700">
                        YouTube link recognised. Open Preview to check playback.
                      </p>
                    )}
                    <input
                      className={field}
                      placeholder="Video caption (optional)"
                      aria-label="Video caption"
                      value={b.caption || ''}
                      onChange={(e) => update({ ...b, caption: e.target.value })}
                    />
                  </>
                )}
                {b.type === 'gallery' && (
                  <>
                    <label className="text-sm">
                      Photos per row
                      <select
                        className={btn + ' ml-2'}
                        value={b.layout}
                        onChange={(e) => update({ ...b, layout: e.target.value as typeof b.layout })}
                      >
                        {['1-up', '2-up', '3-up'].map((l) => (
                          <option key={l} value={l}>
                            {l[0]}
                          </option>
                        ))}
                      </select>
                    </label>
                    {b.images.map((photo, j) => {
                      const change = (key: 'caption' | 'alt', text: string) =>
                        update({
                          ...b,
                          images: b.images.map((p, k) => (j === k ? { ...p, [key]: text } : p)),
                        });
                      return (
                        <div
                          key={j}
                          className="flex flex-wrap items-start gap-3 border-t border-gray-100 pt-3"
                        >
                          <Image
                            unoptimized
                            className="rounded-lg object-cover h-20 w-24"
                            width={96}
                            height={80}
                            src={photo.url}
                            alt={photo.alt || 'Photograph ' + (j + 1)}
                          />
                          <div className="flex-1 min-w-40 space-y-2">
                            <input
                              className={field}
                              placeholder="Caption"
                              aria-label="Photo caption"
                              value={photo.caption || ''}
                              onChange={(e) => change('caption', e.target.value)}
                            />
                            <input
                              className={field}
                              placeholder="Describe the image for screen readers"
                              aria-label="Alternative text"
                              value={photo.alt || ''}
                              onChange={(e) => change('alt', e.target.value)}
                            />
                            <Order
                              i={j}
                              length={b.images.length}
                              reorder={(d) => update({ ...b, images: move(b.images, j, d) })}
                              remove={() => update({ ...b, images: b.images.filter((_, k) => k !== j) })}
                            />
                          </div>
                        </div>
                      );
                    })}
                    <MediaPicker
                      label="Add to gallery"
                      exclude={b.images.map((p) => p.url)}
                      onPick={(urls) =>
                        update({ ...b, images: [...b.images, ...urls.map((url) => ({ url }))] })
                      }
                    />
                  </>
                )}
                {b.type === 'hero' && (
                  <>
                    <MediaPicker
                      label="Change hero photo"
                      limit={1}
                      onPick={([image]) => update({ ...b, image })}
                    />
                    {(['title', 'subtitle', 'author'] as const).map((key) => (
                      <input
                        className={field}
                        key={key}
                        placeholder={key}
                        aria-label={key}
                        value={b[key] || ''}
                        onChange={(e) => update({ ...b, [key]: e.target.value })}
                      />
                    ))}
                  </>
                )}
                {b.type === 'related-links' && (
                  <>
                    {b.links.map((link, j) => (
                      <div key={j} className="space-y-2">
                        {(['title', 'url', 'description'] as const).map((key) => (
                          <input
                            className={field}
                            key={key}
                            placeholder={'Link ' + key}
                            aria-label={'Link ' + key}
                            value={link[key] || ''}
                            onChange={(e) =>
                              update({
                                ...b,
                                links: b.links.map((item, k) =>
                                  j === k ? { ...item, [key]: e.target.value } : item,
                                ),
                              })
                            }
                          />
                        ))}
                        <Order
                          i={j}
                          length={b.links.length}
                          reorder={(d) => update({ ...b, links: move(b.links, j, d) })}
                          remove={() => update({ ...b, links: b.links.filter((_, k) => j !== k) })}
                        />
                      </div>
                    ))}
                    <button
                      type="button"
                      className={btn}
                      onClick={() => update({ ...b, links: [...b.links, { title: '', url: '' }] })}
                    >
                      Add link
                    </button>
                  </>
                )}
              </div>
            );
          })}
          <div className="rounded-xl border border-dashed border-gray-300 p-3 bg-gray-50">
            <p className="text-xs text-gray-600 mb-3">
              Add a block, then use the arrows to position it.
            </p>
            <div className="flex gap-2 items-start flex-wrap">
              <button type="button" className={btn} onClick={() => add({ type: 'rich-text', html: '' })}>
                + Text
              </button>
              <MediaPicker
                label="+ Photos"
                onPick={(urls) =>
                  add({
                    type: 'gallery',
                    layout: urls.length === 1 ? '1-up' : '2-up',
                    images: urls.map((url) => ({ url })),
                  })
                }
              />
              <button type="button" className={btn} onClick={() => add({ type: 'video', url: '' })}>
                + YouTube
              </button>
              <button
                type="button"
                className={btn}
                onClick={() => add({ type: 'related-links', links: [{ title: '', url: '' }] })}
              >
                + Links
              </button>
            </div>
          </div>
        </>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </section>
  );
}
