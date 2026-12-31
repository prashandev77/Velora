import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { navbarContent, heroContent } from '@/lib/content';
import { footerLinks } from '@/components/Footer';
import AdminSidebar from '@/app/admin/components/AdminSidebar';
import { PlanningSteps } from '@/components/home/Sections';

vi.mock('next/navigation', () => ({ usePathname: () => '/admin/guide-hub/categories' }));
vi.mock('@/app/admin/actions', () => ({ signOut: vi.fn() }));

describe('Avelora redesign', () => {
  it('uses one planner while keeping payment information accessible', () => {
    expect(navbarContent.links.find(link => link.label === 'Plan')?.href).toBe('/plan-your-trip');
    expect(navbarContent.ctaHref).toBe('/plan-your-trip');
    expect(footerLinks.support.find(link => link.label === 'Start Planning')?.href).toBe('/plan-your-trip');
    expect(footerLinks.support.find(link => link.label === 'Booking & Payment')?.href).toBe('/booking');
    for (const slide of heroContent.slides) {
      for (const button of slide.buttons) {
        if (button.label === 'Start Planning') expect(button.href).toBe('/plan-your-trip');
      }
    }
  });
  it('exposes categories and campaigns on compact admin navigation', () => {
    render(<AdminSidebar userEmail="staff@example.com" />);
    const menu = screen.getByLabelText('Admin navigation');
    fireEvent.click(menu);
    expect(menu).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('link', { name: 'Campaigns' })).toHaveAttribute(
      'href',
      '/admin/email-marketing/campaigns',
    );
    expect(screen.getAllByRole('link', { name: 'Categories' })[0]).toHaveAttribute(
      'href',
      '/admin/guide-hub/categories',
    );
    fireEvent.click(menu);
    expect(menu).toHaveAttribute('aria-expanded', 'false');
  });
  it('switches the illustrated planning steps and FAQ category', () => {
    render(<PlanningSteps />);
    const step = screen.getByRole('button', { name: /Refine & Confirm/ });
    fireEvent.click(step);
    expect(step).toHaveAttribute('aria-expanded', 'true');
    const tab = screen.getByRole('button', { name: 'On the Ground' });
    fireEvent.click(tab);
    expect(tab).toHaveAttribute('aria-pressed', 'true');
  });
});
