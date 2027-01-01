// A short sound and a list of echoes. A finger pulls two of the echoes, each with its delay and its strength, and below all the copies are added up.
visual('programming-sound-echo', (stage) => {
  const W = 360, H = 322, L = 12, N = 24, S = 14, X = (n) => L + n * S, LIST = 168, UP = 64, LOW = 300, K = 10.5;
  const SOUNDS = [{ name: 'A clap', list: [6, 3, 1] }, { name: 'A word', list: [2, 4, 4, 1, 3, 2] }], ROOM = [[5, 0.5], [14, 0.25]];
  const echoes = [[3, 0.75], [17, 0.5]]; // after how many steps, and how strong
  let which = 0;
  const sound = () => SOUNDS[which].list;
  /** The sound and its copies, one list of N numbers for each. */
  const copies = (list = echoes) => [[0, 1], ...list].map(([late, strong]) => Array.from({ length: N }, (_, n) => (sound()[n - late] ?? 0) * strong));
  const sum = (list = echoes) => copies(list).reduce((a, b) => a.map((v, n) => v + b[n]));
  const svg = stage.svg(W, H, 'Above a short sound in bars, in the middle a list of echoes as sticks, and below all copies of the sound added up');
  const COLORS = ['a', 'b', 'd'];
  svg.add('text', { x: L, y: 14, class: 'a' }, 'the sound alone');
  svg.add('path', { d: `M${L} 76H${X(N)}`, class: 'axis' });
  const dry = svg.group();
  svg.add('text', { x: L + 118, y: 92 }, 'the list: when, and how strong');
  svg.add('path', { d: `M${L} ${LIST}H${X(N)}`, class: 'axis' });
  for (let n = 0; n < N; n++) svg.add('path', { d: `M${X(n + 0.5)} ${LIST}v3`, class: 'axis' });
  for (const n of [0, 5, 10, 15, 20]) svg.add('text', { x: X(n + 0.5), y: LIST + 17, class: 'middle' }, n);
  svg.add('path', { d: `M${X(0.5)} ${LIST - UP}H${X(N)}M${X(0.5)} ${LIST - UP / 2}H${X(N)}`, class: 'grid' });
  const sticks = COLORS.map((c, i) => [svg.add('path', { class: `${c} heavy` }), svg.add('circle', { r: i ? 14 : 0, class: `${c} halo` }), svg.add('circle', { r: i ? 8 : 5, class: `${c} ${i ? 'grip' : 'dot'}` })]);
  svg.add('text', { x: L, y: 210 }, 'added up');
  svg.add('text', { x: X(N), y: 210, class: 'end c' }, 'dashed: another room');
  svg.add('path', { d: `M${L} ${LOW}H${X(N)}`, class: 'axis' });
  svg.add('text', { x: X(N), y: LOW + 17, class: 'end' }, 'time, in steps');
  const wet = svg.group(), goal = svg.add('path', { class: 'c bold dashed' });
  const at = (i) => [X(echoes[i][0] + 0.5), LIST - echoes[i][1] * UP];
  function draw() {
    dry.clear();
    sound().forEach((v, n) => dry.add('rect', { x: X(n) + 1, y: 76 - v * 9, width: S - 2, height: v * 9, rx: 2, class: 'a solid plain' }));
    [[0, 1], ...echoes].forEach(([n, v], i) => {
      const [x, y] = [X(n + 0.5), LIST - v * UP];
      svg.set(sticks[i][0], { d: `M${x} ${LIST}V${y}` });
      for (const e of sticks[i].slice(1)) svg.set(e, { cx: x, cy: y });
    });
    wet.clear();
    const high = Array(N).fill(0);
    copies().forEach((list, i) => list.forEach((v, n) => {
      if (!v) return;
      high[n] += v;
      wet.add('rect', { x: X(n) + 1, y: LOW - high[n] * K, width: S - 2, height: v * K, rx: 1.5, class: `${COLORS[i]} solid`, style: 'stroke:var(--card);stroke-width:1' });
    }));
    svg.set(goal, { d: `M${L} ${LOW}${sum(ROOM).map((v, n) => `V${(LOW - v * K).toFixed(1)}H${X(n + 1)}`).join('')}V${LOW}` });
  }
  stage.drawn(draw);
  // The first echo stays left of the second, so that a finger always finds both.
  const RANGE = [[1, 9], [14, 21]], setLate = (i) => (v) => { echoes[i][0] = limit(Math.round(v), ...RANGE[i]); }, setStrong = (i) => (v) => { echoes[i][1] = limit(snap(v, 0.25), 0.25, 1); };
  for (const i of [0, 1]) {
    const name = ['first', 'second'][i];
    stage.handle({
      at: () => at(i), to: (x, y) => { setLate(i)((x - L) / S - 0.5); setStrong(i)((LIST - y) / UP); },
      axes: [{ label: `The ${name} echo comes after`, min: RANGE[i][0], max: RANGE[i][1], step: 1, get: () => echoes[i][0], set: setLate(i), say: (v) => `${v} steps` }, { label: `How strong the ${name} echo is`, min: 0.25, max: 1, step: 0.25, get: () => echoes[i][1], set: setStrong(i) }],
    });
  }
  stage.numbers(() => `[a:at 0: 1] | ${echoes.map(([n, v], i) => `[${COLORS[i + 1]}:at ${n}: ${say(v)}]`).join(' | ')}`);
  stage.choice({ label: 'The sound', options: SOUNDS.map((s) => s.name), get: () => which, set: (i) => { which = i; } });
  const put = (a, b, w) => () => { echoes[0] = [...a]; echoes[1] = [...b]; which = w; stage.update(); }, like = () => echoes.every(([n, v], i) => n === ROOM[i][0] && v === ROOM[i][1]);
  return {
    checks: { half: () => !stage.held && echoes[0][1] === 0.5 && echoes[0][0] >= 7, room: () => !stage.held && like(), word: () => !stage.held && which === 1 && like() },
    solve: { half: put([8, 0.5], [17, 0.5], 0), room: put(...ROOM, 0), word: put(...ROOM, 1) },
    test: { sum, copies, put, ROOM },
  };
});
