'use client';
import { SocialLinks, CopyrightYear, useSettings } from '../Social';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, Heart, Mail, Menu, MessageCircle, X } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { footerContent as footer, navbarContent } from '@/lib/content';
import { AVELORA_LOGO_PATH } from '@/lib/brand';
import NavbarAveloraLogo from '../NavbarAveloraLogo';
import { footerLinks } from '../Footer';
import { Photo } from './ui';

const pages = [...navbarContent.links];
pages.splice(3, 0, { href: '/travel-guides', label: 'Travel Guides' });
function Nav() {
  const path = usePathname();
  return (
    <>
      {pages.map((p) => (
        <Link
          prefetch={false}
          key={p.href}
          className={path === p.href ? 'here' : ''}
          href={p.href}
        >
          {p.label}
        </Link>
      ))}
      <Link className="news-link" href="/#newsletter" prefetch={false}>
        <Mail size={15} aria-hidden /> Subscribe
      </Link>
    </>
  );
}
export function Header({
  saved,
  openSaved,
  openMenu,
}: {
  saved?: boolean;
  openSaved?: () => void;
  openMenu: () => void;
}) {
  const inside = usePathname() !== '/';
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = header.current!;
    const bar = node.querySelector<HTMLElement>('#pageProgress')!;
    const views = document.getElementById('views'),
      reel = document.querySelector<HTMLElement>('.reel img');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    function draw() {
      node.classList.toggle('compact', inside || scrollY > 55);
      bar.style.transform =
        'scaleX(' +
        scrollY /
          Math.max(1, document.documentElement.scrollHeight - innerHeight) +
        ')';
      if (!reduced.matches && views && reel) {
        views.style.transform =
          'translateY(' + Math.min(scrollY * 0.19, 200) + 'px)';
        const r = reel.getBoundingClientRect();
        reel.style.transform =
          'translateY(' +
          Math.max(
            -80,
            Math.min((innerHeight / 2 - r.top - r.height / 2) * 0.18, 80),
          ) +
          'px)';
      }
      frame = 0;
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    draw();
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      cancelAnimationFrame(frame);
    };
  }, [inside]);
  return (
    <header ref={header} id="header" className={inside ? 'compact' : ''}>
      <Link className="logo" href="/">
        <NavbarAveloraLogo whiteTravelText />
      </Link>
      <nav>
        <Nav />
      </nav>
      <div className="actions">
        {openSaved && (
          <button
            id="saved"
            className={saved ? 'has' : ''}
            aria-label="Saved journeys"
            onClick={openSaved}
          >
            <Heart className="ico" />
          </button>
        )}
        <Link
          className="pill outline"
          href={navbarContent.ctaHref}
        >
          {navbarContent.ctaLabel}
          <ArrowUpRight className="ico" />
        </Link>
        <button className="hamb" aria-label="Toggle menu" onClick={openMenu}>
          <Menu className="ico" />
        </button>
      </div>
      <div id="pageProgress" />
    </header>
  );
}
export function MenuLinks() {
  return (
    <>
      <div className="menu">
        <Nav />
      </div>
      <Link href={navbarContent.ctaHref} className="pill">
        {navbarContent.mobileCtaLabel}
      </Link>{' '}
      <Link className="line" href="/contact">
        {navbarContent.mobileTalkToExpert}
      </Link>
    </>
  );
}
export function Drawer({
  close,
  title,
  tag,
  image,
  children,
}: {
  close: () => void;
  title: string;
  tag?: string;
  image?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
    return () => dialog.close();
  }, []);
  return (
    <dialog
      id="panel"
      ref={ref}
      aria-labelledby="dialogTitle"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget || (e.target as Element).closest('a'))
          close();
      }}
    >
      <button className="round close" aria-label="Close" onClick={close}>
        <X className="ico" />
      </button>
      <div id="drawer">
        {image && <Photo src={image} />}
        <div className="pad">
          {tag && <div className="tag">{tag}</div>}
          <h2 id="dialogTitle" tabIndex={-1}>
            {title}
          </h2>
          {children}
        </div>
      </div>
    </dialog>
  );
}
export function Foot() {
  const whatsapp = useSettings().social['WhatsApp Business'];
  return (
    <>
      <footer id="contact">
        <div className="columns">
          <div>
            <Link href="/">
              <Image
                width={148}
                height={110}
                alt="Avelora Travel"
                src={AVELORA_LOGO_PATH}
                unoptimized
              />
            </Link>
            <p>{footer.description}</p>
            <p>
              {footer.contact.location}
              <br />
              <a href={'mailto:' + footer.contact.email}>
                {footer.contact.email}
              </a>
              <br />
              <a href={'tel:' + footer.contact.phone.replaceAll(' ', '')}>
                {footer.contact.phone}
              </a>
            </p>
            <SocialLinks />
          </div>
          {Object.entries(footerLinks).map(([k, links]) => (
            <div key={k}>
              <h4>{k}</h4>
              {links.map((l) => (
                <Link key={l.label} href={l.href} prefetch={false}>
                  {l.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <div className="fine">
          <span>
            © <CopyrightYear /> {footer.copyright}
          </span>
          {footer.tagline}
          <a className="round" aria-label="Back to top" href="#">
            <ArrowUpRight className="ico" />
          </a>
        </div>
      </footer>
      {whatsapp && (
        <a
          id="whatsapp"
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
        >
          <MessageCircle className="ico" />
          <span>Chat on WhatsApp</span>
        </a>
      )}
    </>
  );
}
export function InteriorHeader() {
  const [menu, setMenu] = useState(false);
  return (
    <div className="avelora">
      <Header openMenu={() => setMenu(true)} />
      {menu && (
        <Drawer
          title={navbarContent.mobileNavLabel}
          close={() => setMenu(false)}
        >
          <MenuLinks />
        </Drawer>
      )}
    </div>
  );
}
