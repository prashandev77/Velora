import { describe, it, expect } from 'vitest';
import { journalHTML } from '@/lib/journal-html';
import { youtubeEmbed, journalContent } from '@/lib/journal';
import { buildContentSecurityPolicy } from '@/lib/csp';
import { photoPath, references } from '@/lib/media';

describe('Journal player', () => {
  const id = 'Abc12345_-Z';
  for (const host of ['www.youtube.com', 'www.youtube-nocookie.com']) {
    it('allows only a canonical embed on ' + host, () => {
      const url = 'https://' + host + '/embed/' + id;
      const html = journalHTML(
        '<h2>Island</h2><iframe src="' + url + '?si=tracking" srcdoc="bad" onload="bad()"></iframe>',
      );
      expect(html).toContain('<h2>Island</h2>');
      expect(html).toContain('src="' + url + '"');
      expect(html).not.toMatch(/srcdoc|onload|tracking/);
      expect(
        buildContentSecurityPolicy('abc')
          .split('; ')
          .find((p) => p.startsWith('frame-src')),
      ).toContain('https://' + host);
    });
  }
  it('normalises watch and share links', () => {
    expect(youtubeEmbed('https://youtu.be/' + id + '?t=32s')).toBe(
      'https://www.youtube.com/embed/' + id + '?start=32',
    );
    expect(youtubeEmbed('https://youtube.com/watch?v=' + id)).toBe(
      'https://www.youtube.com/embed/' + id,
    );
  });
  it('removes script, executable URLs, spoofed hosts and other frames', () => {
    for (const src of [
      'javascript:alert(1)',
      'https://www.youtube.com.evil.test/embed/' + id,
      'https://www.youtube.com@evil.test/embed/' + id,
      'https://www.youtube.com/redirect',
      '//www.youtube.com/embed/' + id,
    ]) {
      expect(
        journalHTML(
          '<script>alert(1)</script><iframe src="' +
            src +
            '"></iframe><img src="javascript:alert(1)" onerror="bad()">',
        ),
      ).toBe('');
      expect(journalContent.safeParse([{ type: 'video', url: src }]).success).toBe(false);
    }
  });
});
describe('Shared photos', () => {
  it('finds references in drafts and gallery URLs', () => {
    expect(
      references('gallery/a.webp', {
        Guide: '<img src="/journey-images/gallery/a.webp">',
        Journey: '["/journey-images/gallery/a.webp?x"]',
        Email: 'other',
      }),
    ).toEqual(['Guide', 'Journey']);
  });
  it('accepts uploaded file paths only', () => {
    expect(photoPath.test('guides/1234-s6.webp')).toBe(true);
    for (const path of ['../a.webp', 'gallery/../a.webp', 'gallery/a.svg', 'https://host/photo.webp'])
      expect(photoPath.test(path)).toBe(false);
  });
});

it('keeps valid existing content and rejects incomplete links and empty photo grids', () => {
  const existing = [
    { type: 'rich-text', html: '<h2>Island</h2><p>Coast &amp; hills</p>' },
    { type: 'gallery', layout: '1-up', images: [{ url: '/photo.webp', caption: 'Coast' }] },
    { type: 'related-links', links: [{ title: 'Journeys', url: '/journeys' }] },
  ];
  expect(journalContent.parse(existing)).toEqual(existing);
  expect(journalContent.safeParse([{ type: 'gallery', layout: '1-up', images: [] }]).success).toBe(false);
  expect(
    journalContent.safeParse([
      { type: 'related-links', links: [{ title: 'Click', url: 'javascript:alert(1)' }] },
    ]).success,
  ).toBe(false);
});
