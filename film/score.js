// Three cards that replace frames 234 to 318 of the opening film. Times are the original film's cuts.
(function () {
  const node = typeof require !== 'undefined', U = node ? require('./engine/util') : globalThis.U;
  const FPS = 30, FORMAT = U.pickFormat('16:9'), [W, H] = U.formatSize(FORMAT);
  const cuts = [0, 29 / 30, 58 / 30];
  const SCORE = { FPS, FORMAT, W, H, WIDE: W > H, SAFE: U.safeArea(W, H), STYLE: 'paper', DURATION: 85 / 30, S: { cards: [0, 85 / 30] }, cuts, markers: {}, captions: [] };
  if (node && typeof module !== 'undefined') module.exports = SCORE; else globalThis.SCORE = SCORE;
})();
