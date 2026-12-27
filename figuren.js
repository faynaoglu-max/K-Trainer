'use strict';
/* Bewegte Übungsfiguren. Winkel in Grad: 0 = nach unten, 90 = nach vorne (rechts), 180 = nach oben.
   Haltung: h = Hüfte, l = Vorneigung, o = Oberarm, u = Unterarm, k = Richtung der Kettlebell ab der Hand. */
const FIG = (() => {
  const B = Math.PI / 180, von = (p, r, w) => [p[0] + r * Math.sin(w * B), p[1] + r * Math.cos(w * B)];
  const FUSS = [56, 108], ST = { h: [56, 64], l: 2 };
  // je Schritt: [Haltung, Dauer bis zur nächsten in Sekunden]
  const F = {
    rows: [[{ h: [46, 69], l: 62, o: 0, u: 0, k: 0 }, .8], [{ h: [46, 69], l: 62, o: -82, u: 4, k: 0 }, .25], [{ h: [46, 69], l: 62, o: -82, u: 4, k: 0 }, 1], [{ h: [46, 69], l: 62, o: 0, u: 0, k: 0 }, .2]],
    cleans: [[{ h: [44, 71], l: 55, o: -22, u: -18, k: -25 }, .45], [{ ...ST, o: -8, u: 75, k: 60 }, .3], [{ ...ST, o: 24, u: 156, k: 22 }, .7], [{ ...ST, o: 24, u: 156, k: 22 }, .4], [{ ...ST, o: 0, u: 60, k: 40 }, .5]],
    swings: [[{ h: [42, 71], l: 62, o: -38, u: -34, k: -45 }, .6], [{ ...ST, o: 84, u: 88, k: 92 }, .15], [{ ...ST, o: 84, u: 88, k: 92 }, .7], [{ h: [42, 71], l: 62, o: -38, u: -34, k: -45 }, .08]],
    squats: [[{ ...ST, o: 18, u: 138, k: 0 }, 1.1], [{ h: [38, 92], l: 24, o: 30, u: 146, k: 0 }, .25], [{ h: [38, 92], l: 24, o: 30, u: 146, k: 0 }, .8], [{ ...ST, o: 18, u: 138, k: 0 }, .35]],
    curls: [[{ ...ST, o: 0, u: 8, k: 4 }, .8], [{ ...ST, o: 4, u: 142, k: 80 }, .25], [{ ...ST, o: 4, u: 142, k: 80 }, 1.1], [{ ...ST, o: 0, u: 8, k: 4 }, .25]],
    triceps: [[{ ...ST, o: 176, u: 182, k: 182 }, 1], [{ ...ST, o: 172, u: 312, k: 335 }, .25], [{ ...ST, o: 172, u: 312, k: 335 }, .8], [{ ...ST, o: 176, u: 182, k: 182 }, .3]],
    pullovers: [[{ h: [84, 101], l: -90, o: 176, u: 180, k: 180 }, 1.2], [{ h: [84, 101], l: -90, o: 232, u: 238, k: 242 }, .25], [{ h: [84, 101], l: -90, o: 232, u: 238, k: 242 }, .9], [{ h: [84, 101], l: -90, o: 176, u: 180, k: 180 }, .3]],
    pushups: [[{ s: 78 }, 1], [{ s: 101 }, .15], [{ s: 101 }, .8], [{ s: 78 }, .3]],
    halos: [[{ w: 0 }, 1.8], [{ w: 360 }, .35], [{ w: 360 }, 1.8], [{ w: 0 }, .35]],
  };
  const weich = x => x * x * (3 - 2 * x), misch = (a, b, f) => Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * f) : a + (b - a) * f;
  function haltung(id, t) {
    const K = F[id], ges = K.reduce((s, k) => s + k[1], 0); t %= ges;
    let i = 0; while (t >= K[i][1]) t -= K[i++][1];
    const a = K[i][0], b = K[(i + 1) % K.length][0], f = weich(t / K[i][1]);
    return Object.fromEntries(Object.keys(a).map(k => [k, misch(a[k], b[k], f)]));
  }
  function gelenk(a, b, r, s, seite) {        // Knie oder Ellbogen zwischen zwei Punkten
    const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(r + s - .01, Math.hypot(dx, dy)) || 1, x = (d * d + r * r - s * s) / (2 * d), y = Math.sqrt(Math.max(0, r * r - x * x)) * seite, n = Math.hypot(dx, dy) || 1;
    return [a[0] + (dx * x - dy * y) / n, a[1] + (dy * x + dx * y) / n];
  }
  const pf = (...p) => 'M' + p.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join('L');
  const glocke = (p, w, gr = 1) => `translate(${p[0].toFixed(1)} ${p[1].toFixed(1)}) rotate(${(-w).toFixed(1)}) scale(${gr})`;
  function teile(id, t) {
    const q = haltung(id, t);
    if (id === 'halos') {
      const w = q.w * B, vorn = Math.cos(w) >= 0, hand = [60 + 17 * Math.sin(w), 27 + 9 * Math.cos(w)], sl = [49, 41], sr = [71, 41];
      return { bein: pf([49, 108], [53, 72]) + pf([71, 108], [67, 72]), rumpf: 'M60 46V68', breit: 24, kopf: [60, 24], arm: pf(sl, gelenk(sl, hand, 19, 18, -1), hand) + pf(sr, gelenk(sr, hand, 19, 18, 1), hand), kb: glocke(hand, 180, .85), hinten: !vorn };
    }
    if (id === 'pushups') {
      const fu = [16, 105], hand = [87, 108], y = q.s, sch = [fu[0] + Math.sqrt(74 * 74 - (y - fu[1]) ** 2), y], hue = misch(fu, sch, .57), r = [(sch[0] - fu[0]) / 74, (sch[1] - fu[1]) / 74];
      return { bein: pf([16, 109], fu, hue), rumpf: pf(hue, sch), kopf: [sch[0] + r[0] * 14, sch[1] + r[1] * 14 - 3], arm: pf(sch, gelenk(sch, hand, 17, 16, 1), hand) };
    }
    const liegt = id === 'pullovers', fu = liegt ? [108, 108] : FUSS, sch = von(q.h, 30, 180 - q.l), e = von(sch, 17, q.o), hand = von(e, 16, q.u);
    return { bein: pf(q.h, gelenk(q.h, fu, 22.5, 22.5, -1), fu, [fu[0] + 7, fu[1]]), rumpf: pf(q.h, sch), kopf: liegt ? [sch[0] - 14, sch[1] - 1] : von(sch, 14, 180 - q.l * .75), arm: pf(sch, e, hand), kb: glocke(hand, q.k) };
  }
  const bild = (id, klasse = '') => `<svg class="fig ${klasse}" data-fig="${id}" viewBox="4 -27 112 141" aria-hidden="true"><path d="M8 112H112" stroke="var(--linie)" stroke-width="3" stroke-linecap="round"/><g class="hin"></g><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path class="bein" stroke-width="8.500"/><path class="rumpf" stroke-width="13"/></g><circle class="kopf" r="8.500" fill="currentColor"/><g class="vor"><g class="kb" stroke="currentColor"><path d="M-6 9C-9 -3 9 -3 6 9" fill="none" stroke-width="3.500"/><circle cy="15" r="9.500" fill="var(--kb)" stroke-width="2.500"/></g></g><path class="arm" fill="none" stroke="var(--bg)" stroke-width="10.500" stroke-linecap="round" stroke-linejoin="round"/><path class="arm" fill="none" stroke="currentColor" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  function setze(s, t) {
    const p = teile(s.dataset.fig, t), $ = k => s.querySelector(k), kb = $('.kb');
    $('.bein').setAttribute('d', p.bein); $('.rumpf').setAttribute('d', p.rumpf); if (p.breit) $('.rumpf').setAttribute('stroke-width', p.breit);
    $('.kopf').setAttribute('cx', p.kopf[0].toFixed(1)); $('.kopf').setAttribute('cy', p.kopf[1].toFixed(1));
    s.querySelectorAll('.arm').forEach(a => a.setAttribute('d', p.arm));
    if (!p.kb) kb.style.display = 'none'; else { kb.setAttribute('transform', p.kb); const z = $(p.hinten ? '.hin' : '.vor'); if (kb.parentNode !== z) z.append(kb); }
  }
  const ruhig = matchMedia('(prefers-reduced-motion:reduce)');
  let liste = [], letzte = 0;
  function suche() { liste = [...document.querySelectorAll('svg[data-fig]')]; liste.forEach(s => setze(s, ruhig.matches ? .7 : performance.now() / 1000)); }
  (function lauf(z) { requestAnimationFrame(lauf); if (ruhig.matches || !z || z - letzte < 30) return; letzte = z; for (const s of liste) setze(s, z / 1000); })();
  return { bild, suche };
})();
