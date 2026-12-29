// Enkla träsnittsmotiv. Platshållare tills riktiga bilder finns.
// Kort utan eget motiv får en stjärna.
const fallback = `<path d="M50 14l9 27 27 9-27 9-9 27-9-27-27-9 27-9z"/>`;
const shapes = {
  babajaga: `<path d="M22 46 50 20l28 26z"/><path d="M28 46h44v24H28z"/><path class="cut" d="M44 70V55q6-7 12 0v15z"/><path class="line" d="M40 70l-4 18m-9 0h15m-6 0-3 7m21-25 4 18m-9 0h15m-6 0 3 7"/>`,
  eldfageln: `<path d="M50 30q12 8 6 26l-6 12-6-12q-6-18 6-26z"/><circle cx="50" cy="26" r="8"/><path d="M45 48Q20 46 10 22q16 12 34 12zm10 0q25-2 35-26-16 12-34 12z"/><path class="line" d="M50 66q-4 18-22 26m22-26v28m0-28q4 18 22 26M47 18l-4-9m7 9V7m3 11 4-9"/>`,
  zmej: `<path d="M26 92q-6-30 24-36 30 6 24 36z"/><path class="line thick" d="M36 64Q14 52 22 28m28 30V20m14 44q22-12 14-36"/><path d="M12 24l18-8 4 14zm28-7 10-13 10 13-10 8zm48 7-18-8-4 14z"/><path class="cut" d="M40 74h20v5H40zm3 10h14v5H43z"/>`,
  kosjtjej: `<path d="M30 40q0-24 20-24t20 24q0 10-8 14v10H38V54q-8-4-8-14z"/><circle class="cut" cx="42" cy="40" r="6"/><circle class="cut" cx="58" cy="40" r="6"/><path class="cut" d="M50 47l4 8h-8z"/><path d="M30 20l4-13 8 9 8-12 8 12 8-9 4 13z"/><path class="line thick" d="M28 92l22-24 22 24M22 76h56"/>`
};
export const art = id => `<svg viewBox="0 0 100 100" aria-hidden="true">${shapes[id] || fallback}</svg>`;
