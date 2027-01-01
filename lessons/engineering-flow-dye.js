// Reynolds' tube: a thread of dye in flowing water. Speed, width and liquid make one number, and that number says whether the thread stays straight.
visual('engineering-flow-dye', (stage) => {
  const LIQUIDS = [['Cold water', 1.0e-6], ['Hot water', 0.475e-6], ['Thin oil', 10e-6]]; // kinematic viscosity, m²/s: water at 20 and at 60 °C
  const LOW = 2300, HIGH = 4000;
  let v = 0.05, wide = 20, liquid = 0;
  const reynolds = () => v * wide / 1000 / LIQUIDS[liquid][1];
  const count = (n) => String(Math.round(n / 10 ** Math.max(0, Math.floor(Math.log10(n)) - 2)) * 10 ** Math.max(0, Math.floor(Math.log10(n)) - 2)).replace(/(\d{2,3})(\d{3})$/, '$1\u00a0$2');

  const W = 360, H = 262, MID = 92, PX = 3.4, GRIP = 318;
  const svg = stage.svg(W, H, 'A glass tube with flowing liquid and a thread of dye in it. Below, a scale of the Reynolds number');
  const inside = svg.add('path', { class: 'a area plain', style: 'fill-opacity:.12' }), walls = svg.add('path', { class: 'f heavy' });
  const threads = Array.from({ length: 9 }, () => svg.add('path', { class: 'c', style: 'stroke-width:1.6' }));
  svg.add('path', { d: `M0 ${MID}H26`, class: 'f', style: 'stroke-width:7' });
  svg.add('path', { d: `M0 ${MID}H28`, class: 'c bold' });
  const halo = svg.add('circle', { cx: GRIP, r: 14, class: 'd halo' }), grip = svg.add('circle', { cx: GRIP, r: 8, class: 'd grip' });
  const size = svg.add('text', { x: GRIP - 22, class: 'd strong end' });
  // The number on a scale where each step is ten times as much.
  const S = (n) => 16 + (Math.log10(limit(n, 80, 1e5)) - Math.log10(80)) / (5 - Math.log10(80)) * 328, TOP = 212;
  for (const [a, b, c] of [[80, LOW, 'd'], [LOW, HIGH, 'b'], [HIGH, 1e5, 'c']]) svg.add('rect', { x: S(a), y: TOP, width: S(b) - S(a), height: 14, class: `${c} area plain`, style: 'fill-opacity:.45' });
  for (const [n, t] of [[100, '100'], [1000, '1000'], [1e4, '10\u00a0000']]) { svg.add('path', { d: `M${S(n)} ${TOP + 14}v5`, class: 'axis' }); svg.add('text', { x: S(n), y: TOP + 33, class: 'middle' }, t); }
  svg.add('text', { x: S(400), y: TOP - 8, class: 'd middle' }, 'laminar');
  svg.add('text', { x: S(22000), y: TOP - 8, class: 'c middle' }, 'turbulent');
  const mark = svg.add('path', { class: 'solid plain', style: 'fill:var(--text)' });

  // How the turbulent part looks is drawn, not calculated: waves of many lengths, the same each time.
  let seed = 7;
  const chance = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const WAVES = threads.map(() => Array.from({ length: 6 }, (_, k) => [0.02 * 1.7 ** k, chance() * TAU, (0.6 + chance()) / 1.45 ** k, 0.8 + chance() * 0.4]));
  let time = 2.3;
  function draw() {
    const re = reynolds(), r = wide * PX / 2;
    svg.set(inside, { d: `M0 ${MID - r}H${W}V${MID + r}H0Z` });
    svg.set(walls, { d: `M0 ${MID - r - 2}H${W}M0 ${MID + r + 2}H${W}` });
    for (const e of [halo, grip]) svg.set(e, { cy: MID + r + 2 });
    svg.set(size, { y: MID + r + 21 }, `${say(wide)} mm`);
    svg.set(mark, { d: `M${S(re)} ${TOP + 3}l-8 -14h16Z` });
    const share = limit((re - LOW) / (HIGH - LOW), 0, 1), soon = limit(Math.log10(Math.max(re, HIGH) / HIGH), 0, 1);
    threads.forEach((thread, j) => {
      svg.show(thread, j === 0 || share > 0);
      if (j && !share) return;
      let d = '';
      for (let x = 28; x <= W; x += 4) {
        // Between the two limits only parts of the tube are turbulent, and they travel along with the flow.
        const part = ((x - time * 30) / 190 % 1 + 1) % 1, puff = share >= 1 ? 1 : share <= 0 ? 0 : limit((0.25 + share * 0.6 - Math.abs(part - 0.5) * 2) * 6, 0, 1);
        const grown = limit((x - 28 - 50 * (1 - soon) * (share >= 1 ? 1 : 0.3)) / (110 - 60 * soon), 0, 1) * puff;
        let sum = 0;
        for (const [k, a, h, c] of WAVES[j]) sum += h * Math.sin(k * (x - time * 30 * c) + a);
        const y = MID + (r - 3) * Math.tanh((sum * 0.9 + (j - 4) * 0.16) * grown);
        d += `${d ? 'L' : 'M'}${x} ${round(y, 1)}`;
      }
      svg.set(thread, { d, style: `stroke-width:${j ? 1.4 : share ? 1.8 : 3}` });
    });
  }
  stage.motion((s) => { time += s * limit(0.4 + v * 4, 0.4, 2.5); draw(); }, { held: false });
  stage.drawn(draw);
  stage.numbers(() => { const re = reynolds(); return `**Re** ≈ ${count(re)} | ${re < LOW ? '[d:laminar]' : re < HIGH ? '[b:now this, now that]' : '[c:turbulent]'}`; });
  const set = (d) => { wide = limit(Math.round(d), 8, 40); };
  stage.handle({ at: () => [GRIP, MID + wide * PX / 2 + 2], way: 'upright', to: (x, y) => set((y - 2 - MID) * 2 / PX), axes: [{ label: 'Inner width of the tube', min: 8, max: 40, step: 1, get: () => wide, set, say: (d) => `${d} millimeters` }] });
  let sliding = false;
  stage.controls.addEventListener('pointerdown', (e) => { if (e.target.type === 'range') sliding = true; });
  for (const e of ['pointerup', 'pointercancel']) stage.controls.addEventListener(e, () => { sliding = false; stage.update(); });
  stage.slider({ label: 'Mean speed', letter: 'v', color: 'a', min: 0.01, max: 1.2, step: 0.01, get: () => v, set: (q) => { v = q; }, say: (q) => `${say(q)} m/s` });
  stage.choice({ label: 'The liquid', options: LIQUIDS.map(([t]) => t), get: () => liquid, set: (i) => { liquid = i; } });
  const go = (q, d, i) => () => { v = q; wide = d; liquid = i; stage.update(); }, free = () => !stage.held && !sliding;
  return {
    checks: {
      breaks: () => free() && liquid === 0 && reynolds() >= HIGH - 1,
      smooth: () => free() && liquid === 0 && v >= 0.195 && reynolds() < LOW,
      oil: () => free() && liquid === 2 && reynolds() >= HIGH - 1,
    },
    solve: { breaks: go(0.25, 20, 0), smooth: go(0.25, 9, 0), oil: go(1.1, 40, 2) },
  };
});
