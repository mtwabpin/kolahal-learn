// What coffee blocks. A finger pulls the cup to the hour it is drunk. Below, how much caffeine is in the body through the day: it halves in a time that differs
// a lot from person to person. At the right, the receptors on a nerve cell: caffeine sits in the place of adenosine without doing what adenosine does.
visual('biology-sleep-caffeine', (stage) => {
  const W = 360, H = 306, DOSE = 80, BED = 23, FROM = 6, TO = 24, HALF = [3, 5, 9], WHO = ['fast', 'usual', 'slow'];
  let drunk = 14, who = 1, cups = 1;

  // ---- How much is left, and what it blocks ----

  /** Milligrams in the body at hour t. It is taken up quickly and then halves every HALF hours. */
  function left(t) {
    if (t < drunk) return 0;
    const up = Math.min(1, (t - drunk) / 0.75); // about three quarters of an hour to be taken up
    return cups * DOSE * up * 0.5 ** ((t - drunk) / HALF[who]);
  }
  /** The share of the receptors that caffeine sits on. A simple model: half of them at 40 mg in the body. */
  const blocked = (t) => left(t) / (left(t) + 40);

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'A day with a cup of coffee, a curve of the caffeine in the body, and receptors on a nerve cell');
  const ink = 'fill:var(--text)';
  const LEFT = 30, RIGHT = 246, X = (t) => LEFT + (t - FROM) / (TO - FROM) * (RIGHT - LEFT), BASE = 208, TALL = 120;
  const MOST = 240, Y = (mg) => BASE - mg / MOST * TALL; // three cups at once
  svg.add('path', { d: `M${LEFT} ${BASE}H${RIGHT}`, class: 'f heavy' });
  for (let t = FROM; t <= TO; t += 3) { svg.add('path', { d: `M${X(t)} ${BASE}v5`, class: 'f' }); svg.add('text', { x: X(t), y: BASE + 20, class: 'middle' }, `${t % 24}`); }
  svg.add('text', { x: LEFT, y: BASE + 38 }, 'hour of the day');
  svg.add('path', { d: `M${X(BED)} ${Y(MOST)}V${BASE}`, class: 'a dashed bold' });
  svg.add('text', { x: X(BED) - 4, y: Y(MOST) - 6, class: 'a end strong' }, 'to bed');
  for (const mg of [50, 100, 150, 200]) { svg.add('path', { d: `M${LEFT} ${Y(mg)}H${RIGHT}`, class: 'grid' }); svg.add('text', { x: LEFT - 5, y: Y(mg) + 4, class: 'end' }, String(mg)); }
  svg.add('text', { x: LEFT - 5, y: Y(MOST) + 2, class: 'end' }, 'mg');
  const curve = svg.add('path', { class: 'b bold' }), fill = svg.add('path', { class: 'b area plain' });
  const atBed = svg.add('circle', { r: 4, class: 'a dot' }), bedText = svg.add('text', { class: 'a strong middle' });
  // The cup, which the finger pulls along the day.
  const cup = svg.group();
  cup.add('path', { d: 'M-11 -7h20v10a10 10 0 0 1 -20 0Z', style: 'fill:#8b5a2b;stroke:#3a2608;stroke-width:1.4' });
  cup.add('path', { d: 'M9 -4q9 0 9 5t-9 5', style: 'fill:none;stroke:#3a2608;stroke-width:1.8' });
  cup.add('path', { d: 'M-11 -7h20', style: 'stroke:#e9dccb;stroke-width:3' });
  cup.add('path', { d: 'M-5 -12q3 -4 0 -7M2 -12q3 -4 0 -7', style: 'fill:none;stroke:var(--muted);stroke-width:1.4' });
  const halo = svg.add('circle', { r: 17, class: 'e halo' });
  // The nerve cell with its receptors, at the right.
  const CX = 310, CY = 112;
  svg.add('text', { x: CX, y: 22, class: 'middle', style: ink }, 'receptors');
  svg.add('text', { x: CX, y: 36, class: 'middle' }, 'at bedtime');
  svg.add('rect', { x: CX - 45, y: CY - 54, width: 90, height: 124, rx: 22, class: 'd area' });
  const seats = [];
  for (let k = 0; k < 12; k++) { const [x, y] = [CX - 30 + (k % 3) * 30, CY - 34 + Math.floor(k / 3) * 30]; seats.push({ x, y, cup: svg.add('path', { d: `M${x - 9} ${y + 7}q0 -13 9 -13t9 13Z`, class: 'd' }), in: svg.add('circle', { cx: x, cy: y - 1, r: 6 }) }); }
  const count = svg.add('text', { x: CX, y: CY + 86, class: 'middle strong', style: ink });

  function draw() {
    let d = '';
    for (let k = 0; k <= 120; k++) { const t = FROM + k / 120 * (TO - FROM); d += `${k ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(left(t)).toFixed(1)}`; }
    svg.set(curve, { d });
    svg.set(fill, { d: `M${X(FROM)} ${BASE}${d.slice(1)}L${X(TO)} ${BASE}Z` });
    const [x, y] = [X(drunk), BASE - 24];
    svg.set(cup.root, { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` });
    svg.set(halo, { cx: x, cy: y });
    svg.set(atBed, { cx: X(BED), cy: Y(left(BED)) });
    svg.set(bedText, { x: limit(X(BED), LEFT + 30, RIGHT - 18), y: Math.min(Y(left(BED)) - 10, drunk >= 18 ? BASE - 52 : BASE) }, `${Math.round(left(BED))} mg`);
    const share = blocked(BED), full = Math.round(share * 12);
    seats.forEach((s, i) => {
      const taken = i < full;
      svg.set(s.cup, { class: taken ? 'b' : 'd' });
      svg.set(s.in, { class: taken ? 'b solid' : 'd solid', r: taken ? 6 : 5 });
    });
    svg.set(count, {}, `${full} of 12 blocked`);
  }
  stage.drawn(draw);
  stage.numbers(() => `${cups === 1 ? 'One cup' : `${cups} cups`} of ${Math.round(cups * DOSE)} mg at **${drunk}:00**, halves every **${HALF[who]} h** | at bedtime: **${Math.round(left(BED))} mg**`);
  const put = (t) => { drunk = limit(Math.round(t), FROM, 22); };
  stage.handle({ at: () => [X(drunk), BASE - 24], way: 'sideways', to: (x) => put(FROM + (x - LEFT) / (RIGHT - LEFT) * (TO - FROM)), axes: [{ label: 'Hour at which the coffee is drunk', min: FROM, max: 22, step: 1, get: () => drunk, set: put, say: (v) => `${v}:00` }] });
  stage.choice({ label: 'How quickly this person breaks it down', options: ['Fast', 'Usual', 'Slow'], get: () => who, set: (i) => { who = i; } });
  stage.stepper({ label: 'Cups', color: 'b', min: 1, max: 3, get: () => cups, set: (v) => { cups = v; } });
  const go = (t, w, c) => () => { [drunk, who, cups] = [t, w, c]; stage.update(); };
  const still = (f) => () => !stage.held && f();
  return {
    checks: {
      little: still(() => who === 1 && cups === 1 && left(BED) < 15),
      half: still(() => left(BED) >= cups * DOSE / 2),
      slow: still(() => who === 2 && drunk >= 12 && drunk <= 15 && left(BED) >= 20),
    },
    solve: { little: go(8, 1, 1), half: go(20, 1, 1), slow: go(13, 2, 1) },
  };
});
