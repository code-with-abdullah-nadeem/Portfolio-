(function () {
  const { U, G, Ch, SCORE: S, Studio } = globalThis, { clamp, lerp, ease } = U, W = G.W, H = G.H, WIDE = S.WIDE, TAU = Math.PI * 2, u = Math.min(W, H) / 1080;
  const INK = '#0B0B10', YEL = '#FFE14A', BLUE = '#1557FF', RED = '#FF4530', PAPER = '#F5F6FA';
  const NIKO = { skin: '#D39A6A', hair: '#15131A', hairStyle: 'quiff', outfit: 'hoodie', shirt: YEL, trim: YEL, bottoms: 'pants', shorts: '#1B1F3B', sleeves: 'long', freckles: true, shoes: RED };
  const KOMA = { skin: '#B97A4B', hair: '#15131A', hairStyle: 'bun', glasses: 'round', glassesColor: INK, outfit: 'tee', shirt: BLUE, trim: BLUE, bottoms: 'skirt', shorts: INK, sleeves: 'short' };
  const txt = (c, s, x, y, size, col, font = '800', al = 'left') => { c.font = `${font} ${size}px ManropeF, sans-serif`; c.textAlign = al; c.textBaseline = 'alphabetic'; c.fillStyle = col; c.letterSpacing = font === '800' ? `${-size * 0.04}px` : '0px'; c.fillText(s, x, y); c.letterSpacing = '0px'; };
  const jp = (c, s, x, y, size, col) => { c.font = `900 ${size}px "Noto Sans CJK JP"`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.lineWidth = size * 0.16; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); };
  const disc = (c, x, y, r, fill, lw) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };
  const rr = (c, x, y, w, h, r, fill, lw) => { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.stroke(); } };

  const CARDS = [
    { bg: YEL, dots: 'rgba(0,0,0,.07)', band: '#fff', ink: INK, kana: RED, name: 'BERRY', line: 'Talk. It types. Offline.', jp: '声', side: -1, draw: berry },
    { bg: BLUE, dots: 'rgba(255,255,255,.12)', band: YEL, ink: '#fff', kana: YEL, name: 'NAZAR', line: 'One eye on your AI apps.', jp: '目', side: 1, draw: nazar },
    { bg: RED, dots: 'rgba(0,0,0,.1)', band: INK, ink: '#fff', kana: YEL, name: WIDE ? 'PAKTECHJOBS' : 'PAKTECH', name2: WIDE ? null : 'JOBS', line: 'Tech jobs, checked daily.', jp: '仕事', side: -1, draw: jobs },
  ];

  function berry(c, t, x, y, s) {
    Ch.person(c, { x, y, s, pose: 'stand', gesture: 'mic', style: NIKO, mouth: Math.floor(t * 12) % 3 ? 'open' : 'grin', brows: 'up', shadow: false, seed: 5 });
    // the words leave his mouth as a wave and land as typed text
    const bx = WIDE ? x + 300 * u : x + 215 * u, by = WIDE ? H * 0.46 : y - 560 * u;
    c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 15 * u;
    for (let i = 0; i < 5; i++) { const h = (22 + 62 * Math.abs(Math.sin(t * 13 + i * 1.7))) * u; c.beginPath(); c.moveTo(bx + i * 34 * u, by - h); c.lineTo(bx + i * 34 * u, by + h); c.stroke(); }
  }
  function nazar(c, t, x, y, s) {
    Ch.person(c, { x, y, s, pose: 'stand', gesture: 'phone', style: NIKO, mouth: 'smirk', look: -0.4, shadow: false, seed: 6 });
    const bx = WIDE ? x - 420 * u : x - 330 * u, by = WIDE ? H * 0.62 : y - 760 * u, r = (WIDE ? 128 : 112) * u, k = 1 + 0.05 * Math.sin(t * 9);
    c.strokeStyle = '#fff'; c.lineWidth = 5 * u; for (let i = 0; i < 2; i++) { const p = (t * 1.3 + i * 0.5) % 1; c.globalAlpha = 1 - p; c.beginPath(); c.arc(bx, by, r * (1.05 + p * 0.6), 0, TAU); c.stroke(); } c.globalAlpha = 1;
    disc(c, bx, by, r * k, '#0A2A9E', 11 * u); disc(c, bx, by, r * 0.68, '#fff'); disc(c, bx, by, r * 0.45, '#6FB3FF'); const lx = Math.sin(t * 5) * r * 0.12; disc(c, bx + lx, by, r * 0.23, INK); disc(c, bx + lx - r * 0.08, by - r * 0.08, r * 0.07, '#fff');
  }
  function jobs(c, t, x, y, s) {
    Ch.person(c, { x, y, s, pose: 'stand', gesture: 'akimbo', style: KOMA, mouth: 'grin', eyes: 'happy', shadow: false, seed: 7 });
    for (let i = 0; i < 3; i++) { const p = ease.outBack(clamp((t - 0.06 - i * 0.1) / 0.22), 1.6); if (p <= 0) continue; const w = 400 * u, h = 92 * u, cx = WIDE ? x + 300 * u : W * 0.56, cy = (WIDE ? H * 0.5 : H * 0.4) + i * 112 * u;
      c.save(); c.translate(cx + (1 - p) * 500 * u, cy); rr(c, 0, 0, w, h, 18 * u, i ? PAPER : YEL, 8 * u); disc(c, 48 * u, h / 2, 21 * u, INK); rr(c, 90 * u, 25 * u, (190 - i * 25) * u, 15 * u, 7 * u, INK); rr(c, 90 * u, 53 * u, (115 + i * 20) * u, 13 * u, 6 * u, 'rgba(11,11,16,.45)'); disc(c, w - 46 * u, h / 2, 23 * u, BLUE); c.strokeStyle = '#fff'; c.lineWidth = 7 * u; c.beginPath(); c.moveTo(w - 57 * u, h / 2); c.lineTo(w - 48 * u, h / 2 + 9 * u); c.lineTo(w - 34 * u, h / 2 - 9 * u); c.stroke(); c.restore(); }
  }

  Studio.film({
    async init() { const f = new FontFace('ManropeF', 'url(assets/manrope.woff2)', { weight: '200 800' }); await f.load(); document.fonts.add(f); },
    draw(c, T) {
      let i = 0; while (i < 2 && T >= S.cuts[i + 1] - 1e-4) i++;
      const d = CARDS[i], t = T - S.cuts[i], inn = ease.outCubic ? ease.outCubic(clamp(t / 0.25)) : clamp(t / 0.25), drift = t * 26 * u;
      c.fillStyle = d.bg; c.fillRect(0, 0, W, H);
      const step = 34 * u, oy = WIDE ? 0 : H * 0.45; c.fillStyle = d.dots;
      for (let y = oy, r = 0; y < H + step; y += step * 0.866, r++) for (let x = (r % 2) * step / 2; x < W + step; x += step) { const k = WIDE ? clamp((d.side < 0 ? x : W - x) / W) : clamp((y - oy) / (H - oy)); const q = step * 0.36 * (0.25 + 0.75 * k); c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); }
      // band behind the character
      c.save(); c.translate(W / 2, H * (WIDE ? 0.72 : 0.52)); c.rotate(-0.1); c.fillStyle = d.band; c.fillRect(-W, -64 * u, W * 2 * inn, 128 * u); c.restore();
      const side = WIDE ? d.side : 0, cx = WIDE ? W * (side < 0 ? 0.2 : 0.8) : W * (i === 2 ? 0.32 : 0.5), slide = (1 - inn) * 260 * u * (side || -1);
      d.draw(c, t, cx + slide + drift * (side || 1) * -0.4, H * (WIDE ? 1.13 : 1.03), (WIDE ? 2.15 : 2.35) * u);
      const tx = WIDE ? (side < 0 ? W * (i === 2 ? 0.345 : 0.53) : W * 0.07) : W * 0.09, size = (WIDE ? (i === 2 ? 168 : 232) : i === 2 ? 205 : 250) * u, ty = WIDE ? H * 0.34 : H * 0.2 - (d.name2 ? 90 * u : 0), sx = tx - (1 - inn) * 120 * u + drift * 0.5;
      txt(c, d.name, sx, ty, size, d.ink); let y = ty; if (d.name2) { y += size * 0.9; txt(c, d.name2, sx, y, size, d.ink); }
      txt(c, d.line, sx + 6 * u, y + 82 * u, 56 * u, d.ink, '600');
      const jx = WIDE ? sx + (side < 0 ? 0 : 0) : sx, jy = WIDE ? H - 130 * u : y + 232 * u;
      if (WIDE && i === 2) jp(c, d.jp, W - 330 * u, H * 0.9, 118 * u, d.kana); else jp(c, d.jp, jx + 6 * u, WIDE ? y + 232 * u : jy, 118 * u, d.kana);
      if (t < 2 / 30) { c.fillStyle = `rgba(255,255,255,${t < 1 / 30 ? 0.85 : 0.35})`; c.fillRect(0, 0, W, H); }
    },
    fadeOut: 0, fade: 0, post: { paper: 0, vignette: 0.12, grain: 0.02 },
  });
})();
