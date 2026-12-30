import { InteriorHeader, Foot } from '@/components/home/Chrome';
import '@/components/home/atelier.css';
import './interior.css';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <InteriorHeader />
      <div className="travel-pages">{children}</div>
      <div className="avelora">
        <Foot />
      </div>
    </>
  );
}
