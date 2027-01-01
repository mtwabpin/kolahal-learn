// Temporal-difference learning on a row of ten fields: a key turns up on one of them, and behind it at the end stands a chest. Above each field the surprise of the next play there,
// below what is expected from it on. After each step the expectation of a field is moved toward that of the next one.
visual('learning-machines-reward-key', (stage) => {
  const W = 360, H = 318, FIELDS = 10, CHEST = 9, FIELD = 34, LEFT = 10, RATE = 0.3, MOST = 60;
  const ZERO = 110, TALL = 66, ROW = 215, FOOT = 302, LOW = 44;
  let key = 4, plays = 0, empty = false;
  /** What is expected on each field after n plays with a full chest. Before the key nothing is: nobody can know when it turns up. */
  function learned(k, n) {
    const v = Array(FIELDS).fill(0);
    for (let i = 0; i < n; i++) for (let f = k; f < CHEST; f++) v[f] += RATE * ((f + 1 === CHEST ? 1 : v[f + 1]) - v[f]);
    return v;
  }
  /** How much better than expected each step of the next play turns out, on the field it leads to. */
  function surprises() {
    const v = learned(key, plays), s = Array(FIELDS).fill(0);
    s[key] = v[key];
    for (let f = key; f < CHEST; f++) s[f + 1] += (f + 1 === CHEST ? (empty ? 0 : 1) : v[f + 1]) - v[f];
    return s;
  }
  const svg = stage.svg(W, H, 'Ten fields in a row with a key and a chest. Bars above show the surprise on each field, bars below what is expected there');
  const X = (f) => LEFT + (f + 0.5) * FIELD;
  svg.add('text', { x: LEFT, y: 14, class: 'c strong' }, 'surprise in the next play');
  svg.add('line', { x1: LEFT, x2: W - LEFT, y1: ZERO, y2: ZERO, class: 'axis' });
  svg.add('text', { x: LEFT, y: FOOT - LOW - 8, class: 'a strong' }, 'expected from here on');
  svg.add('line', { x1: LEFT, x2: W - LEFT, y1: FOOT, y2: FOOT, class: 'axis' });
  for (let f = 0; f < FIELDS; f++) svg.add('rect', { x: X(f) - FIELD / 2 + 1, y: ROW - 17, width: FIELD - 2, height: 34, rx: 6, class: 'f area plain', style: 'fill-opacity:.16' });
  const bars = Array.from({ length: FIELDS }, (_, f) => ({ up: svg.add('rect', { x: X(f) - 12, width: 24, rx: 3, class: 'c solid plain' }), low: svg.add('rect', { x: X(f) - 12, width: 24, rx: 3, class: 'a solid plain' }) }));
  const says = [0, 1].map(() => svg.add('text', { class: 'c strong middle' }));
  // The chest, full or empty, on the last field.
  const chest = svg.group({ transform: `translate(${X(CHEST)} ${ROW})` }), gold = chest.add('path', { d: 'M-9 -3a9 7 0 0 1 18 0Z', class: 'b solid plain' });
  chest.add('path', { d: 'M-12 -3H12V11H-12Z', class: 'b area bold' });
  chest.add('path', { d: 'M-12 -3L-10 -14H10L12 -3M0 1v4', class: 'b bold', style: 'stroke-linejoin:round' });
  const halo = svg.add('circle', { cy: ROW, r: 16, class: 'e halo' }), sign = svg.group();
  sign.add('path', { d: 'M-1 0H11M7 0v5M11 0v6', class: 'e', style: 'stroke-width:3.500;stroke-linecap:round' });
  sign.add('circle', { cx: -6, cy: 0, r: 5, class: 'e', style: 'stroke-width:3.500;fill:none' });
  stage.drawn(() => {
    const v = learned(key, plays), s = surprises();
    bars.forEach(({ up, low }, f) => {
      const h = Math.abs(s[f]) * TALL;
      svg.set(up, { y: s[f] > 0 ? ZERO - h : ZERO, height: h });
      svg.set(low, { y: FOOT - v[f] * LOW, height: v[f] * LOW });
    });
    [key, CHEST].forEach((f, i) => svg.set(says[i], { x: X(f), y: s[f] < -0.005 ? ZERO + Math.abs(s[f]) * TALL + 16 : ZERO - Math.max(0, s[f]) * TALL - 6 }, say(s[f])));
    svg.show(gold, !empty);
    svg.set(halo, { cx: X(key) });
    svg.set(sign.root, { transform: `translate(${X(key)} ${ROW})` });
  });
  const set = (f) => { key = limit(Math.round(f), 1, 6); };
  stage.handle({ at: () => [X(key), ROW], way: 'sideways', to: (x) => set((x - LEFT) / FIELD - 0.5), axes: [{ label: 'Field on which the key lies', min: 1, max: 6, step: 1, get: () => key, set, say: (v) => `field ${v + 1}` }] });
  stage.slider({ label: 'plays so far, all with a full chest', min: 0, max: MOST, get: () => plays, set: (v) => { plays = Math.round(v); } });
  stage.choice({ label: 'The chest in the next play', options: ['Next play: full', 'Next play: empty'], get: () => (empty ? 1 : 0), set: (i) => { empty = i === 1; } });
  const go = (k, n, e) => () => { [key, plays, empty] = [k ?? key, n, e]; stage.update(); };
  const at = (f) => surprises()[f];
  return {
    checks: { front: () => !empty && at(key) >= 0.9, empty: () => empty && at(CHEST) <= -0.9, early: () => !stage.held && !empty && key === 1 && at(key) >= 0.9 },
    solve: { front: go(null, 30, false), empty: go(null, 30, true), early: go(1, 40, false) },
  };
});
