import { cache } from 'react';
import { getAllPackages, toPackageCard, getPackageRouteParams } from '@/lib/data';
import { notFound } from 'next/navigation';
import PackageDetail from './PackageDetail';

// Use the same active catalogue for links, metadata and detail pages.
const getJourney = cache(async (category: string, slug: string) => {
    const allPkgs = await getAllPackages();
    const pkg = allPkgs.find((p) => p.category === category && p.slug === slug);
    return { pkg, allPkgs };
});

interface PageProps {
    params: Promise<{ category: string; slug: string }>;
}

export async function generateStaticParams() {
    const routeParams = await getPackageRouteParams();
    return routeParams.map((p) => ({
        category: p.category,
        slug: p.slug,
    }));
}

export async function generateMetadata({ params }: PageProps) {
    const { category, slug } = await params;
    const { pkg } = await getJourney(category, slug);
    if (!pkg) return { title: 'Package Not Found | Avelora Travel' };
    return {
        title: `${pkg.title} | Avelora Travel`,
        description: pkg.description,
    };
}

export default async function PackagePage({ params }: PageProps) {
    const { category, slug } = await params;
    const { pkg, allPkgs } = await getJourney(category, slug);
    if (!pkg) notFound();

    const relatedPackages = allPkgs
        .filter((p) => p.category === pkg.category && p.id !== pkg.id)
        .concat(allPkgs.filter((p) => p.category !== pkg.category && p.id !== pkg.id))
        .slice(0, 2)
        .map(toPackageCard);

    return <PackageDetail pkg={pkg} relatedPackages={relatedPackages} />;
}
