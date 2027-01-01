// Eight people with four values each. The ages are pulled out of the records until they lie side by side, and the lines that a question needs are counted.
visual('computers-memory-apart', (stage) => {
  const W = 360, H = 250, LEFT = 16, CELL = 41, HIGH = 28, PITCH = 57, TOP = 30, N = 8, FIELDS = 4, LINE = 8, WHO = 2, INK = 'stroke:none;fill:var(--text)', C = ['a', 'b', 'd', 'e'];
  const PEOPLE = [['Ada', 31, 'Lima', 7], ['Bo', 12, 'Oslo', 9], ['Chen', 45, 'Pune', 4], ['Dina', 23, 'Cairo', 8], ['Emre', 67, 'Bern', 5], ['Femi', 38, 'Accra', 6], ['Gita', 19, 'Quito', 9], ['Hugo', 54, 'Riga', 3]];
  let apart = 0, question = 0; // apart: 0 with records side by side, 1 with each field by itself, and between while it is pulled

  /** Where value f of person p lies, in values from the start. */
  const place = (p, f, a) => (a ? f * N + p : p * FIELDS + f);
  const needed = (p, f) => (question ? p === WHO : f === 1);
  const lines = () => { const all = new Set(); for (let p = 0; p < N; p++) for (let f = 0; f < FIELDS; f++) if (needed(p, f)) all.add(Math.floor(place(p, f, Math.round(apart)) / LINE)); return all; };
  const spot = (k) => [LEFT + (k % LINE) * CELL, TOP + Math.floor(k / LINE) * PITCH];
  const now = (p, f) => { const [a, b] = [spot(place(p, f, 0)), spot(place(p, f, 1))]; return [a[0] + (b[0] - a[0]) * apart, a[1] + (b[1] - a[1]) * apart]; };
  const grip = () => { const [x, y] = now(N - 1, 1); return [x + CELL / 2, y - 8]; };

  const svg = stage.svg(W, H, 'Name, age, town and points of eight people in the memory, in four lines of eight values'), g = svg.group();
  stage.drawn(() => {
    if (!stage.held) apart = Math.round(apart); // it ends in one of the two orders
    g.clear();
    const got = lines();
    // The names of the lines are left out while values pass over them.
    for (let l = 0; l < 4; l++) {
      const y = TOP + l * PITCH, on = got.has(l);
      g.add('rect', { x: LEFT - 5, y: y - 4, width: LINE * CELL + 10, height: HIGH + 8, rx: 8, class: on ? 'c bold' : 'f', style: on ? null : 'stroke-opacity:.5' });
      if (apart === 0 || apart === 1) g.add('text', { x: LEFT, y: y - 9, class: on ? 'c strong' : '' }, `line ${l + 1}${on ? ': fetched' : ''}`);
    }
    for (const f of [0, 2, 3, 1]) for (let p = 0; p < N; p++) {
      const [x, y] = now(p, f), on = needed(p, f);
      if (f === 1) g.add('rect', { x: x + 1.5, y, width: CELL - 3, height: HIGH, rx: 5, style: 'fill:var(--card);stroke:none' });
      g.add('rect', { x: x + 1.5, y, width: CELL - 3, height: HIGH, rx: 5, class: on ? `${C[f]} area bold` : `${C[f]}`, style: on ? null : 'stroke-opacity:.45' });
      g.add('text', { x: x + CELL / 2, y: y + 19, class: 'middle', style: `${INK};font-size:12.5px${on ? ';font-weight:600' : ';fill:var(--muted)'}` }, PEOPLE[p][f]);
    }
    const [x, y] = grip();
    g.add('circle', { cx: x, cy: y, r: 14, class: 'b halo' });
    g.add('circle', { cx: x, cy: y, r: 8, class: 'b grip' });
  });
  const [from, to] = [0, 1].map((a) => { const [x, y] = spot(place(N - 1, 1, a)); return [x + CELL / 2, y - 8]; });
  const set = (v) => { apart = limit(v, 0, 1); };
  stage.handle({
    at: grip,
    to: (x, y) => set(((x - from[0]) * (to[0] - from[0]) + (y - from[1]) * (to[1] - from[1])) / ((to[0] - from[0]) ** 2 + (to[1] - from[1]) ** 2)),
    axes: [{ label: 'Ages pulled out of the records', min: 0, max: 1, step: 1, get: () => Math.round(apart), set, say: (v) => (v ? 'each field by itself' : 'person by person') }],
  });
  stage.numbers(() => `Values used **${question ? FIELDS : N}** | [c:lines fetched] **${lines().size}**`);
  stage.choice({ label: 'What is read', options: ['All ages', 'All about Chen'], get: () => question, set: (v) => { question = v; } });
  const go = (a, q) => () => { [apart, question] = [a, q]; stage.update(); };
  const still = (a, q) => () => !stage.held && apart === a && question === q;
  return { checks: { ages: still(1, 0), person: still(1, 1), back: still(0, 1) }, solve: { ages: go(1, 0), person: go(1, 1), back: go(0, 1) } };
});
