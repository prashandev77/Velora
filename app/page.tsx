import Home from '@/components/home/Home';
import { getAllPackages, toPackageCard } from '@/lib/data';
import '@/components/home/atelier.css';

export default function HomePage() {
  const listings = getAllPackages().then((packages) => packages.map(toPackageCard));
  return <Home listings={listings} />;
}
