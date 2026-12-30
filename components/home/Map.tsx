import { useState, useRef, useEffect } from 'react';
import { ArrowUpRight, ArrowRight, Compass, X } from 'lucide-react';
import { destinationsContent as dest } from '@/lib/content';
import { provinces } from './regions';
import { Title, Photo, Detail, type Show } from './ui';

export function Atlas({ show, start }: { show: Show; start: (d: string) => void }) {
  const [index, select] = useState(-1);
  const [hover, setHover] = useState(-1);
  const map = useRef<HTMLDivElement>(null);
  const place = useRef<HTMLDivElement>(null);
  const region = provinces[index];
  useEffect(() => {
    const root = map.current!;
    const controller = new AbortController();
    // The SVG is the site's own static province map. Each labelled button is a keyboard alternative.
    fetch('/Sri_Lanka_Map.svg', { signal: controller.signal })
      .then((r) => (r.ok ? r.text() : ''))
      .then((xml) => {
        if (!xml || controller.signal.aborted) return;
        const svg = new DOMParser().parseFromString(xml, 'image/svg+xml').querySelector('svg');
        if (!svg) return;
        root.replaceChildren(svg);
        provinces.forEach((r, i) => {
          const g = svg.querySelector('#' + r.id);
          if (!g) return;
          g.classList.add('province');
          g.addEventListener('click', () => {
            select(i);
            if (innerWidth < 800) place.current?.scrollIntoView({ block: 'nearest' });
          });
          g.addEventListener('pointerenter', () => setHover(i));
          g.addEventListener('pointerleave', () => setHover(-1));
        });
      })
      .catch(() => {
        /* Province buttons stay available when the SVG cannot load. */
      });
    return () => {
      controller.abort();
      root.replaceChildren();
    };
  }, []);
  useEffect(() => {
    provinces.forEach((r, i) => {
      const g = map.current?.querySelector('#' + r.id);
      g?.classList.toggle('pinned', i === index);
      g?.classList.toggle('over', i === hover);
    });
  }, [index, hover]);
  return (
    <section id="destinations" className="block">
      <Title data={dest} accent="the Maldives & Beyond" />
      <div className="atlas reveal">
        <div id="map" ref={map} aria-hidden="true" />
        <div className="mapPanel">
          <div className="chips">
            {provinces.map((r, i) => (
              <button
                key={r.id}
                className={i === hover ? 'over' : ''}
                onPointerEnter={() => setHover(i)}
                onPointerLeave={() => setHover(-1)}
                onClick={() => select(i)}
                aria-pressed={index === i}
              >
                {r.name}
              </button>
            ))}
          </div>
          <div id="place" ref={place} aria-live="polite">
            {region ? (
              <div key={region.id}>
                <div className="provincePic">
                  <Photo src={region.heroImage} />
                  <h3>{region.name} Province</h3>
                  <button className="round" aria-label="Clear province" onClick={() => select(-1)}>
                    <X className="ico" />
                  </button>
                </div>
                <p>{region.intro}</p>
                <div className="cities">
                  {region.cities.map((c, city) => (
                    <button key={c.name} onClick={() => show({ kind: 'region', index, city })}>
                      <Photo src={c.image} sizes="55px" />
                      <span>
                        {c.name}
                        <small>{c.bestTime}</small>
                      </span>
                      <ArrowUpRight className="ico" />
                    </button>
                  ))}
                </div>
                <div className="buttons">
                  <button className="pill" onClick={() => start(region.name + ' Province')}>
                    {dest.ctaPrimary}
                    <ArrowRight className="ico" />
                  </button>
                  <button className="line" onClick={() => show({ kind: 'region', index })}>
                    {dest.ctaSecondary}
                    <ArrowUpRight className="ico" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="empty">
                <Compass className="ico" />
                <h3>{dest.emptyState.title}</h3>
                <p>{dest.emptyState.description}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
export function Guide({
  index,
  city,
  start,
}: {
  index: number;
  city?: number;
  start: (d: string) => void;
}) {
  const r = provinces[index],
    c = city === undefined ? null : r.cities[city];
  return c ? (
    <>
      <p>{c.intro}</p>
      <h4>Best time · {c.bestTime}</h4>
      <p>{c.attractions.join(' · ')}</p>
      <button className="pill" onClick={() => start(c.name)}>
        {dest.ctaPrimary}
        <ArrowRight className="ico" />
      </button>
    </>
  ) : (
    <>
      <p>{r.intro}</p>
      {r.cities.map((c) => (
        <Detail key={c.name} title={c.name} open>
          <Photo src={c.image} />
          <p>{c.intro}</p>
          {c.bestTime} · {c.attractions.join(' · ')}
        </Detail>
      ))}
    </>
  );
}
