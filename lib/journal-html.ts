import sanitize from 'sanitize-html';
import { youtubeEmbed } from './journal';

export function journalHTML(html: string) {
  return sanitize(html, {
    allowedTags: [...sanitize.defaults.allowedTags, 'img', 'iframe', 'u', 's', 'mark'],
    allowedAttributes: {
      a: ['href', 'title', 'target', 'rel'],
      img: ['src', 'alt', 'title', 'loading', 'decoding'],
      iframe: ['src', 'title', 'loading', 'allow', 'allowfullscreen', 'referrerpolicy'],
      ol: ['start'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: { img: ['https'], iframe: ['https'] },
    allowProtocolRelative: false,
    transformTags: {
      iframe: (_, attrs) => {
        const src = youtubeEmbed(attrs.src);
        return {
          tagName: 'iframe',
          attribs: {
            src: src || '',
            title: attrs.title || 'YouTube video',
            loading: 'lazy',
            allow: 'encrypted-media; picture-in-picture; fullscreen',
            allowfullscreen: 'true',
            referrerpolicy: 'strict-origin-when-cross-origin',
          },
        };
      },
      a: sanitize.simpleTransform('a', { rel: 'noopener noreferrer' }),
      img: sanitize.simpleTransform('img', { loading: 'lazy', decoding: 'async' }),
    },
    exclusiveFilter: (frame) => (frame.tag === 'iframe' || frame.tag === 'img') && !frame.attribs.src,
  });
}
