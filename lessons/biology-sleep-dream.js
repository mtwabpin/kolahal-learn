// What a dream is, and what isn't known. The sleeper lies in a laboratory; a tap on the night wakes them. Whether they tell of a dream is drawn by chance, with
// the shares that reviews of such awakenings give: about 4 in 5 out of REM sleep, a little under half out of the rest. The tally is kept beside the bed.
visual('biology-sleep-dream', (stage) => {
  const W = 360, H = 300;
  const NIGHT = [[0, 5], [1, 10], [2, 25], [3, 40], [2, 10], [4, 8], [2, 30], [3, 30], [2, 12], [4, 18], [2, 35], [3, 12], [2, 18], [4, 25], [1, 5], [2, 45], [3, 5], [4, 32], [2, 40], [2, 20], [4, 35], [2, 20]];
  const MINUTES = NIGHT.reduce((s, [, m]) => s + m, 0), SHARE = [0, 0.43, 0.43, 0.43, 0.82]; // share that tells of a dream, by stage
  const pieces = NIGHT.reduce((list, [s, m]) => [...list, { s, from: list.length ? list[list.length - 1].to : 0, to: (list.length ? list[list.length - 1].to : 0) + m }], []);
  const stageAt = (m) => pieces.find((p) => m < p.to) ?? pieces[pieces.length - 1];
  let seed = 3, woken = [], last = null;
  const chance = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const told = (kind) => woken.filter((w) => w.rem === kind && w.dream).length;
  const tried = (kind) => woken.filter((w) => w.rem === kind).length;

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'A sleeper in a laboratory, the night as a band to tap on, and a tally of what was told');
  const ink = 'fill:var(--text)';
  const X = (m) => 16 + m / MINUTES * 328, TOP = 212, TALL = 26;
  // Bed and sleeper.
  svg.add('rect', { x: 18, y: 96, width: 200, height: 54, rx: 9, class: 'f area' });
  svg.add('path', { d: 'M18 150v16M212 150v16', class: 'f bold' });
  svg.add('rect', { x: 26, y: 86, width: 58, height: 30, rx: 9, class: 'f', style: 'fill:var(--card)' });
  svg.add('circle', { cx: 74, cy: 92, r: 15, style: 'fill:#d8a87c;stroke:var(--text);stroke-width:1.4' });
  svg.add('path', { d: 'M68 90q4 3 8 0', class: 'f' });
  svg.add('path', { d: 'M92 106q36 -14 62 0q28 12 62 0v38H92Z', class: 'a area' });
  // Wires to the recorder.
  svg.add('path', { d: 'M86 84q30 -34 76 -30', class: 'd' });
  svg.add('path', { d: 'M162 54h-4v-8h4Z', class: 'd solid' });
  svg.add('rect', { x: 166, y: 22, width: 178, height: 60, rx: 9, class: 'd area' });
  const trace = svg.add('path', { class: 'd bold' });
  const word = svg.add('text', { x: 255, y: 96, class: 'middle strong', style: ink });
  // The tally.
  const rows = [['out of REM sleep', 'c', 1], ['out of other sleep', 'a', 0]];
  const tally = svg.group();
  // The night, to tap on.
  svg.add('text', { x: 16, y: TOP - 8, style: ink }, 'tap the night: the sleeper is woken there');
  for (const p of pieces) svg.add('rect', { x: X(p.from), y: TOP, width: X(p.to) - X(p.from), height: TALL, class: p.s === 4 ? 'c solid' : p.s === 0 ? 'f' : 'a plain', style: p.s === 4 ? '' : `fill:var(--c);fill-opacity:${[0.1, 0.22, 0.32, 0.5, 1][p.s]}` });
  svg.add('text', { x: 16, y: TOP + TALL + 18 }, 'evening');
  svg.add('text', { x: 344, y: TOP + TALL + 18, class: 'end' }, 'morning');
  svg.add('text', { x: 180, y: TOP + TALL + 18, class: 'c middle' }, 'red is REM sleep');
  const spots = svg.group(), pin = svg.add('path', { class: 'e bold' });

  function draw() {
    const s = last ? last.stage : 3, awake = Boolean(last);
    let d = '';
    const [hz, tall] = awake ? [12, 6] : [[0, 0], [6, 8], [7, 9], [1.6, 20], [13, 6]][s];
    for (let k = 0; k <= 130; k++) { const x = 176 + k / 130 * 158, t = k / 130 * 2; d += `${k ? 'L' : 'M'}${x.toFixed(1)} ${(52 - Math.sin(t * hz * TAU) * tall).toFixed(1)}`; }
    svg.set(trace, { d });
    svg.set(word, {}, last ? (last.dream ? 'tells of a dream' : 'tells of no dream') : 'asleep');
    tally.clear();
    rows.forEach(([name, color, kind], i) => {
      const y = 126 + i * 34;
      tally.add('text', { x: 232, y, class: `${color} strong` }, name);
      tally.add('text', { x: 232, y: y + 16, class: 'strong', style: ink }, `${told(kind)} of ${tried(kind)}${tried(kind) ? ` (${Math.round(told(kind) / tried(kind) * 100)}%)` : ''}`);
    });
    spots.clear();
    for (const w of woken) spots.add('circle', { cx: X(w.at), cy: TOP + TALL / 2, r: 4, class: w.dream ? 'd dot' : 'f dot', style: w.dream ? '' : 'fill:var(--card);stroke:var(--text);stroke-width:2' });
    svg.show(pin, Boolean(last));
    if (last) svg.set(pin, { d: `M${X(last.at)} ${TOP - 6}v${TALL + 12}` });
  }
  stage.drawn(draw);
  stage.numbers(() => (last ? `Woken in **${['awake', 'light sleep', 'N2', 'deep sleep', 'REM sleep'][last.stage]}**: ${last.dream ? 'a dream is told' : 'no dream is told'}` : 'Tap the night to wake the sleeper'));
  stage.tap((x, y) => {
    if (y < TOP - 16 || y > TOP + TALL + 16) return;
    const at = limit(Math.round((x - 16) / 328 * MINUTES), 0, MINUTES - 1), s = stageAt(at).s;
    if (s === 0) return;
    last = { at, stage: s, dream: chance() < SHARE[s], rem: s === 4 ? 1 : 0 };
    woken = [...woken, last].slice(-40);
    stage.update();
  });
  stage.buttons([['Wake in REM sleep', () => pick(4)], ['Wake elsewhere', () => pick(2)], ['Start again', () => { woken = []; last = null; }]]);
  function pick(want) {
    const ours = pieces.filter((p) => (want === 4 ? p.s === 4 : p.s !== 4 && p.s !== 0));
    const p = ours[Math.floor(chance() * ours.length)], at = Math.round(p.from + chance() * (p.to - p.from - 1));
    last = { at, stage: p.s, dream: chance() < SHARE[p.s], rem: p.s === 4 ? 1 : 0 };
    woken = [...woken, last].slice(-40);
  }
  const many = (want, n) => () => { for (let k = 0; k < n; k++) pick(want); stage.update(); };
  return {
    checks: { rem: () => tried(1) >= 6, other: () => tried(0) >= 6, both: () => tried(1) >= 10 && tried(0) >= 10 },
    solve: {
      rem: many(4, 6), other: many(2, 6),
      // Chance decides each awakening, so it goes on until the two shares differ in the usual direction.
      both: () => { for (let k = 0; k < 40; k++) { for (let i = 0; i < 6; i++) { pick(4); pick(2); } if (told(1) / tried(1) > told(0) / tried(0)) break; } stage.update(); },
    },
    film: {
      rem: async (film) => { for (let k = 0; k < 4; k++) await film.press('Wake in REM sleep', 0.5); },
      other: async (film) => { for (let k = 0; k < 4; k++) await film.press('Wake elsewhere', 0.5); },
      // The tally is filled by hand until both kinds have enough, then a last pair is pressed to be seen.
      both: async (film) => {
        for (let k = 0; k < 40 && !(tried(1) >= 9 && tried(0) >= 9 && told(1) / tried(1) > told(0) / tried(0)); k++) { pick(4); pick(2); }
        stage.update();
        await film.press('Wake in REM sleep', 0.6);
        await film.press('Wake elsewhere', 0.6);
      },
    },
  };
});
