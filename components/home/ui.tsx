import Image from 'next/image';
import { Plus, Heart } from 'lucide-react';
import type { ReactNode } from 'react';
import type { PackageCard } from '@/lib/data';

export type Listings = Promise<PackageCard[]>;
export type Panel =
  | { kind: 'menu' | 'saved' | 'styles' }
  | { kind: 'style'; index: number }
  | { kind: 'journey'; trip: PackageCard }
  | { kind: 'region'; index: number; city?: number };

export type Show = (p: Panel) => void;
export function Photo({
  src,
  alt = '',
  sizes = '(max-width: 760px) 95vw, 45vw',
}: {
  src: string;
  alt?: string;
  sizes?: string;
}) {
  return <Image src={src} alt={alt} width={1200} height={800} sizes={sizes} />;
}
export function Title({
  data,
  accent,
  subtitle = data.subtitle,
}: {
  data: { tag: string; heading: string; subtitle?: string };
  accent: string;
  subtitle?: string;
}) {
  const [first, last] = data.heading.split(accent);
  return (
    <div className="title reveal">
      <div className="tag">{data.tag}</div>
      <h2>
        {first}
        {last !== undefined && (
          <>
            <i>{accent}</i>
            {last}
          </>
        )}
      </h2>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}
export function Detail({
  title,
  children,
  open = false,
}: {
  title: string;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <details open={open}>
      <summary>
        {title}
        <Plus className="ico" />
      </summary>
      <div className="answer">{children}</div>
    </details>
  );
}
export type Saves = { ids: string[]; toggle: (id: string) => void };
export function Save({
  trip,
  saved,
  card = false,
}: {
  trip: PackageCard;
  saved: Saves;
  card?: boolean;
}) {
  const active = saved.ids.includes(trip.id);
  return (
    <button
      className={card ? 'heart round' : 'round'}
      aria-label={'Save ' + trip.title}
      data-save={trip.id}
      aria-pressed={active}
      title={active ? 'Remove from saved' : 'Save journey'}
      onClick={() => saved.toggle(trip.id)}
    >
      <Heart className="ico" />
    </button>
  );
}
