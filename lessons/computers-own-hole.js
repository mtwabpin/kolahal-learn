// What an update closes: a program puts a name into eight places of memory. Version 1 never asks how long the name is, so a longer one runs on into what
// lies behind. Version 2 has one line more. A finger pulls the name longer.
visual('computers-own-hole', (stage) => {
  const TEXT = [...'MAXIMILIANROSE'], ROOM = 8, NEXT = [...'LOCKED'], MOST = ROOM + NEXT.length;
  let long = 3, version = 0, spilled = false; // spilled: this length has been seen to run over in version 1
  const refused = () => version === 1 && long > ROOM;
  /** What is in memory after the name has been written: 8 places for it, then the 6 that belong to something else. */
  const memory = () => Array.from({ length: MOST }, (_, i) => (!refused() && i < long ? [TEXT[i], 'name'] : i < ROOM ? ['', ''] : [NEXT[i - ROOM], 'own']));

  const svg = stage.svg(360, 318, 'A name above, the program in the middle, and below the memory: eight places for the name, and behind them six for the word LOCKED');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const S = 23, X0 = 12, Y1 = 30, Y3 = 220, strip = svg.group(), code = svg.group(), cells = svg.group();
  svg.add('text', { x: X0, y: 16, style: 'fill:var(--text)' }, 'A name comes in');
  const count = svg.add('text', { x: 348, y: 16, class: 'end strong' });
  svg.add('text', { x: X0, y: 205, style: 'fill:var(--text)' }, 'Memory');
  const cell = (g, i, y, letter, c, part) => {
    g.add('rect', { x: X0 + i * S + 1, y, width: S - 2, height: 32, rx: 5, class: c, style: mix(part) });
    if (letter) g.add('text', { x: X0 + (i + 0.5) * S, y: y + 22, class: 'middle strong', style: 'fill:var(--text);stroke:none' }, letter);
  };
  const arrows = [svg.arrow('f bold'), svg.arrow('f bold')];
  const grip = svg.group();
  grip.add('circle', { r: 14, class: 'e halo' });
  grip.add('circle', { r: 8, class: 'e grip' });
  const verdict = svg.add('text', { x: X0 + (ROOM + 3) * S, y: Y3 + 84, class: 'middle strong' });
  svg.add('path', { d: `M${X0 + 2} ${Y3 + 38}v6H${X0 + ROOM * S - 3}v-6`, class: 'a' });
  svg.add('text', { x: X0 + ROOM * S / 2, y: Y3 + 62, class: 'a middle' }, '8 places for the name');
  svg.add('path', { d: `M${X0 + ROOM * S + 3} ${Y3 + 38}v6H${X0 + MOST * S - 2}v-6`, class: 'd' });
  svg.add('text', { x: X0 + (ROOM + 3) * S, y: Y3 + 62, class: 'd middle' }, 'state of the door');
  const at = () => [X0 + long * S, Y1 + 50];
  function draw() {
    strip.clear();
    for (let i = 0; i < long; i++) cell(strip, i, Y1, TEXT[i], i < ROOM ? 'a' : 'c', 24);
    svg.set(count, {}, `${long} letters`);
    svg.set(grip.root, { transform: `translate(${at().join(' ')})` });
    strip.add('path', { d: `M${at()[0]} ${Y1 + 2}V${Y1 + 42}`, class: 'e bold' });
    // The program, as plain words.
    code.clear();
    code.add('rect', { x: 62, y: 103, width: 236, height: version ? 74 : 52, rx: 10, class: 'f', style: mix(10) });
    const line = (y, text, c, bold) => code.add('text', { x: 76, y, class: c, style: `font-family:var(--mono);${c ? '' : 'fill:var(--text);'}${bold ? 'font-weight:700' : ''}` }, text);
    line(123, '1  take the name');
    if (version) line(145, '2  longer than 8? refuse', refused() ? 'c' : 'd', true);
    line(version ? 167 : 145, `${version ? 3 : 2}  write it into memory`, refused() ? 'f' : '');
    arrows[0].to(44, 76, 44, 128);
    arrows[0].line.setAttribute('d', `M30 ${Y1 + 38}V118Q30 128 40 128H52`);
    arrows[0].head.setAttribute('d', 'M62 128l-10 -5v10Z');
    for (const s of [arrows[1].line, arrows[1].head]) s.style.display = refused() ? 'none' : '';
    if (!refused()) arrows[1].to(180, version ? 177 : 155, 180, Y3 - 4);
    cells.clear();
    memory().forEach(([letter, kind], i) => cell(cells, i, Y3, letter, kind === 'name' ? (i < ROOM ? 'a' : 'c') : i < ROOM ? 'f' : 'd', kind ? 24 : 5));
    if (refused()) cells.add('text', { x: 100, y: Y3 - 15, class: 'c', style: 'font-weight:600' }, 'nothing was written');
    const now = memory().slice(ROOM).map(([l]) => l).join(''), good = now === NEXT.join('');
    svg.set(verdict, { class: `${good ? 'd' : 'c'} middle strong` }, good ? 'LOCKED' : `${now} ?`);
    if (version === 0 && long > ROOM) spilled = true;
  }
  stage.drawn(draw);
  stage.numbers(() => (refused() ? 'Version 2 **refuses** this name' : long > ROOM ? `[c:${long - ROOM} ${long - ROOM === 1 ? 'letter' : 'letters'} too many], written over the next thing` : 'The name fits'));
  stage.handle({
    at, way: 'sideways', to: (x) => { long = limit(Math.round((x - X0) / S), 1, MOST); },
    axes: [{ label: 'Letters in the name', min: 1, max: MOST, step: 1, get: () => long, set: (v) => { long = Math.round(v); }, say: (v) => `${Math.round(v)} letters` }],
  });
  stage.choice({ label: 'Version of the program', options: ['Version 1', 'Version 2, updated'], get: () => version, set: (i) => { version = i; } });
  const put = (n, v) => () => { long = n; version = v; if (v) spilled = true; stage.update(); };
  return {
    checks: { fits: () => !stage.held && version === 0 && long === ROOM, over: () => !stage.held && version === 0 && long > ROOM, closed: () => !stage.held && spilled && refused() },
    solve: { fits: put(8, 0), over: put(11, 0), closed: put(11, 1) },
  };
});
