// A wafer with specks of dust. A finger pulls one chip larger or smaller, and all chips with it: one speck spoils the chip it lies on, however large that is.
visual('computers-chip-good-ones', (stage) => {
  const R = 150, MANY = 120; // mm
  // Places by chance, the same each time.
  let seed = 20;
  const next = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const specks = Array.from({ length: MANY }, () => { const r = R * Math.sqrt(next()), w = TAU * next(); return [r * Math.cos(w), r * Math.sin(w)]; });
  let side = 30, count = 60;
  /** All chips that lie whole on the wafer, and which of them have a speck. One corner is the middle of the wafer. */
  function cut() {
    const all = new Map(), n = Math.ceil(R / side);
    for (let i = -n; i < n; i++) for (let k = -n; k < n; k++) if ([i, i + 1].every((a) => [k, k + 1].every((b) => Math.hypot(a * side, b * side) <= R))) all.set(`${i} ${k}`, true);
    for (const [x, y] of specks.slice(0, count)) { const key = `${Math.floor(x / side)} ${Math.floor(y / side)}`; if (all.has(key)) all.set(key, false); }
    return all;
  }
  const share = () => { const all = [...cut().values()]; return { good: all.filter(Boolean).length, all: all.length, part: all.filter(Boolean).length / all.length }; };

  const W = 360, H = 306, CX = 180, CY = 153, K = 0.96;
  const svg = stage.svg(W, H, 'A round wafer cut into square chips, with specks of dust');
  svg.add('circle', { cx: CX, cy: CY, r: R * K, class: 'f bold', style: 'fill:none' });
  const bad = svg.add('path', { class: 'c area plain' }), good = svg.add('path', { class: 'd area plain' }), dust = svg.add('path', { class: 'c solid plain' });
  const mine = svg.add('rect', { x: CX, y: CY, class: 'e bold', style: 'fill:none' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  stage.drawn(() => {
    const d = { true: '', false: '' }, s = round(side * K - Math.min(1.4, side * 0.12), 2);
    for (const [key, ok] of cut()) { const [i, k] = key.split(' ').map(Number); d[ok] += `M${round(CX + i * side * K + 0.5, 1)} ${round(CY + k * side * K + 0.5, 1)}h${s}v${s}h${-s}z`; }
    svg.set(good, { d: d.true });
    svg.set(bad, { d: d.false });
    svg.set(dust, { d: specks.slice(0, count).map(([x, y]) => `M${round(CX + x * K - 2.2, 1)} ${round(CY + y * K, 1)}a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0z`).join('') });
    svg.set(mine, { width: side * K, height: side * K });
    for (const c of [halo, grip]) svg.set(c, { cx: CX + side * K, cy: CY + side * K });
  });
  stage.numbers(() => { const s = share(); return `Chips of [e:${side} mm × ${side} mm] | [d:${s.good} good] of ${s.all}: **${Math.round(s.part * 100)}%**`; });
  const set = (v) => { side = limit(Math.round(v), 6, 50); };
  stage.handle({ at: () => [CX + side * K, CY + side * K], to: (x, y) => set((x - CX + y - CY) / 2 / K), axes: [{ label: 'Side of a chip', min: 6, max: 50, step: 1, get: () => side, set, say: (v) => `${say(v, 0)} mm` }] });
  stage.slider({ label: 'Specks of dust', color: 'c', min: 5, max: MANY, step: 5, get: () => count, set: (v) => { count = v; } });
  const go = (s, c) => () => { [side, count] = [s, c]; stage.update(); };
  return {
    checks: { most: () => !stage.held && count === 60 && share().part >= 0.9, few: () => !stage.held && count === 60 && share().part < 1 / 3, clean: () => !stage.held && side >= 30 && share().part >= 0.8 },
    solve: { most: go(8, 60), few: go(42, 60), clean: go(30, 10) },
  };
});
