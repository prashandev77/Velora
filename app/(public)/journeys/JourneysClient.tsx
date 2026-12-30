'use client';

import {useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar } from 'lucide-react';
import { journeysPageContent } from '@/lib/content';
import type { PackageCard } from '@/lib/data';

export default function JourneysClient({ packages }: { packages: PackageCard[] }) {
    const [filter, setFilter] = useState('All');
    const categories = ['All', ...new Set(packages.map(pkg => pkg.category))];
    const visible = packages.filter(pkg => filter === 'All' || pkg.category === filter);
    return (
        <main className="collection-page min-h-screen bg-white pt-28 pb-20">
            <div className="max-w-6xl mx-auto px-6 md:px-12">
                {/* Header */}
                <div className="text-center mb-14 md:mb-18">
                    <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-gold/80 text-xs md:text-sm font-medium uppercase tracking-[0.3em] mb-3 block"
                    >
                        {journeysPageContent.tag}
                    </motion.span>
                    <motion.h1
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="font-heading text-3xl md:text-4xl lg:text-5xl font-normal text-stone-900 mb-3 tracking-tight"
                    >
                        {journeysPageContent.heading}
                    </motion.h1>
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: 48 }}
                        transition={{ delay: 0.3, duration: 0.6 }}
                        className="h-[2px] bg-gold mx-auto mb-5"
                    />
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.2 }}
                        className="text-stone-500 text-sm md:text-base max-w-xl mx-auto leading-relaxed"
                    >
                        {journeysPageContent.subtitle}
                    </motion.p>
                </div>

                <div className="collection-filters" aria-label="Journey categories">
                    {categories.map(category => (
                        <button type="button" key={category} aria-pressed={filter === category} onClick={() => setFilter(category)}>
                            {category === 'All' ? 'All journeys' : category}
                        </button>
                    ))}
                </div>
                {!visible.length && <p role="status">No journeys available at the moment.</p>}
                {/* Journey Cards */}
                <div className="space-y-6 md:space-y-8">
                    {visible.map((pkg, i) => (
                        <motion.div
                            key={pkg.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, margin: '-40px' }}
                            transition={{ duration: 0.5, delay: i * 0.06 }}
                        >
                            <Link
                                href={`/journeys/${pkg.category}/${pkg.slug}`}
                                className="group flex flex-col md:flex-row bg-[#F7F5F2] rounded-2xl overflow-hidden border border-stone-100 hover:border-gold/20 transition-all duration-500"
                            >
                                {/* Image */}
                                <div className="relative w-full md:w-2/5 lg:w-1/3 aspect-[4/3] md:aspect-auto md:min-h-[310px]">
                                    <Image
                                        src={pkg.image_url}
                                        alt={pkg.title}
                                        fill
                                        className="object-cover group-hover:scale-[1.03] transition-transform duration-700"
                                        sizes="(max-width: 768px) 100vw, 40vw"
                                    />
                                    <div className="absolute top-4 left-4">
                                        <span className="bg-white/90 backdrop-blur-md text-stone-600 text-[10px] font-medium px-3 py-1.5 rounded-full capitalize">
                                            {pkg.category} Collection
                                        </span>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="flex-1 p-6 md:p-8 lg:p-10 flex flex-col justify-center">
                                    <div className="flex items-center gap-4 text-stone-400 text-xs mb-3">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-3 h-3 text-gold/70" />
                                            {pkg.days} Days
                                        </span>
                                        {pkg.travelStyle && (
                                            <>
                                                <span className="text-gold/60">•</span>
                                                <span>{pkg.travelStyle}</span>
                                            </>
                                        )}
                                        {pkg.priceFromAud != null && (
                                            <>
                                                <span className="text-gold/60">•</span>
                                                <span>Indicative journey from AUD {pkg.priceFromAud.toLocaleString()}</span>
                                            </>
                                        )}
                                    </div>

                                    <h2 className="font-heading text-xl md:text-2xl lg:text-[1.65rem] font-medium text-stone-900 mb-3 group-hover:text-gold transition-colors duration-300 tracking-tight">
                                        {pkg.title}
                                    </h2>

                                    <p className="text-stone-500 text-sm leading-relaxed mb-5 max-w-lg line-clamp-3">
                                        {pkg.description}
                                    </p>

                                    <div className="inline-flex items-center gap-2 text-gold text-xs font-medium group-hover:gap-3 transition-all duration-300">
                                        {journeysPageContent.viewItinerary}
                                        <ArrowRight className="w-3.5 h-3.5" />
                                    </div>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>

                <div className="mt-16 text-center">
                    <p className="text-stone-500 text-sm italic">
                        {journeysPageContent.footerNote}
                    </p>
                </div>
            </div>
        </main>
    );
}
