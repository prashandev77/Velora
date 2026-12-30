import { getPackageById } from '@/lib/data';
import { notFound } from 'next/navigation';
import BookClient from './BookClient';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const pkg = await getPackageById(id);
    if (!pkg) return { title: 'Package Not Found | Avelora Travel' };
    return {
        title: `Book ${pkg.title} | Avelora Travel`,
        description: `Book your ${pkg.title} experience with Avelora Travel.`,
    };
}

export default async function BookingPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const pkg = await getPackageById(id);
    
    if (!pkg) notFound();

    return <BookClient packId={id} pkg={pkg} />;
}
