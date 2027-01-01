import { SiteProvider } from '@/components/Social';
import { publicSettings } from '@/lib/read-settings';
import Home from '@/components/home/Home';
import { getAllPackages, toPackageCard } from '@/lib/data';
import '@/components/home/atelier.css';

export default async function HomePage() {
  const [settings, listings] = await Promise.all([
    publicSettings(),
    getAllPackages().then((packages) => packages.map(toPackageCard)).catch(() => []),
  ]);
  return (
    <SiteProvider settings={settings}>
      <Home listings={listings} newsletterPreview={process.env.VERCEL_ENV !== 'production'} />
    </SiteProvider>
  );
}
