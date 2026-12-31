import { z } from 'zod';

export function youtubeEmbed(input: string) {
  try {
    const url = new URL(input);
    if (url.protocol !== 'https:' || url.port || url.username || url.password) return null;
    const privacy = url.hostname === 'www.youtube-nocookie.com';
    const short = url.hostname === 'youtu.be';
    if (
      !privacy &&
      !short &&
      !['www.youtube.com', 'youtube.com', 'm.youtube.com'].includes(url.hostname)
    )
      return null;
    const id = short
      ? url.pathname.slice(1)
      : url.pathname === '/watch'
        ? url.searchParams.get('v')
        : url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)\/?$/)?.[1];
    if (!id || !/^[\w-]{11}$/.test(id)) return null;
    const target = new URL(
      'https://' + (privacy ? 'www.youtube-nocookie.com' : 'www.youtube.com') + '/embed/' + id,
    );
    for (const key of ['start', 'end', 'rel', 'controls', 'cc_load_policy', 'playsinline']) {
      const value = url.searchParams.get(key);
      if (value && /^\d{1,7}$/.test(value)) target.searchParams.set(key, value);
    }
    const time = url.searchParams.get('t')?.match(/^(\d{1,7})s?$/);
    if (time && !target.searchParams.has('start')) target.searchParams.set('start', time[1]);
    return target.href;
  } catch {
    return null;
  }
}

const image = z
  .string()
  .regex(/^(?:https:\/\/[^\s/]+\/|\/(?![\\/]))/i, 'Enter an HTTPS or local image URL.');
export const articleLink = z
  .string()
  .regex(/^(?:https?:\/\/|mailto:|tel:|#|\/(?![\\/]))/i, 'Enter a valid link.');
const optional = z.string().optional();

export const journalBlock = z.discriminatedUnion('type', [
  z
    .object({ type: z.literal('hero'), image, title: z.string(), subtitle: optional, author: optional })
    .passthrough(),
  z.object({ type: z.literal('rich-text'), html: z.string() }).passthrough(),
  z.object({ type: z.literal('video'), url: z.string(), caption: optional }).passthrough(),
  z
    .object({
      type: z.literal('gallery'),
      layout: z.enum(['1-up', '2-up', '3-up']),
      images: z.array(z.object({ url: image, caption: optional, alt: optional }).passthrough()),
    })
    .passthrough(),
  z
    .object({
      type: z.literal('related-links'),
      links: z.array(
        z.object({ url: z.string(), title: z.string(), description: optional }).passthrough(),
      ),
    })
    .passthrough(),
]);
export const journalContent = z.array(journalBlock).superRefine((blocks, ctx) => {
  blocks.forEach((block, i) => {
    if (
      block.type === 'related-links' &&
      (!block.links.length ||
        block.links.some((item) => !item.title.trim() || !articleLink.safeParse(item.url).success))
    ) {
      ctx.addIssue({
        code: 'custom',
        path: [i, 'links'],
        message: 'Enter a title and valid URL for each link.',
      });
    }
    if (block.type === 'video' && !youtubeEmbed(block.url))
      ctx.addIssue({ code: 'custom', path: [i, 'url'], message: 'Enter a valid YouTube video URL.' });
    if (block.type === 'gallery' && !block.images.length)
      ctx.addIssue({
        code: 'custom',
        path: [i, 'images'],
        message: 'Choose a photograph or remove the empty gallery.',
      });
  });
});
