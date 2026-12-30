import { SiteProvider } from '@/components/Social';
import { publicSettings } from '@/lib/read-settings';
import { InteriorHeader, Foot } from '@/components/home/Chrome';
import '@/components/home/atelier.css';
import './interior.css';

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SiteProvider settings={await publicSettings()}>
      <InteriorHeader />
      <div className="travel-pages">{children}</div>
      <div className="avelora">
        <Foot />
      </div>
    </SiteProvider>
  );
}
