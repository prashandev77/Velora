'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, SquarePen, MailPlus, ExternalLink } from 'lucide-react';

const sections: Record<string, string> = {
  'guide-hub': 'Guide Hub',
  'email-marketing': 'Email Marketing',
  settings: 'Website settings',
  'change-password': 'Change password',
  bookings: 'Bookings',
  packages: 'Packages',
};
export default function WorkspaceBar() {
  const path = usePathname().split('/').slice(2);
  const active = sections[path[0]] ?? 'Overview';
  return (
    <div className="workspace-bar">
      <nav aria-label="Admin location">
        <Link href="/admin">Workspace</Link>
        <ChevronRight size={14} />
        {active}
      </nav>
      <div>
        <Link href="/admin/guide-hub/new">
          <SquarePen size={16} />
          New guide
        </Link>
        <Link href="/admin/email-marketing/campaigns/new">
          <MailPlus size={16} />
          New campaign
        </Link>
        <Link href="/" target="_blank" rel="noopener">
          <ExternalLink size={16} />
          Website
        </Link>
      </div>
    </div>
  );
}
