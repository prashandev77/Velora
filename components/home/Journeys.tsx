import { use, useEffect, useState } from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import Link from 'next/link';
import { signatureJourneysContent, travelStyleContent } from '@/lib/content';
import type { PackageCard } from '@/lib/data';
import { Detail, Photo, Save, Title, type Listings, type Saves, type Show } from './ui';
import { loadItinerary } from './itinerary';

const href = (t: PackageCard) => '/journeys/' + t.category + '/' + t.slug;
type Props = { listings: Listings; show: Show; saved: Saves };
export function Catalog({ listings, show, saved }: Props) {
  const trips = use(listings);
  return (
    <section id="packages" className="block">
      <Title
        data={signatureJourneysContent}
        accent="Private Journeys"
        subtitle="Start with one of our signature itineraries, then tailor every detail to suit your dates, style and priorities."
      />
      <div className="catalog">
        {trips.map((t) => (
          <article className="trip reveal" key={t.id}>
            <a
              className="openTrip"
              href={href(t)}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                show({ kind: 'journey', trip: t });
              }}
            >
              <div className="photo">
                <Photo src={t.image_url} sizes="(max-width:760px) 92vw, (max-width:1180px) 40vw, 23vw" />
                <span>{t.days} Days</span>
              </div>
              <h3>{t.title}</h3>
              <small>{t.travelStyle || t.tag}</small>
              <p>{t.description}</p>
              <div className="route">
                <MapPin className="ico" />
                {t.route?.join(' → ')}
              </div>
              <div className="read">
                View Journey <ArrowRight className="ico" />
              </div>
            </a>
            <Save trip={t} saved={saved} card />
          </article>
        ))}
      </div>
      {!trips.length && <p>Journeys are currently unavailable. Please contact our travel designers.</p>}
      <Link className="pill dark" href="/journeys">
        View All Journeys <ArrowRight className="ico" />
      </Link>
    </section>
  );
}
export function StylesList({ show }: { show: Show }) {
  return travelStyleContent.tiles.map((t, index) => (
    <button className="choice" key={t.heading} onClick={() => show({ kind: 'style', index })}>
      <Photo src={t.image} sizes="80px" />
      {t.heading}
      <ArrowRight className="ico" />
    </button>
  ));
}
const styleSlugs = [
  ['avelora-discovery', 'grand-explorer', 'family-adventure'],
  ['avelora-wild', 'the-girls-escape', 'grand-explorer'],
  ['avelora-signature', 'avelora-romance', 'avelora-wellness'],
  ['avelora-romance', 'avelora-signature', 'the-girls-escape'],
];
export function JourneyList({ listings, show, saved, style }: Props & { style?: number }) {
  const trips = use(listings);
  const slugs = style === undefined ? null : styleSlugs[style];
  const items = slugs
    ? slugs.flatMap((slug) => trips.filter((t) => t.slug === slug))
    : trips.filter((t) => saved.ids.includes(t.id));
  return (
    <>
      {items.length === 0 && (
        <p>
          {slugs
            ? 'Explore the full collection for available journeys.'
            : 'Use the heart on a journey to save it here during your visit.'}
        </p>
      )}
      {items.map((t) => (
        <button className="choice" key={t.id} onClick={() => show({ kind: 'journey', trip: t })}>
          <Photo src={t.image_url} sizes="80px" />
          <span>
            {t.title}
            <small>{t.days} Days</small>
          </span>
          <ArrowRight className="ico" />
        </button>
      ))}
      <a className="line" href="#packages">
        View All Journeys →
      </a>
    </>
  );
}
export function Journey({
  trip: t,
  saved,
  start,
}: {
  trip: PackageCard;
  saved: Saves;
  start: (d: string) => void;
}) {
  const [data, setData] = useState<Awaited<ReturnType<typeof loadItinerary>>>();
  useEffect(() => {
    let active = true;
    loadItinerary(t.id)
      .then((value) => {
        if (active) setData(value);
      })
      .catch(() => {
        if (active) setData(null);
      });
    return () => {
      active = false;
    };
  }, [t.id]);
  return (
    <>
      <p>{t.description}</p>
      <p className="route">{t.route?.join(' → ')}</p>
      <div className="buttons">
        <button className="pill" onClick={() => start(t.title)}>
          Start Planning <ArrowRight className="ico" />
        </button>
        <Save trip={t} saved={saved} />
      </div>
      <Link className="line" href={href(t)}>
        View full journey <ArrowRight className="ico" />
      </Link>
      <h3>Itinerary</h3>
      {data === undefined ? (
        <p role="status">Loading itinerary…</p>
      ) : !data?.itinerary?.length ? (
        <p>Please see the full journey for the latest itinerary.</p>
      ) : (
        data.itinerary.map((d, i) => (
          <Detail key={i} title={'Day ' + d.day + ' · ' + d.title}>
            <p>{d.description}</p>
            {d.highlights?.join(' · ')}
          </Detail>
        ))
      )}
      {data &&
        Object.entries({
          Highlights: data.highlights,
          Included: data.included,
          'Not included': data.notIncluded,
        }).map(([k, v]) =>
          v?.length ? (
            <Detail key={k} title={k}>
              {v.map((x, i) => (
                <div key={i}>{x}</div>
              ))}
            </Detail>
          ) : null,
        )}
    </>
  );
}
