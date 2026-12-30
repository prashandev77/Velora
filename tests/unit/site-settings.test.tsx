import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
  defaults,
  melbourneYear,
  platforms,
  siteSchema,
} from '@/lib/site-settings';
import { SiteProvider, SocialLinks } from '@/components/Social';

describe('Website settings', () => {
  it('uses local New Year in Melbourne', () => {
    expect(melbourneYear(new Date('2026-12-31T12:59:59Z'))).toBe('2026');
    expect(melbourneYear(new Date('2026-12-31T13:00:00Z'))).toBe('2027');
    expect(melbourneYear(new Date('2027-12-31T13:00:00Z'))).toBe('2028');
  });
  it('renders five labelled links and hides cleared ones', () => {
    const { rerender } = render(<SocialLinks />);
    for (const name of platforms)
      expect(screen.getByRole('link', { name })).toHaveAttribute(
        'href',
        defaults.social[name],
      );
    rerender(
      <SiteProvider
        settings={{ ...defaults, social: { ...defaults.social, Facebook: '' } }}
      >
        <SocialLinks />
      </SiteProvider>,
    );
    expect(screen.queryByRole('link', { name: 'Facebook' })).toBeNull();
  });
  it('rejects unsafe links and missing payment methods', () => {
    expect(siteSchema.safeParse(defaults).success).toBe(true);
    for (const Facebook of [
      'javascript:alert(1)',
      'https://facebook.com.example.org/path',
      'https://user@facebook.com/foo',
    ]) {
      expect(
        siteSchema.safeParse({
          ...defaults,
          social: { ...defaults.social, Facebook },
        }).success,
      ).toBe(false);
    }
    expect(siteSchema.safeParse({ ...defaults, methods: [] }).success).toBe(
      false,
    );
  });
});
