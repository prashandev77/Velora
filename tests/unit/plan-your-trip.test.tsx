import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import PlanYourTripPage from '@/app/(public)/plan-your-trip/page';
import { submitInquiry } from '@/app/(public)/plan-your-trip/actions';

vi.mock('next/navigation', () => ({
    useSearchParams: () => new URLSearchParams('journeyName=Avelora%20Signature'),
}));
vi.mock('@/app/(public)/plan-your-trip/actions', () => ({ submitInquiry: vi.fn() }));
vi.mock('framer-motion', () => {
    const container = ({ children }: { children: ReactNode }) => <div>{children}</div>;
    return { motion: { div: container }, AnimatePresence: container };
});

it('retains the selected journey and allows retry after a failed enquiry', async () => {
    vi.stubEnv('NEXT_PUBLIC_TURNSTILE_SITE_KEY', '');
    const submit = vi.mocked(submitInquiry);
    submit.mockRejectedValueOnce(new Error('offline'))
        .mockResolvedValueOnce({ success: false, error: 'Please retry' })
        .mockResolvedValueOnce({ success: true });
    render(<PlanYourTripPage />);
    fireEvent.change(screen.getByLabelText(/Full Name/i), { target: { value: 'Test Visitor' } });
    fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'visitor@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));
    fireEvent.change(screen.getByLabelText(/Trip Length/), { target: { value: '5–7 days' } });
    fireEvent.click(screen.getByText('Wildlife & Safari'));
    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));
    fireEvent.change(screen.getByLabelText('Trip details'), { target: { value: 'Tea country' } });
    const send = screen.getByRole('button', { name: /Plan Your Journey/ });
    fireEvent.click(send);
    expect(await screen.findByRole('alert')).toHaveTextContent('connection');
    expect(submit.mock.calls[0][0].get('message')).toBe('Journey: Avelora Signature\nTea country');
    fireEvent.click(send);
    expect(await screen.findByRole('alert')).toHaveTextContent('Please retry');
    fireEvent.click(send);
    expect(await screen.findByText('Enquiry Received!')).toBeVisible();
    vi.unstubAllEnvs();
}, 15000);
