'use client';
import { Suspense, useEffect, useState } from 'react';
import { navbarContent, travelStyleContent, destinationsContent } from '@/lib/content';
import StartPlanning from '../StartPlanning';
import { Opening, TravelStyles } from './Opening';
import { Atlas, Guide } from './Map';
import { provinces } from './regions';
import { Story, Purpose, PlanningSteps } from './Sections';
import { Catalog, Journey, JourneyList, StylesList } from './Journeys';
import { Header, Foot, Drawer, MenuLinks } from './Chrome';
import type { Panel, Listings, Saves } from './ui';

function useSaved() {
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem('avelora-journeys') || '[]');
      if (Array.isArray(saved)) {
        const frame = requestAnimationFrame(() => setIds(saved.filter((x) => typeof x === 'string')));
        return () => cancelAnimationFrame(frame);
      }
    } catch {
      /* Private mode may disable storage. */
    }
  }, []);
  return {
    ids,
    toggle(id: string) {
      const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
      setIds(next);
      try {
        sessionStorage.setItem('avelora-journeys', JSON.stringify(next));
      } catch {
        /* Keep in memory. */
      }
    },
  };
}
function Overlay({
  panel,
  show,
  start,
  saved,
  listings,
}: {
  panel: Panel;
  show: (p: Panel | null) => void;
  start: (d: string) => void;
  saved: Saves;
  listings: Listings;
}) {
  const close = () => show(null);
  switch (panel.kind) {
    case 'menu':
      return (
        <Drawer close={close} title={navbarContent.mobileNavLabel}>
          <MenuLinks />
        </Drawer>
      );
    case 'styles':
      return (
        <Drawer close={close} title="What's Your Sri Lanka?" tag={travelStyleContent.tag}>
          <StylesList show={show} />
        </Drawer>
      );
    case 'region': {
      const r = provinces[panel.index],
        city = panel.city === undefined ? null : r.cities[panel.city];
      return (
        <Drawer
          title={city?.name || r.name + ' Province'}
          tag={city ? r.name + ' Province' : destinationsContent.tag}
          image={city?.image || r.heroImage}
          close={close}
        >
          <Guide index={panel.index} city={panel.city} start={start} />
        </Drawer>
      );
    }
    case 'journey': {
      const t = panel.trip;
      return (
        <Drawer
          close={close}
          title={t.title}
          tag={t.days + ' Days · ' + (t.travelStyle || t.tag || t.category)}
          image={t.image_url}
        >
          <Journey trip={t} saved={saved} start={start} />
        </Drawer>
      );
    }
    default: {
      const style = panel.kind === 'style' ? panel.index : undefined;
      return (
        <Drawer
          close={close}
          title={style !== undefined ? travelStyleContent.tiles[style].heading : 'Saved journeys'}
        >
          <Suspense fallback={<p>Loading journeys…</p>}>
            <JourneyList style={style} show={show} listings={listings} saved={saved} />
          </Suspense>
        </Drawer>
      );
    }
  }
}
export default function Home({ listings }: { listings: Listings }) {
  const [destination, setDestination] = useState(''),
    [panel, show] = useState<Panel | null>(null);
  const saved = useSaved();
  function start(value: string) {
    setDestination(value);
    show(null);
    requestAnimationFrame(() => document.getElementById('start-planning')?.scrollIntoView());
  }
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add('in');
            observer.unobserve(e.target);
          }
      },
      { rootMargin: '0px 0px 40px' },
    );
    document.querySelectorAll('.avelora .reveal').forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <div className="avelora">
      <Header
        openMenu={() => show({ kind: 'menu' })}
        openSaved={() => show({ kind: 'saved' })}
        saved={!!saved.ids.length}
      />
      <main>
        <Opening show={show} />
        <TravelStyles show={show} />
        <Story show={show} />
        <Suspense
          fallback={
            <section id="packages" className="block" aria-busy="true">
              Loading journeys…
            </section>
          }
        >
          <Catalog listings={listings} show={show} saved={saved} />
        </Suspense>
        <Atlas show={show} start={start} />
        <Purpose />
        <StartPlanning destinationInterest={destination} setDestinationInterest={setDestination} />
        <PlanningSteps />
      </main>
      <Foot />
      {panel && (
        <Overlay
          key={panel.kind}
          panel={panel}
          show={show}
          start={start}
          saved={saved}
          listings={listings}
        />
      )}
    </div>
  );
}
