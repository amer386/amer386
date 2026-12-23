/* للفحص بس: افتح الموقع وبآخر الرابط ?fps بيطلع عدّاد الفريمات. الزبون ما بيشوفه */
import { screen } from './screen.js';

if (/[?&]fps\b/.test(location.search)) {
  const box = document.createElement('div');
  box.dir = 'ltr';
  Object.assign(box.style, { position: 'fixed', left: '10px', bottom: '10px', zIndex: 99, padding: '10px 14px', borderRadius: '12px', background: '#000c', color: '#fff', font: '600 15px/1.5 monospace', whiteSpace: 'pre', pointerEvents: 'none' });
  document.body.append(box);
  let last = 0, start = 0, n = 0, low = 1e3, late = 0, all = 0, worst = 0;
  requestAnimationFrame(function tick(t) {
    if (last) {
      const d = t - last; n++;
      if (performance.now() > 5000) { all++; worst = Math.max(worst, d); if (d > screen.real * 1600) late++; }
    } else start = t;
    last = t;
    if (t - start > 1000) {
      const fps = Math.round(n * 1000 / (t - start)), g = window.__globe && window.__globe.info(), v = window.__village;
      if (performance.now() > 6000) low = Math.min(low, fps);
      box.textContent = `${fps} fps   screen ${Math.round(1 / screen.real)}${screen.real > .028 ? ' (power saving)' : ''}\nlowest ${low === 1e3 ? '-' : low}   late ${all ? (late / all * 100).toFixed(1) : 0}%   worst ${Math.round(worst)}ms\nglobe ${g ? Math.round(g.q * 100) : '-'}%   village ${v && v.deep ? Math.round(v.q * 100) + '%' : 'photo'}`;
      n = 0; start = t;
    }
    requestAnimationFrame(tick);
  });
}
