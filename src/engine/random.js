// Viktad lottning. rng kan bytas ut i tester.
export function pickWeighted(items, weightOf, rng = Math.random) {
  let roll = rng() * items.reduce((sum, item) => sum + weightOf(item), 0);
  for (const item of items) {
    roll -= weightOf(item);
    if (roll < 0) return item;
  }
  return items[items.length - 1];
}
