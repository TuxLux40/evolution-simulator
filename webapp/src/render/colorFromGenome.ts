/** Deterministic HSL color for a genome's color-hash, so related genomes render in visually similar hues. */
export function colorFromHash(hash: number): string {
  const hue = hash % 360;
  const sat = 65 + (hash % 20);
  const light = 45 + ((hash >> 8) % 20);
  return `hsl(${hue}, ${sat}%, ${light}%)`;
}

/**
 * Share of distinct color fingerprints among the creatures currently drawn.
 * 1 means every creature has its own color; a low number means the crowd looks alike.
 * Identical genomes share a hash, so this is an observation of the existing render colors,
 * not a new measure inside the simulation.
 */
export function colorDiversity(individuals: readonly { colorHash: number }[]): { diversity: number; sampleSize: number } {
  const sampleSize = individuals.length;
  if (sampleSize === 0) return { diversity: 1, sampleSize: 0 };
  const seen = new Set<number>();
  for (let i = 0; i < sampleSize; i++) seen.add(individuals[i].colorHash);
  return { diversity: seen.size / sampleSize, sampleSize };
}
