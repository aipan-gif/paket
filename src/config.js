// Alla justerbara siffror. Pengar anges alltid i hela ören (100 öre = 1 kr).
// bps = baspunkter, 10000 = x1.
export const config = {
  startOre: 12000,
  packPriceOre: {
    bogatyrer: 12000,
    sagor: 12000,
    mardrommar: 12000,
    vatten: 12000,
    vastern: 12000,
    sodern: 12000
  },
  cardsPerPack: 3,
  rarityWeights: { common: 7000, rare: 2200, epic: 650, legendary: 150 },
  priceRangeOre: {
    common: [1000, 2500],
    rare: [3500, 7500],
    epic: [11000, 21000],
    legendary: [35000, 65000]
  },
  finishBps: { standard: 10000, hologram: 25000, polychrome: 60000 },
  // Odds av 10000. Resten blir standard utan tryckfel.
  odds: {
    normal: { hologram: 800, polychrome: 200, misprint: 200 },
    ritual: { hologram: 2000, polychrome: 1000, misprint: 800 },
    sacrificeBonus: { hologram: 500, polychrome: 1000, misprint: 500 }
  },
  sacrifice: { ore: 20000, cards: 5 },
  combo: { windowMs: 4000, stepBps: 250, maxBps: 15000 },
  misprintCollectorBps: 30000, // bara en uppskattning som visas, kan aldrig säljas
  bots: {
    upgradeOre: [30000, 60000, 120000, 250000, 500000],
    intervalMs: [0, 6000, 4500, 3200, 2200, 1500],
    maxSpares: 300, // roboten köper inget mer när så många dubbletter väntar osålda
    unlocks: { autoOpen: 1, autoFeed: 2, autoBuy: 3 }
  },
  gift: 20000,
  chest: { orePerStep: 1000, stepMinutes: 5, max: 20000 },
  toploader: { price: 25000, bundleSize: 10, bundlePrice: 200000, rarities: ["epic", "legendary"] },
  tradeCost: { common: 5, rare: 8, epic: 12, legendary: 20 },
  testMode: { enabled: true, ore: 100000 },
  // Spelarnas egna set. Paketpriset räknas ut efter hur sällsynta korten är.
  workshop: {
    minCards: 6,
    maxCards: 30,
    nameLength: 40,
    maxImageChars: 200000,
    image: { width: 480, height: 360 }
  },
  pocketsPerPage: 9
};
