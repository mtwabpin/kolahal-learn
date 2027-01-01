// Eight hours of errors on a server: short spikes that pass, and two real troubles. The finger pulls the limit, and how many minutes are averaged. An alarm sounds where the average goes over the limit.
visual('computers-load-alarm', (stage) => {
  const LONG = 480, TROUBLE = [[170, 235], [375, 455]], BAD = [5.5, 3.2], SPIKES = [[38, 2, 10], [92, 1, 8], [128, 2, 7], [272, 1, 11], [318, 2, 9]], MOST = 12;
  const from = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const chance = from(7), raw = Array.from({ length: LONG }, (_, t) => {
    const k = TROUBLE.findIndex(([a, b]) => t >= a && t < b), spike = SPIKES.find(([at, n]) => t >= at && t < at + n);
    return spike ? spike[2] : k >= 0 ? BAD[k] + (chance() - 0.5) * 2 : 0.2 + chance() * 0.8;
  });
  const sums = [0];
  for (const v of raw) sums.push(sums.at(-1) + v);
  let top = 11.5, wide = 1;
  const mean = (t) => { const a = Math.max(0, t + 1 - wide); return (sums[t + 1] - sums[a]) / (t + 1 - a); };
  /** Alarms: each begins when the average goes over the limit, and is over when it has been under it for 10 minutes. One that begins in a trouble is a true one. */
  function alarms() {
    const out = [];
    let quiet = 99;
    for (let t = 0; t < LONG; t++) {
      if (mean(t) <= top) { quiet++; continue; }
      if (quiet >= 10) { const k = TROUBLE.findIndex(([a, b]) => t >= a && t < b); out.push({ t, k }); }
      quiet = 0;
    }
    return out;
  }
  const result = () => { const all = alarms(), late = TROUBLE.map(([a], k) => { const hit = all.find((x) => x.k === k); return hit ? hit.t - a : null; }); return { all, none: all.filter((x) => x.k < 0).length, late, found: late.filter((v) => v !== null).length }; };
  const W = 360, H = 276, L = 14, R = 326, TOP = 44, BASE = 246, X = (t) => L + t / LONG * (R - L), Y = (v) => BASE - v / MOST * (BASE - TOP);
  const svg = stage.svg(W, H, 'The share of errors over eight hours, with short spikes and two longer troubles, and a limit'), back = svg.group(), g = svg.group();
  TROUBLE.forEach(([a, b]) => back.add('rect', { x: X(a), y: TOP - 6, width: X(b) - X(a), height: BASE - TOP + 6, class: 'd area plain', style: 'fill-opacity:.16' }));
  back.add('line', { x1: L, x2: R, y1: BASE, y2: BASE, class: 'axis' });
  TROUBLE.forEach(([a, b]) => back.add('text', { x: X((a + b) / 2), y: BASE + 18, class: 'middle d' }, 'real trouble'));
  back.add('text', { x: L, y: BASE + 18 }, '8 hours');
  back.add('path', { d: raw.map((v, t) => `${t ? 'L' : 'M'}${round(X(t), 1)} ${round(Y(v), 1)}`).join(''), class: 'f', style: 'stroke-width:1.2;stroke-opacity:.7' });
  stage.drawn(() => {
    g.clear();
    g.add('path', { d: raw.map((_, t) => `${t ? 'L' : 'M'}${round(X(t), 1)} ${round(Y(mean(t)), 1)}`).join(''), class: 'a bold' });
    g.add('line', { x1: L, x2: R + 20, y1: Y(top), y2: Y(top), class: 'e bold' });
    for (const { t, k } of result().all) {
      const x = X(t), c = k < 0 ? 'c' : 'd';
      // A bell, and below a cross or a check, so that color isn't the only sign.
      g.add('path', { d: `M${x - 7} 20c3 -2 2 -11 7 -11s4 9 7 11z`, class: `${c} solid plain` });
      g.add('path', { d: k < 0 ? `M${x - 4} 25l8 8m0 -8l-8 8` : `M${x - 5} 29l4 4l7 -8`, class: `${c} bold` });
    }
    g.add('circle', { cx: R + 18, cy: Y(top), r: 14, class: 'e halo' });
    g.add('circle', { cx: R + 18, cy: Y(top), r: 8, class: 'e grip' });
  });
  const setTop = (v) => { top = limit(snap(v, 0.1), 0.6, 11.5); };
  stage.handle({ at: () => [R + 18, Y(top)], way: 'upright', to: (_, y) => setTop((BASE - y) / (BASE - TOP) * MOST), axes: [{ label: 'Limit', min: 0.6, max: 11.5, step: 0.1, get: () => top, set: setTop, say: (v) => `${say(v, 1)}% errors` }] });
  stage.numbers(() => { const { none, late } = result(); return `limit: **${say(top, 1)}%** | [c:false alarms]: **${none}** | [d:found after]: ${late.map((v) => (v === null ? '**never**' : `**${v} min**`)).join(' and ')}`; });
  stage.slider({ label: 'Average over the last', min: 1, max: 60, step: 1, get: () => wide, set: (v) => { wide = v; }, say: (v) => `${v} min` });
  const put = (a, b) => () => { [top, wide] = [a, b]; stage.update(); }, rest = () => !stage.held;
  return {
    checks: { found: () => rest() && result().found === 2, calm: () => rest() && result().found === 2 && !result().none, quick: () => { const r = result(); return rest() && r.found === 2 && !r.none && Math.max(...r.late) <= 10; } },
    solve: { found: put(2.5, 1), calm: put(2.5, 30), quick: put(2.3, 14) },
  };
});
