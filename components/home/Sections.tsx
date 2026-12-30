import { useState } from 'react';
import Link from 'next/link';
import { Shield, Compass, Sparkles, Headphones, ArrowRight, ArrowUpRight, Sparkle } from 'lucide-react';
import {
  whyAveloraContent as why,
  howItWorksContent as how,
  faqContent as faq,
  privateTravelPromiseContent as promise,
} from '@/lib/content';
import { Title, Photo, Detail, type Show } from './ui';
import { features } from '../ResponsibleTravel';

export function Story({ show }: { show: Show }) {
  return (
    <>
      <section id="about" className="block split">
        <div className="arch reveal">
          <Photo src="/Photos/Other sections/Velora Difference new.avif" alt="Avelora Travel" />
          <div className="seal">
            <Compass className="ico" />
          </div>
        </div>
        <div>
          <Title data={why} accent="Beautifully Delivered." subtitle={why.description} />
          <div className="benefits reveal">
            {why.values.map((v, i) => {
              const Icon = [Shield, Compass, Sparkles, Headphones][i];
              return (
                <article key={v.title}>
                  <Icon className="ico" />
                  <h3>{v.title}</h3>
                  <p>{v.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
      <section id="your-lanka" className="feature">
        <div className="reel">
          <Photo src="/images/sigiriya.jpg" sizes="100vw" />
        </div>
        <div className="inside reveal">
          <div className="tag">WHAT&apos;S YOUR SRI LANKA?</div>
          <h2>
            There Isn&apos;t Just One Sri Lanka.
            <br />
            <i>There&apos;s Your Sri Lanka.</i>
          </h2>
          <p>
            Wildlife and wilderness. Ancient cultures and tea country. Adventure, wellness, romance and
            tropical shores. Discover the side of Sri Lanka that speaks to you, then we&apos;ll shape the
            journey around your dates, pace and style.
          </p>
          <button className="pill" onClick={() => show({ kind: 'styles' })}>
            FIND YOUR SRI LANKA <ArrowRight className="ico" />
          </button>
        </div>
      </section>
    </>
  );
}
export function Purpose() {
  return (
    <section id="responsible" className="block split">
      <div className="landscape reveal">
        <Photo src="/images/tea-plantation.jpg" alt="Tea plantation in Sri Lanka" />
      </div>
      <div className="reveal">
        <div className="tag">TRAVEL WITH PURPOSE</div>
        <h2>
          Travel Beautifully. <i>Travel Responsibly.</i>
        </h2>
        <p>
          We believe the best journeys respect the places that make them possible. Where possible, we
          favour locally owned stays and experiences, thoughtful wildlife encounters and genuine
          connections with local communities, while keeping your journey focused on experiences worth
          having, not unnecessary commission-driven tourist stops.
        </p>
        <Link className="line" href="/about#responsible-travel">
          OUR APPROACH TO RESPONSIBLE TRAVEL <ArrowUpRight className="ico" />
        </Link>
        <div>
          {features.map((f, i) => (
            <Detail key={f.title} title={f.title} open={i === 0}>
              <p>{f.description}</p>
            </Detail>
          ))}
        </div>
      </div>
    </section>
  );
}
export function PlanningSteps() {
  const [step, setStep] = useState(0),
    [tab, setTab] = useState(0);
  return (
    <>
      <section id="how-it-works" className="block">
        <Title data={how} accent="Start to Finish" />
        <div className="process reveal">
          <div className="stack">
            {how.steps.map((s, i) => (
              <div className={step === i ? 'sheet front' : 'sheet'} key={s.title}>
                <Photo src={s.image} alt={s.title} />
              </div>
            ))}
          </div>
          <div className="steps">
            {how.steps.map((s, i) => (
              <button key={s.number} aria-expanded={step === i} onClick={() => setStep(i)}>
                <b>{s.number}</b>
                <span>
                  <strong>{s.title}</strong>
                  <span className="desc">{s.description}</span>
                </span>
                <ArrowRight className="ico" />
              </button>
            ))}
          </div>
        </div>
      </section>
      <section id="faq" className="block">
        <div>
          <Title data={faq} accent="Questions" />
          <div className="tabs">
            {faq.categories.map((t, i) => (
              <button key={t.title} onClick={() => setTab(i)} aria-pressed={tab === i}>
                {t.title} <ArrowRight className="ico" />
              </button>
            ))}
          </div>
        </div>
        <div id="questions" key={tab}>
          {faq.categories[tab].items.map((item, i) => (
            <Detail title={item.q} key={item.q} open={i === 0}>
              <p>{item.a}</p>
            </Detail>
          ))}
        </div>
      </section>
      <section id="promise" className="block">
        <Title data={promise} accent="Promise" />
        <div className="pledge reveal">
          {promise.promises.map((p) => (
            <div key={p}>
              <Sparkle className="ico" />
              {p}
            </div>
          ))}
        </div>
        <p className="sign">
          <i>{promise.tagline}</i>
        </p>
      </section>
    </>
  );
}
