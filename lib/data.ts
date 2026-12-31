import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { cache } from 'react';
import { Package, Journey } from './types';

// This client is for public catalogue GETs only. Cache the successful HTTP
// response, never the empty fallback from a failed Supabase request.
function getPublicSupabase(): SupabaseClient {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
    if (!url || !key) throw new Error('Missing public catalogue configuration');
    return createClient(url, key, {
        auth: { persistSession: false, autoRefreshToken: false },
        global: {
            fetch: (input, init) => fetch(input, {
                ...init,
                next: { revalidate: 300, tags: ['packages', 'published-catalogue-v2'] },
            }),
        },
    });
}

const PACKAGE_COLUMNS = 'id,slug,category,title,location,days,price_from_aud,image_url,tag,subtitle,travel_style,description,accommodation,highlights,why_special,perfect_for,route,route_coords,included,not_included,itinerary,gallery_images,is_active,created_at';

type DbPackage = {
    id: string;
    slug: string;
    category: Package['category'];
    title: string;
    location: string;
    days: number;
    price_from_aud: number | null;
    image_url: string;
    tag: string;
    subtitle: string | null;
    travel_style: string | null;
    description: string;
    accommodation: string | null;
    highlights: string[];
    why_special: string[];
    perfect_for: string[];
    route: string[];
    route_coords: Package['routeCoords'];
    included: string[];
    not_included: string[];
    itinerary: Package['itinerary'];
    gallery_images: string[];
};

export function mapDbToPackage(dbPkg: DbPackage): Package {
    return {
        id: dbPkg.id,
        slug: dbPkg.slug,
        category: dbPkg.category,
        title: dbPkg.title,
        location: dbPkg.location,
        days: dbPkg.days,
        priceFromAud: dbPkg.price_from_aud,
        image_url: dbPkg.image_url,
        tag: dbPkg.tag,
        subtitle: dbPkg.subtitle ?? undefined,
        travelStyle: dbPkg.travel_style ?? undefined,
        description: dbPkg.description,
        accommodation: dbPkg.accommodation ?? undefined,
        highlights: dbPkg.highlights,
        whySpecial: dbPkg.why_special,
        perfectFor: dbPkg.perfect_for,
        route: dbPkg.route,
        routeCoords: dbPkg.route_coords,
        included: dbPkg.included,
        notIncluded: dbPkg.not_included,
        itinerary: dbPkg.itinerary,
        galleryImages: dbPkg.gallery_images,
    };
}

// Client-side cards don't need full itineraries, gallery arrays or map coordinates.
export function toPackageCard(pkg: Package) {
    const { id, slug, category, title, days, priceFromAud, image_url, description, tag, travelStyle, route } = pkg;
    return { id, slug, category, title, days, priceFromAud, image_url, description, tag, travelStyle, route };
}

export type PackageCard = ReturnType<typeof toPackageCard>;

// All catalogue routes use the same published records. A temporary network
// failure must not produce a false "package not found" for a valid journey.
export const getAllPackages = cache(async (): Promise<Package[]> => {
    const supabase = getPublicSupabase();
    for (let attempt = 0; attempt < 2; attempt++) {
        const { data, error } = await supabase
            .from('packages')
            .select(PACKAGE_COLUMNS)
            .eq('is_active', true)
            .order('created_at', { ascending: true })
            .abortSignal(AbortSignal.timeout(6000));
        if (!error && data) return data.map(mapDbToPackage);
        console.error('[catalogue] Read failed', error?.code || 'network', attempt + 1);
    }
    throw new Error('Unable to load published journeys');
});

export async function getPackagesByCategory(category: string): Promise<Package[]> {
    return (await getAllPackages()).filter((pkg) => pkg.category === category);
}

export async function getPackageById(id: string): Promise<Package | undefined> {
    return (await getAllPackages()).find((pkg) => pkg.id === id);
}

export const journeys: Journey[] = [
    {
        id: 'culture',
        title: 'Culture',
        subtitle: 'Ancient Wonders Await',
        description: 'Walk through centuries of history among sacred temples, towering rock fortresses, and vibrant festivals. From the ruins of Polonnaruwa to the sacred tooth relic of Kandy.',
        image: '/images/safari-wildlife.jpg',
        color: 'from-amber-600/80 to-orange-900/80',
    },
    {
        id: 'relaxation',
        title: 'Relaxation',
        subtitle: 'Serenity Redefined',
        description: 'Surrender to crystal lagoons, overwater villas, and world-class spas. Let the rhythm of the Indian Ocean wash away the world as you find your perfect state of bliss.',
        image: '/images/wellness-hero.jpg',
        color: 'from-cyan-600/80 to-blue-900/80',
    },
    {
        id: 'adventure',
        title: 'Adventure',
        subtitle: 'Thrills Beyond Borders',
        description: 'Dive with manta rays, trek misty peaks, and ride the world\'s most scenic train. Every day brings a new frontier of excitement across two extraordinary destinations.',
        image: '/images/tea-plantation.jpg',
        color: 'from-emerald-600/80 to-teal-900/80',
    },
];
