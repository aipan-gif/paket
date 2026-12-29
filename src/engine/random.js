// Slumpen ger heltal. rng() ska ge ett 32-bitars heltal utan tecken och kan bytas ut i tester.
export const cryptoRng = () => crypto.getRandomValues(new Uint32Array(1))[0];
export const below = (n, rng) => rng() % n;
export const between = (min, max, rng) => min + below(max - min + 1, rng);
export const pick = (list, rng) => list[below(list.length, rng)];

export function weighted(entries, rng) {
  let roll = below(
    entries.reduce((sum, [, weight]) => sum + weight, 0),
    rng
  );
  for (const [value, weight] of entries) {
    if (roll < weight) return value;
    roll -= weight;
  }
}
