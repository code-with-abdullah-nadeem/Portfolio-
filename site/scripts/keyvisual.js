// Key visual: hand-drawn anime art as vector paths. One source for the film and the website.
// KV.draw(ctx, W, H, t, opts) paints the rooftop: power lines, railing, Twos, Niko from behind, birds, flying pages.
(function () {
  const TAU = Math.PI * 2;
  const C = { ink: '#0B0B10', hood: '#FFE14A', hoodS: '#E6B52E', hoodH: '#FFF3A6', skin: '#E0A77E', skinS: '#C4865E', hair: '#15131A', hairH: '#3A55C9', pants: '#1B1F3B', strap: '#1557FF', strapS: '#0E3BC0', cat: '#F4F6FB', catS: '#C9D6F2', red: '#FF4530', rail: '#0D1440', railH: '#4C68D8', wall: '#22317A', wallT: '#6C86E0', wallS: '#18245E' };
  const cache = {};
  const P = (d) => cache[d] || (cache[d] = new Path2D(d));
  function fs(c, d, fill, stroke, lw) {
    const p = P(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 5; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(p); }
  }

  // ---------- Niko, from behind (600 x 720 box) ----------
  const TORSO = 'M258,250 C290,262 310,262 342,250 C384,256 414,270 428,296 C436,360 438,470 432,540 C430,560 418,570 398,570 L202,570 C182,570 170,560 168,540 C162,470 164,360 172,296 C186,270 216,256 258,250 Z';
  const TORSO_SH = 'M172,296 C186,270 216,256 258,250 C250,300 246,380 250,470 C252,520 256,560 258,570 L202,570 C182,570 170,560 168,540 C162,470 164,360 172,296 Z';
  const HEM = 'M168,532 C240,546 360,546 432,532 L432,540 C430,560 418,570 398,570 L202,570 C182,570 170,560 168,540 Z';
  const SLEEVE_L = 'M172,296 C146,306 132,340 126,392 C120,440 116,480 116,506 C116,528 132,538 152,536 L184,532 C190,480 194,420 198,380 Z';
  const SLEEVE_R = 'M428,296 C454,306 468,340 474,392 C480,440 484,480 484,506 C484,528 468,538 448,536 L416,532 C410,480 406,420 402,380 Z';
  const BAG = 'M120,540 h92 a12,12 0 0 1 12,12 v150 h-116 v-150 a12,12 0 0 1 12,-12 Z';
  const HOODP = 'M232,254 C238,306 276,338 300,340 C324,338 362,306 368,254 C344,268 322,274 300,274 C278,274 256,268 232,254 Z';
  const NECK = 'M278,214 L322,214 L326,262 C310,270 290,270 274,262 Z';
  const EAR_L = 'M226,160 C208,156 204,186 220,196 C226,198 230,196 232,192 Z';
  const EAR_R = 'M374,160 C392,156 396,186 380,196 C374,198 370,196 368,192 Z';
  const HAIR = 'M226,172 C212,112 238,64 300,58 C340,54 372,76 380,116 C384,136 384,156 378,174 C380,186 378,196 372,204 L352,196 L346,220 L322,202 L308,230 L290,204 L270,228 L256,200 L236,214 L234,190 Z';
  const SHINE = 'M244,112 C262,88 300,78 338,86 C352,90 362,98 368,108 C350,102 332,100 318,104 C300,96 276,100 262,116 C256,112 250,112 244,112 Z';
  const LOCKS = [
    ['M330,66 C360,40 392,38 412,46 C392,56 378,72 372,92 Z', 340, 74, 7, 0],
    ['M362,88 C392,76 414,80 428,92 C408,96 396,108 390,124 Z', 368, 100, 6, 1.1],
    ['M364,180 C388,190 400,206 402,226 C386,216 372,212 356,214 Z', 362, 190, 5, 2.3],
    ['M262,70 C250,48 256,34 268,26 C270,44 280,56 296,62 Z', 276, 64, 4, 3.1],
  ];
  function niko(c, t) {
    const br = 1 + Math.sin(t * 1.6) * 0.006;
    c.save(); c.translate(300, 560); c.scale(1, br); c.translate(-300, -560);
    fs(c, 'M196,560 L404,560 L412,720 L312,720 L300,640 L288,720 L188,720 Z', C.pants, C.ink, 5);
    fs(c, TORSO, C.hood, C.ink, 5); fs(c, TORSO_SH, C.hoodS); fs(c, HEM, C.hoodS, C.ink, 4);
    fs(c, SLEEVE_L, C.hoodS, C.ink, 5); fs(c, SLEEVE_R, C.hood, C.ink, 5);
    fs(c, 'M452,318 C468,350 476,420 478,500', null, C.hoodH, 6);
    fs(c, 'M398,256 L426,272 L214,566 L182,556 Z', C.strap, C.ink, 4);
    fs(c, BAG, C.strapS, C.ink, 5); fs(c, 'M108,592 h116', null, C.ink, 4);
    c.fillStyle = C.hood; c.beginPath(); c.arc(190, 570, 9, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = C.ink; c.stroke();
    fs(c, HOODP, C.hoodS, C.ink, 5);
    fs(c, NECK, C.skinS, C.ink, 4);
    fs(c, EAR_L, C.skinS, C.ink, 4); fs(c, EAR_R, C.skin, C.ink, 4);
    fs(c, 'M378,168 L420,104', null, C.ink, 11); fs(c, 'M378,168 L420,104', null, C.hood, 7); fs(c, 'M420,104 L426,95', null, C.ink, 5);
    fs(c, HAIR, C.hair, C.ink, 4);
    for (const [d, px, py, sw, ph] of LOCKS) {
      const r = ((sw * Math.sin(t * 2.2 + ph) + sw * 0.4 * Math.sin(t * 5.1 + ph * 2)) * Math.PI) / 180;
      c.save(); c.translate(px, py); c.rotate(r); c.translate(-px, -py); fs(c, d, C.hair, C.ink, 4); c.restore();
    }
    fs(c, SHINE, C.hairH); fs(c, 'M376,112 C382,134 382,156 376,176', null, '#8FB0FF', 4);
    c.restore();
  }

  // ---------- Twos, from behind (200 x 300 box, sits at 100,202) ----------
  const TAIL = 'M132,186 C176,190 196,232 168,276';
  function cat(c, t) {
    const r = ((8 * Math.sin(t * 1.7) + 3 * Math.sin(t * 4.3)) * Math.PI) / 180;
    c.save(); c.translate(132, 186); c.rotate(r); c.translate(-132, -186); fs(c, TAIL, null, C.ink, 22); fs(c, TAIL, null, C.cat, 14); c.restore();
    fs(c, 'M100,70 C58,70 38,120 40,160 C42,190 66,202 100,202 C134,202 158,190 160,160 C162,120 142,70 100,70 Z', C.cat, C.ink, 5);
    fs(c, 'M100,70 C58,70 38,120 40,160 C42,190 66,202 92,202 C76,170 74,110 100,70 Z', C.catS);
    const tw = Math.sin(t * 0.9) > 0.96 ? -8 : 0;
    fs(c, 'M62,34 L56,-6 L88,14 Z', C.cat, C.ink, 5);
    c.save(); c.translate(125, 20); c.rotate((tw * Math.PI) / 180); c.translate(-125, -20); fs(c, 'M138,34 L144,-6 L112,14 Z', C.cat, C.ink, 5); c.restore();
    fs(c, 'M100,10 C66,10 52,36 54,58 C56,84 76,98 100,98 C124,98 144,84 146,58 C148,36 134,10 100,10 Z', C.cat, C.ink, 5);
    fs(c, 'M100,10 C66,10 52,36 54,58 C56,84 74,96 92,98 C78,76 78,36 100,10 Z', C.catS);
    fs(c, 'M62,84 C84,100 116,100 138,84', null, C.red, 7);
  }

  // ---------- the rooftop ----------
  function layout(W, H) {
    const wide = W > H, s = Math.min(W / 900, H / 1030), nw = 600 * s, nh = 720 * s;
    const nx = W * (wide ? 0.34 : 0.4) - nw / 2, ny = H - nh, railY = ny + 505 * s;
    return { wide, s, nx, ny, nw, nh, railY, parY: railY + 92 * s, catX: nx + nw + 14 * s, catY: railY };
  }
  function rail(c, W, H, L) {
    const s = L.s, y = L.railY, py = L.parY;
    c.fillStyle = C.wall; c.fillRect(-200, py, W + 400, H - py + 600);
    c.fillStyle = C.wallT; c.fillRect(-200, py, W + 400, 12 * s);
    c.fillStyle = C.wallS; c.fillRect(-200, py + 12 * s, W + 400, 10 * s);
    c.fillStyle = C.rail;
    const gap = 300 * s;
    for (let x = (((L.nx - gap * 0.35) % gap) + gap) % gap - gap; x < W + 200; x += gap) c.fillRect(x, y, 12 * s, py - y);
    c.fillRect(-200, y, W + 400, 12 * s); c.fillRect(-200, y + 46 * s, W + 400, 7 * s);
    c.fillStyle = C.railH; c.fillRect(-200, y, W + 400, 3 * s);
  }
  function pole(c, W, H, L) {
    const s = L.s, x = W * (L.wide ? 0.84 : 0.88), top = H * (L.wide ? 0.14 : 0.3);
    c.fillStyle = C.rail; c.strokeStyle = C.rail;
    c.fillRect(x - 7 * s, top, 14 * s, H + 600); c.fillRect(x - 70 * s, top + 34 * s, 140 * s, 9 * s); c.fillRect(x - 50 * s, top + 84 * s, 100 * s, 8 * s);
    for (const dx of [-64, 64]) c.fillRect(x + dx * s - 4 * s, top + 18 * s, 8 * s, 18 * s);
    c.fillRect(x + 10 * s, top + 110 * s, 30 * s, 54 * s);
    c.lineWidth = Math.max(1.5, 2.6 * s); c.lineCap = 'round';
    for (const [dx, dy, sag] of [[-64, 34, 150], [64, 34, 190], [-46, 84, 230]]) {
      c.beginPath(); c.moveTo(x + dx * s, top + dy * s); c.quadraticCurveTo(x * 0.5, top + (dy + sag) * s, -60, top + (dy + 60) * s + H * 0.05); c.stroke();
      c.beginPath(); c.moveTo(x + dx * s, top + dy * s); c.quadraticCurveTo((x + W) / 2 + 40, top + (dy + 60) * s, W + 80, top + (dy + 10) * s); c.stroke();
    }
  }
  function birds(c, W, H, t, a) {
    if (a <= 0) return;
    c.save(); c.globalAlpha *= a; c.strokeStyle = C.ink; c.lineCap = 'round'; c.lineJoin = 'round';
    for (let i = 0; i < 4; i++) {
      const x = (((0.15 + i * 0.21 + t * (0.012 + 0.004 * i)) % 1.2) - 0.1) * W, y = H * (0.2 + 0.05 * ((i * 37) % 5)) + Math.sin(t * 0.7 + i) * 10, k = (Math.min(W, H) / 900) * (0.8 + 0.15 * i), up = Math.floor(t * 5 + i) % 2;
      c.lineWidth = 3 * k; c.beginPath(); c.moveTo(x - 16 * k, y + (up ? -7 : 4) * k); c.quadraticCurveTo(x - 6 * k, y - (up ? 2 : 8) * k, x, y); c.quadraticCurveTo(x + 6 * k, y - (up ? 2 : 8) * k, x + 16 * k, y + (up ? -7 : 4) * k); c.stroke();
    }
    c.restore();
  }
  // animation paper, loose in the wind
  function pages(c, W, H, t, a, n) {
    if (a <= 0) return;
    const u = Math.min(W, H) / 900;
    c.save(); c.globalAlpha *= a;
    for (let i = 0; i < (n || 7); i++) {
      const p = (t * (0.05 + 0.02 * (i % 3)) + i * 0.137) % 1, x = (-0.15 + p * 1.3) * W, y = H * (0.78 - 0.6 * p) + Math.sin(p * 9 + i) * H * 0.05 + (i % 2 ? -1 : 1) * H * 0.04, w = (54 + 10 * (i % 3)) * u, h = w * 0.72, fl = Math.cos(t * (2 + 0.4 * i) + i * 2);
      c.save(); c.translate(x, y); c.rotate((t * (1.2 + 0.3 * i) + i) * 0.6); c.scale(1, Math.abs(fl) < 0.06 ? 0.06 : fl);
      c.fillStyle = fl > 0 ? '#FFFFFF' : '#DCE6FF'; c.strokeStyle = C.ink; c.lineWidth = 2.2 * u; c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.fill(); c.stroke();
      if (fl > 0) { c.strokeStyle = C.strap; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(-w * 0.3, h * 0.15); c.lineTo(-w * 0.1, -h * 0.15); c.lineTo(w * 0.08, h * 0.08); c.lineTo(w * 0.3, -h * 0.2); c.stroke(); }
      c.restore();
    }
    c.restore();
  }
  // opts: rise (px the camera has craned up), par [x, y] pointer parallax in px, air 0..1 (birds and pages)
  function draw(c, W, H, t, o) {
    o = o || {};
    const L = layout(W, H), s = L.s, rise = o.rise || 0, px = (o.par && o.par[0]) || 0, py = (o.par && o.par[1]) || 0, air = o.air == null ? 1 : o.air;
    c.save(); c.translate(px * 0.3, rise * 0.55 + py * 0.3); pole(c, W, H, L); c.restore();
    birds(c, W, H, t, air);
    c.save(); c.translate(px * 0.6, rise * 0.85 + py * 0.6); rail(c, W, H, L);
    c.save(); c.translate(L.catX, L.catY); c.scale(s, s); c.translate(-100, -202); cat(c, t); c.restore();
    c.restore();
    c.save(); c.translate(L.nx + px, L.ny + rise + py); c.scale(s, s); niko(c, t); c.restore();
    pages(c, W, H, t, air, o.pages);
  }
  globalThis.KV = { draw, layout, niko, cat, pages, C };
})();
