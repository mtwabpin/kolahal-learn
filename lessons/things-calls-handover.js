// A car on a road with three masts, and over it how strong each mast arrives at every place. A finger drives the car. The phone changes the mast only when another one is better by a margin.
visual('things-calls-handover', (stage) => {
  const MASTS = [[38, 'A', 'a'], [180, 'B', 'b'], [322, 'C', 'd']], ROAD = 262, FADE = 35, KM = 90; // the place of each mast; dB for ten times the distance; units for a km
  let x = 60, margin = 5, mast = 0, seen = 0, count = 0;
  /** What houses and trees add or take, in dB: bumps along the road, other ones for each mast. */
  const bumps = (i, u) => 2.6 * Math.sin(u / 5.3 + i * 2.1) + 1.7 * Math.sin(u / 9.1 + i * 4.4) + 1.2 * Math.sin(u / 3.1 + i * 1.3);
  const level = (i, u) => -58 - FADE * Math.log10(Math.hypot(u - MASTS[i][0], 26) / 26) + bumps(i, u);
  const best = (u) => [0, 1, 2].reduce((a, b) => (level(b, u) > level(a, u) ? b : a));
  /** Drives on unit by unit, and changes the mast where a phone would. */
  function drive(to) {
    to = limit(Math.round(to), 16, 344);
    while (x !== to) {
      x += Math.sign(to - x);
      const b = best(x);
      if (b !== mast && level(b, x) > level(mast, x) + margin) { mast = b; count++; }
    }
  }
  const W = 360, H = 306, TOP = 20, LOW = 176, Y = (db) => LOW + (db + 104) / 52 * (TOP - LOW);
  const svg = stage.svg(W, H, 'Three curves of signal strength over a road with three masts, and a car on it');
  for (const db of [-65, -78, -91]) svg.add('path', { d: `M8 ${Y(db)}H352`, class: 'grid' });
  svg.add('path', { d: `M8 ${TOP - 8}V${LOW}H352`, class: 'axis' });
  svg.add('text', { x: 14, y: 13 }, 'signal');
  const line = (i) => Array.from({ length: 169 }, (_, k) => `${k ? 'L' : 'M'}${12 + k * 2} ${round(Y(level(i, 12 + k * 2)), 1)}`).join('');
  const curves = MASTS.map(([, , c], i) => svg.add('path', { d: line(i), class: c }));
  const needle = svg.add('path', { class: 'f dashed' }), dots = MASTS.map(([, , c]) => svg.add('circle', { r: 5, class: `${c} dot` }));
  // The road, houses behind it, and the masts.
  svg.add('path', { d: 'M62 250V226h18v24M84 250V216l11 -9l11 9v34M118 250V230h22v20M214 250V212h16v38M234 250V228l12 -8l12 8v22M268 250V222h20v28', class: 'f area', style: 'fill-opacity:.2' });
  svg.add('rect', { x: 4, y: 250, width: W - 8, height: 26, rx: 4, class: 'f area plain', style: 'fill-opacity:.35' });
  svg.add('path', { d: 'M10 263H350', style: 'fill:none;stroke:var(--card);stroke-width:2;stroke-dasharray:10 8' });
  const talk = svg.add('path', { class: 'bold' });
  const towers = MASTS.map(([mx, name, c]) => {
    svg.add('path', { d: `M${mx - 9} 250L${mx} 200L${mx + 9} 250M${mx - 6} 234H${mx + 6}M${mx - 4} 220H${mx + 4}`, class: `${c} bold` });
    svg.add('path', { d: `M${mx - 7} 194v10M${mx + 7} 194v10M${mx - 7} 199h14`, class: `${c} heavy` });
    return svg.add('text', { x: mx + 15, y: 210, class: `${c} strong` }, name);
  });
  const car = svg.group();
  car.add('path', { d: 'M-24 5V-4Q-23 -7 -18 -8L-10 -17H8L16 -8Q24 -7 24 -2V5Z', style: 'fill:var(--accent);stroke:var(--card);stroke-width:1.5' });
  car.add('path', { d: 'M-12 -8L-7 -14H-1V-8ZM2 -8V-14H7L12 -8Z', style: 'fill:var(--card);stroke:none' });
  for (const d of [-13, 13]) car.add('circle', { cx: d, cy: 5, r: 5, style: 'fill:var(--text);stroke:var(--card);stroke-width:2' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  function draw() {
    const c = MASTS[mast][2];
    curves.forEach((e, i) => { e.style.strokeWidth = i === mast ? 4 : 1.8; e.style.strokeOpacity = i === mast ? 1 : 0.75; });
    svg.set(needle, { d: `M${x} ${TOP - 4}V${LOW}` });
    dots.forEach((e, i) => svg.set(e, { cx: x, cy: limit(Y(level(i, x)), 8, LOW - 2), r: i === mast ? 7 : 4.5 }));
    svg.set(car.root, { transform: `translate(${x} ${ROAD})` });
    svg.set(talk, { d: `M${MASTS[mast][0]} 196Q${(MASTS[mast][0] + x) / 2} ${186 - Math.abs(x - MASTS[mast][0]) * 0.05} ${x} ${ROAD - 18}`, class: `${c} bold`, style: 'stroke-dasharray:7 5' });
    // The letter stands on the side away from the car, so that no line goes through it.
    towers.forEach((e, i) => { const left = x > MASTS[i][0]; svg.set(e, { x: MASTS[i][0] + (left ? -14 : 14), class: `${MASTS[i][2]} strong ${left ? 'end' : ''}` }); e.style.fontSize = i === mast ? '20px' : ''; });
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: ROAD + 26 });
  }
  stage.drawn(draw);
  stage.handle({ at: () => [x, ROAD + 26], way: 'sideways', to: drive, axes: [{ label: 'Car on the road', min: 16, max: 344, step: 1, get: () => x, set: drive, say: (v) => `${say(v / KM, 1)} km` }] });
  const C = (i) => `[${MASTS[i][2]}:${MASTS[i][1]}]`;
  stage.numbers(() => `Talks with ${C(mast)} | strongest: ${C(best(x))} | changes: ${count}`);
  stage.slider({ label: 'How much better another mast has to be', color: 'e', min: 0, max: 10, step: 1, get: () => margin, set: (v) => { if (v !== margin) { margin = v; count = 0; seen = mast; } }, say: (v) => `${v} dB` });
  let reached = false;
  return {
    checks: {
      there: () => { const ok = margin >= 4 && mast === 1 && x < 250; if (ok) reached = true; return ok; },
      back: () => reached && margin >= 4 && mast === 0,
      flutter: () => margin <= 1 && count >= 3,
    },
    solve: {
      there() { margin = 5; drive(20); drive(180); stage.update(); },
      back() { margin = 5; drive(180); reached = true; drive(40); stage.update(); },
      flutter() { margin = 0; drive(40); count = 0; drive(180); stage.update(); },
    },
    film: { flutter: async (f) => { await f.set(0, 40); await f.set(1, 0); await f.set(0, 180); } },
  };
});
