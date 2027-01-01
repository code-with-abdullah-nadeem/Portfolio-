// Project and About pages: draws one scene, twelve drawings a second, only while it is on screen.
import { SCENES } from './scenes.js';

const canvas = document.querySelector('canvas[data-scene]');
if (canvas) {
  const draw = SCENES[canvas.dataset.scene], loop = Number(canvas.dataset.loop) || 6, ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let time = still ? loop * 0.72 : 0, playing = !still, visible = false, last = 0;

  const paint = () => draw(ctx, canvas.width, canvas.height, time % loop, Math.floor(time * 12));
  const size = () => { const tall = innerWidth < 720; canvas.width = tall ? 720 : 1200; canvas.height = tall ? 900 : 675; paint(); };
  const tick = (now) => {
    if (playing && visible && now - last > 83) { time += Math.min(now - last, 250) / 1000; last = now; paint(); }
    requestAnimationFrame(tick);
  };

  const button = document.querySelector('[data-toggle-scene]');
  const label = () => { button.textContent = playing ? 'Pause' : 'Play'; };
  button.addEventListener('click', () => { playing = !playing; last = performance.now(); label(); });
  new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; last = performance.now(); }).observe(canvas);
  let wait; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(size, 200); });
  label(); size(); document.fonts.ready.then(paint); requestAnimationFrame(tick);
}
