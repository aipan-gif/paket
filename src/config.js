// Alla justerbara siffror. Inget annat ställe får ha egna.
export const config = {
  startCoins: 300,
  // Testknappen. Sätt enabled till false innan andra får spelet.
  testMode: { enabled: true, coins: 1000 },
  // Plastfodral för de finaste korten. Bara utseende.
  toploader: { price: 250, bundleSize: 10, bundlePrice: 2000, rarities: ["sallsynt", "legendarisk"] },
  binder: { pocketsPerPage: 9 },
  dailyGift: 200,
  chest: { coinsPerStep: 10, stepMinutes: 5, max: 200 },
  // Ett paket per samling. factor höjer säljvärdet på samlingens kort.
  packs: {
    garden: { price: 50, cards: 3, factor: 1 },
    skogen: { price: 100, cards: 3, factor: 1 },
    vattnet: { price: 150, cards: 3, factor: 3 },
    falten: { price: 250, cards: 3, factor: 1 },
    sagoriket: { price: 400, cards: 3, factor: 5 },
    // secret: osynligt tills alla andra samlingar är fulla.
    gudarna: { price: 1000, cards: 3, factor: 3, secret: true }
  },
  // Vikter för sällsynthet, per kort som dras.
  weights: { vanlig: 70, ovanlig: 22, sallsynt: 6, legendarisk: 2 },
  // Säljvärde före samlingens factor.
  sellValue: { vanlig: 10, ovanlig: 25, sallsynt: 60, legendarisk: 150 },
  // Chansen att ett draget kort har tryckfel.
  misprintChance: 0.02,
  // Så många dubbletter kostar ett saknat kort.
  tradeCost: { vanlig: 5, ovanlig: 8, sallsynt: 12, legendarisk: 20 }
};
