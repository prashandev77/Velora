import { describe, expect, it, vi, afterEach } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import StartPlanning from '@/components/StartPlanning';
import { submitInquiry } from '@/app/(public)/plan-your-trip/actions';
import AdminSidebar from '@/app/admin/components/AdminSidebar';
import { PlanningSteps } from '@/components/home/Sections';

vi.mock('@/app/(public)/plan-your-trip/actions', () => ({ submitInquiry: vi.fn() }));
vi.mock('next/navigation', () => ({ usePathname: () => '/admin/guide-hub/categories' }));
vi.mock('@/app/admin/actions', () => ({ signOut: vi.fn() }));
afterEach(() => vi.unstubAllEnvs());

describe('Avelora redesign', () => {
  it('includes the selected destination and interests in an enquiry and allows retry', async () => {
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', '');
    const submit = vi.mocked(submitInquiry);
    submit
      .mockResolvedValueOnce({ success: false, error: 'Please retry' })
      .mockResolvedValueOnce({ success: true });
    render(<StartPlanning destinationInterest="Sigiriya" setDestinationInterest={() => {}} />);
    const send = screen.getByRole('button', { name: /Start Planning/i });
    expect(send).toBeDisabled();
    fireEvent.change(screen.getByLabelText(/Full Name/), { target: { value: 'Test Visitor' } });
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: 'visitor@example.com' } });
    fireEvent.click(screen.getByLabelText('Wildlife & Safari'));
    fireEvent.click(send);
    expect(await screen.findByRole('alert')).toHaveTextContent('Please retry');
    const fd = submit.mock.calls[0][0];
    expect(fd.get('message')).toContain('Destination interest: Sigiriya');
    expect(fd.get('experiences')).toBe('Wildlife & Safari');
    fireEvent.click(send);
    expect(await screen.findByRole('status')).toHaveTextContent('Thank You!');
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
