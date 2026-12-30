'use server';
import { getAllPackages } from '@/lib/data';

export async function loadItinerary(id: string) {
  const pkg = (await getAllPackages()).find((p) => p.id === id);
  if (!pkg) return null;
  const { itinerary, highlights, included, notIncluded } = pkg;
  return { itinerary, highlights, included, notIncluded };
}
