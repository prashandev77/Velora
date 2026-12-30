import Image from 'next/image';
import { useEffect, useState, useRef } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play, Plus } from 'lucide-react';
import { heroContent, travelStyleContent } from '@/lib/content';
import { Photo, Title, type Show } from './ui';

const { slides } = heroContent;
const accents = [
  'Sri Lanka,',
  'Refined Comfort',
  'Thoughtfully Curated',
  'Timeless Escapes.',
  'Perfected',
];
const number = (n: number) => String(n).padStart(2, '0');
export function Opening({ show }: { show: Show }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const hero = useRef<HTMLElement>(null);
  const touch = useRef([0, 0]);
  const slide = slides[current];
  const [lead, tail] = slide.headline.split(accents[current]);
  const timer = useRef<HTMLSpanElement>(null);
  const elapsed = useRef(0);
  function go(index: number) {
    elapsed.current = 0;
    if (timer.current) timer.current.style.transform = 'scaleX(0)';
    setPaused(true);
    setCurrent((index + slides.length) % slides.length);
  }
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    function sync() {
      setPaused(motion.matches);
    }
    sync();
    motion.addEventListener('change', sync);
    return () => motion.removeEventListener('change', sync);
  }, []);
  useEffect(() => {
    if (paused || hovered) return;
    const id = setInterval(() => {
      if (
        document.hidden ||
        document.querySelector('dialog[open]') ||
        !hero.current ||
        hero.current.getBoundingClientRect().bottom <= 0 ||
        hero.current.querySelector('#story:focus-within')
      )
        return;
      elapsed.current += 100;
      if (elapsed.current >= 9500) {
        elapsed.current = 0;
        setCurrent((i) => (i + 1) % slides.length);
      }
      if (timer.current) timer.current.style.transform = 'scaleX(' + elapsed.current / 9500 + ')';
    }, 100);
    return () => clearInterval(id);
  }, [paused, hovered]);
  return (
    <section
      ref={hero}
      id="home"
      aria-label="Featured experiences"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(current + 1);
        if (e.key === 'ArrowLeft') go(current - 1);
      }}
      onTouchStart={(e) => {
        touch.current = [e.touches[0].clientX, e.touches[0].clientY];
      }}
      onTouchEnd={(e) => {
        const dx = e.changedTouches[0].clientX - touch.current[0];
        if (Math.abs(dx) > Math.max(50, Math.abs(e.changedTouches[0].clientY - touch.current[1])))
          go(current + (dx > 0 ? -1 : 1));
      }}
    >
      <div id="views">
        {slides.map((s, i) => (
          <div key={s.id} className={'scene ' + (i === current ? 'active' : '')}>
            <Image
              alt=""
              fill
              src={s.image}
              sizes="100vw"
              loading="eager"
              fetchPriority={i === current ? 'high' : 'low'}
            />
          </div>
        ))}
      </div>
      <div className="veil" />
      <div id="story" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
        <div className="intro" key={slide.id}>
          <div className="tag">{slide.tag}</div>
          <h1>
            {lead}
            {tail !== undefined && (
              <>
                <i>{accents[current]}</i>
                {tail}
              </>
            )}
          </h1>
          <p>{slide.subtext}</p>
          <div className="buttons">
            {slide.buttons.map((b) => (
              <a
                className={b.primary ? 'pill' : 'line'}
                href={b.href === '/plan-your-trip' ? '#start-planning' : '#packages'}
                key={b.label}
              >
                {b.label}
                {b.primary ? <ArrowRight className="ico" /> : <ArrowUpRight className="ico" />}
              </a>
            ))}
          </div>
        </div>
      </div>
      <div id="controls">
        <div className="switch">
          <button className="round" aria-label="Previous slide" onClick={() => go(current - 1)}>
            <ArrowLeft className="ico" />
          </button>
          <button className="round" aria-label="Next slide" onClick={() => go(current + 1)}>
            <ArrowRight className="ico" />
          </button>
          <b>{number(current + 1)}</b>
          <span className="rail">
            <span id="timer" ref={timer} style={{ transform: 'scaleX(0)' }} />
          </span>
          {number(slides.length)}
          <button
            id="play"
            aria-label={paused ? 'Play slides' : 'Pause slides'}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <Play className="ico" /> : <Pause className="ico" />}
          </button>
        </div>
        <a className="scroll" href="#styles" aria-label="Scroll to Travel by Style">
          <ArrowDown className="ico" />
        </a>
        <div className="film">
          {slides.map((s, i) => (
            <button
              key={s.id}
              aria-pressed={i === current}
              aria-label={'Go to slide ' + (i + 1) + ': ' + s.tag}
              onClick={() => go(i)}
            >
              <Photo src={s.image} sizes="92px" />
            </button>
          ))}
        </div>
      </div>
      {current === 0 && (
        <button
          className="waypoint"
          aria-label="Explore Sigiriya"
          onClick={() => show({ kind: 'region', index: 0, city: 0 })}
        >
          <span />
          <b>Sigiriya, Sri Lanka</b>
        </button>
      )}
    </section>
  );
}
export function TravelStyles({ show }: { show: Show }) {
  const [active, setActive] = useState(0);
  return (
    <section id="styles" className="block">
      <Title data={travelStyleContent} accent="Avelora" />
      <div className="strip reveal">
        {travelStyleContent.tiles.map((t, i) => (
          <article
            key={t.heading}
            className={'tile ' + (active === i ? 'open' : '')}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse' && innerWidth > 990) setActive(i);
            }}
          >
            <Photo src={t.image} />
            <button
              className="toggle"
              aria-label={t.heading}
              onClick={() => setActive(i)}
              aria-expanded={active === i}
            >
              <span>{number(i + 1)}</span>
              <Plus className="ico" />
            </button>
            <div>
              <h3>{t.heading}</h3>
              <div className="extra" aria-hidden={active !== i} inert={active !== i}>
                <p>{t.description}</p>
                <button className="line" onClick={() => show({ kind: 'style', index: i })}>
                  {t.button}
                  <ArrowUpRight className="ico" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
