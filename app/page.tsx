import { SiteProvider } from '@/components/Social';
import { publicSettings } from '@/lib/read-settings';
import Home from '@/components/home/Home';
import { getAllPackages, toPackageCard } from '@/lib/data';
import '@/components/home/atelier.css';

export default async function HomePage() {
  const listings = getAllPackages().then((packages) =>
    packages.map(toPackageCard),
  );
  return (
    <SiteProvider settings={await publicSettings()}>
      <Home listings={listings} />
    </SiteProvider>
  );
}
