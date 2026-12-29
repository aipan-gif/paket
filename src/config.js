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
  packs: {
    sagor: { price: 100, cards: 3, set: "sagoriket" }
  },
  // Vikter för sällsynthet, per kort som dras.
  weights: { vanlig: 70, ovanlig: 22, sallsynt: 6, legendarisk: 2 },
  sellValue: { vanlig: 10, ovanlig: 25, sallsynt: 60, legendarisk: 150 },
  // Så många dubbletter kostar ett saknat kort.
  tradeCost: { vanlig: 5, ovanlig: 8, sallsynt: 12, legendarisk: 20 }
};
