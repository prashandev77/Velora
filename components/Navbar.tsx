'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ChevronRight, MapPin, Plane, Info, Phone, Home, CreditCard, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import NavbarAveloraLogo from '@/components/NavbarAveloraLogo';
import { navbarContent } from '@/lib/content';

const navLinks = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/journeys', label: 'Journeys', icon: Plane },
    { href: '/destinations', label: 'Destinations', icon: MapPin },
    { href: '/travel-guides', label: 'Travel Guides', icon: BookOpen },
    { href: '/about', label: 'About', icon: Info },
    { href: '/plan-your-trip', label: 'Plan', icon: CreditCard },
    { href: '/contact', label: 'Contact', icon: Phone },
];

export default function Navbar() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const pathname = usePathname();

    // Pages that have a light background behind the navbar (no dark hero image)
    // On these, nav links must always be dark — not white
    const isLightPage = [
        '/plan-your-trip',
        '/contact',
        '/about',
        '/journeys',
        '/destinations',
        '/booking',
        '/travel-guides',
    ].some((p) => pathname === p) || pathname.startsWith('/journeys/') || pathname.startsWith('/destinations/') || pathname.startsWith('/travel-guides/');

    // On a light page, navbar is always in "scrolled" style (dark text)
    const forceDark = isLightPage && !isScrolled;

    // Fixed transparent bar over dark hero: white nav links + white “Travel” in logo
    const navOverDarkHero = !isScrolled && !forceDark;
    const isHomeHeroState = pathname === '/' && navOverDarkHero;

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Close menu on route change (when a link is tapped)
    const closeMenu = () => setIsMobileOpen(false);

    return (
        <>
            <motion.header
                id="site-navbar"
                initial={{ y: -100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                className={`fixed z-[100] transition-all duration-500
                    /* Mobile: Fixed to very top, full width, no rounding */
                    top-0 left-0 w-full rounded-none
                    /* Desktop: Floating pill shape */
                    md:top-3 md:left-1/2 md:-translate-x-1/2 md:w-[95%] md:max-w-6xl md:rounded-2xl
                    ${isScrolled || forceDark
                        ? 'bg-white/95 backdrop-blur-xl shadow-lg shadow-stone-200/60 border-b md:border border-stone-100'
                        : 'bg-gradient-to-b from-stone-900/80 via-stone-900/40 to-transparent backdrop-blur-md border-b md:border border-white/15'
                    }`}
            >
                <nav className="navbar-site-inner flex items-center justify-between py-3">
                    {/* Logo */}
                    <Link href="/" onClick={closeMenu} className="flex items-center shrink-0">
                        <NavbarAveloraLogo
                            whiteTravelText={navOverDarkHero}
                            className={isHomeHeroState ? 'h-[52px] md:h-[62px] w-[185px] md:w-[240px]' : undefined}
                        />
                    </Link>

                    {/* Desktop Nav */}
                    <div className="hidden md:flex items-center gap-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`px-4 py-2 text-sm font-medium transition-colors duration-300 ${
                                    isScrolled || forceDark
                                        ? 'text-stone-600 hover:text-stone-900'
                                        : 'text-white/85 hover:text-white'
                                }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </div>

                    {/* Desktop CTA — modern pill: gradient, depth, chevron nudge */}
                    <div className="hidden md:flex items-center shrink-0 pl-2 pr-4 md:pr-5">
                        <Link href={navbarContent.ctaHref} className="group/nav-cta inline-flex">
                            <Button
                                variant="gold"
                                size="sm"
                                className={cn(
                                    'relative h-9 min-h-9 overflow-hidden rounded-full border border-white/30',
                                    'bg-gradient-to-br from-gold-light via-gold to-gold-dark text-deep',
                                    'pl-[1.125rem] pr-3.5 text-[13px] font-semibold tracking-wide shadow-[0_4px_20px_-2px_rgba(200,155,70,0.45)]',
                                    'ring-1 ring-inset ring-white/25',
                                    'transition-all duration-300 ease-out',
                                    'hover:shadow-[0_8px_28px_-4px_rgba(200,145,60,0.55)] hover:brightness-[1.02]',
                                    'hover:border-white/40 active:scale-[0.97]',
                                    '[&_svg]:size-[15px] [&_svg]:opacity-90 [&_svg]:transition-transform [&_svg]:duration-300',
                                    'group-hover/nav-cta:[&_svg]:translate-x-0.5',
                                )}
                            >
                                <span className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-b from-white/35 via-transparent to-transparent opacity-60" aria-hidden />
                                <span className="relative">{navbarContent.ctaLabel}</span>
                                <ChevronRight className="relative ml-0.5" aria-hidden />
                            </Button>
                        </Link>
                    </div>

                    {/* Mobile Menu Toggle */}
                    <button
                        onClick={() => setIsMobileOpen(!isMobileOpen)}
                        className={`md:hidden flex items-center justify-center w-9 h-9 rounded-xl border transition-colors ${
                            isMobileOpen || isScrolled || forceDark
                                ? 'bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200'
                                : 'bg-white/20 text-white border-white/20 hover:bg-white/30'
                        }`}
                        aria-label="Toggle menu"
                    >
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.span
                                key={isMobileOpen ? 'close' : 'open'}
                                initial={{ rotate: -90, opacity: 0 }}
                                animate={{ rotate: 0, opacity: 1 }}
                                exit={{ rotate: 90, opacity: 0 }}
                                transition={{ duration: 0.2 }}
                            >
                                {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                            </motion.span>
                        </AnimatePresence>
                    </button>
                </nav>
            </motion.header>

            {/* Mobile Full-Screen Menu */}
            <AnimatePresence>
                {isMobileOpen && (
                    <motion.div
                        initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
                        animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
                        exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
                        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                        className="fixed inset-0 z-[90] bg-[#faf7f2] flex flex-col"
                    >
                        {/* Top bar spacer */}
                        <div className="h-20" />

                        {/* Brand tagline */}
                        <div className="px-6 pt-4 pb-6 border-b border-stone-100">
                            <p className="text-stone-400 text-xs tracking-widest uppercase">{navbarContent.mobileNavLabel}</p>
                        </div>

                        {/* Nav links */}
                        <div className="flex-1 overflow-y-auto px-6 py-4">
                            <div className="flex flex-col gap-1">
                                {navLinks.map((link, i) => (
                                    <motion.div
                                        key={link.href}
                                        initial={{ opacity: 0, x: -24 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 0.08 + i * 0.07, duration: 0.35 }}
                                    >
                                        <Link
                                            href={link.href}
                                            onClick={closeMenu}
                                            className="flex items-center gap-4 py-4 px-3 rounded-2xl hover:bg-stone-100 active:bg-stone-200 transition-colors group"
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-gold/10 border border-gold/20 flex items-center justify-center flex-shrink-0 group-hover:bg-gold/20 transition-colors">
                                                <link.icon className="w-5 h-5 text-gold" />
                                            </div>
                                            <span className="font-heading text-xl font-semibold text-stone-800 group-hover:text-gold transition-colors">
                                                {link.label}
                                            </span>
                                            <ChevronRight className="w-4 h-4 text-stone-300 ml-auto group-hover:text-gold/50 transition-colors" />
                                        </Link>
                                    </motion.div>
                                ))}
                            </div>
                        </div>

                        {/* Bottom CTA */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.35, duration: 0.4 }}
                            className="px-6 pb-10 pt-4 border-t border-stone-100"
                        >
                            <p className="text-stone-400 text-xs tracking-widest uppercase mb-4">{navbarContent.mobileCtaLabel}</p>
                            <Link href={navbarContent.ctaHref} onClick={closeMenu} className="group/nav-cta-mobile block">
                                <Button
                                    variant="gold"
                                    size="lg"
                                    className={cn(
                                        'relative w-full h-auto min-h-14 overflow-hidden py-5 rounded-2xl text-base font-bold',
                                        'border border-white/25 bg-gradient-to-br from-gold-light via-gold to-gold-dark text-deep',
                                        'shadow-[0_8px_32px_-6px_rgba(200,150,65,0.45)] ring-1 ring-inset ring-white/20',
                                        'transition-all duration-300 hover:shadow-[0_12px_40px_-8px_rgba(200,140,55,0.55)] hover:brightness-[1.02] active:scale-[0.99]',
                                        '[&_svg]:transition-transform [&_svg]:duration-300 group-hover/nav-cta-mobile:[&_svg]:translate-x-1',
                                    )}
                                >
                                    <span className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-transparent opacity-50" aria-hidden />
                                    <span className="relative">{navbarContent.ctaLabel}</span>
                                    <ChevronRight className="relative w-5 h-5 ml-2" aria-hidden />
                                </Button>
                            </Link>
                            <Link href="/contact" onClick={closeMenu}>
                                <Button
                                    variant="ghost"
                                    className="w-full mt-2 text-stone-500 hover:text-stone-800 hover:bg-stone-100/90 text-sm py-4 rounded-2xl border border-transparent"
                                >
                                    {navbarContent.mobileTalkToExpert}
                                </Button>
                            </Link>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
