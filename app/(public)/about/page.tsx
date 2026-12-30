'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { Heart, Leaf } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { aboutPageContent } from '@/lib/content';
import FAQ from '@/components/FAQ';

const sections = aboutPageContent.sections;

export default function AboutPage() {
    return (
        <main className="about-page min-h-screen bg-[#faf7f2] pt-28 pb-20">
            <div className="max-w-5xl mx-auto px-6 md:px-12">
                {/* Hero */}
                <div className="text-center mb-16 md:mb-24">
                    <span className="text-gold text-xs md:text-sm font-medium uppercase tracking-[0.25em] mb-3 block">
                        {aboutPageContent.tag}
                    </span>
                    <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-stone-900 mb-6">
                        {aboutPageContent.heading}
                    </h1>
                    <p className="text-stone-500 text-sm md:text-base lg:text-lg leading-relaxed max-w-3xl mx-auto">
                        {aboutPageContent.heroDescription}
                    </p>
                </div>

                {/* Hero Image */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="relative aspect-[21/9] rounded-2xl overflow-hidden mb-16 md:mb-24 shadow-sm"
                >
                    <Image
                        src="/Photos/Other sections/About Page.jpeg"
                        alt="About Avelora Travel"
                        fill
                        className="object-cover"
                        sizes="100vw"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-900/40 to-transparent" />
                </motion.div>

                {/* Key intro */}
                <div className="mb-16 md:mb-24 max-w-3xl mx-auto text-center">
                    <p className="text-stone-500 text-sm md:text-base leading-relaxed">
                        {aboutPageContent.introText}
                    </p>
                </div>

                {/* Sections */}
                <div className="space-y-14 md:space-y-20 mb-16 md:mb-24">
                    {sections.map((s, i) => (
                        <motion.div
                            key={s.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: i * 0.05 }}
                            className="border-l-2 border-gold/30 pl-6"
                        >
                            <h2 className="font-heading text-xl md:text-2xl font-bold text-stone-900 mb-4">
                                {s.title}
                            </h2>
                            <p className="text-stone-500 text-sm md:text-base leading-relaxed">
                                {s.content}
                            </p>
                        </motion.div>
                    ))}
                </div>

                {/* Founder's message */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="bg-white border border-gold/15 rounded-2xl p-8 md:p-12 mb-16 md:mb-24 shadow-sm"
                >
                    <Heart className="w-6 h-6 text-gold/50 mb-4" />
                    <p className="text-stone-500 text-sm md:text-base leading-relaxed italic mb-6">
                        &ldquo;{aboutPageContent.founderQuote}&rdquo;
                    </p>
                    <p className="text-gold text-sm font-semibold">
                        {aboutPageContent.founderAttribution}
                    </p>
                </motion.div>

                {/* Sustainability */}
                <motion.div
                    id="responsible-travel"
                    className="scroll-mt-28"
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                >
                    <div className="flex items-center gap-3 mb-4">
                        <Leaf className="w-5 h-5 text-emerald-500" />
                        <h2 className="font-heading text-xl md:text-2xl font-bold text-stone-900">
                            {aboutPageContent.sustainability.heading}
                        </h2>
                    </div>
                    <p className="text-stone-500 text-sm md:text-base leading-relaxed mb-8">
                        {aboutPageContent.sustainability.body}
                    </p>

                    <Button variant="gold" size="sm" asChild className="rounded-full px-6 shadow-lg">
                        <Link href="/contact">{aboutPageContent.ctaText}</Link>
                    </Button>
                </motion.div>
                
                {/* FAQ */}
                <div className="mt-20 -mx-6 md:-mx-12">
                    <FAQ />
                </div>
            </div>
        </main>
    );
}
