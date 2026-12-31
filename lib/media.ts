export type Photo = { path: string; url: string; created: string; size: number; usage: string[] };
export const photoPath = /^(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:webp|jpe?g|png|avif)$/i;

export function references(path: string, sources: Record<string, string>) {
  const marker = 'journey-images/' + path;
  return Object.keys(sources).filter((key) => sources[key].includes(marker));
}
