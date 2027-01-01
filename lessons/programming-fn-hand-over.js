// A function handed to another one: a finger puts it into the place for the key, and sorted calls it for each word. With brackets its result is handed over, and that can't be called.
visual('programming-fn-hand-over', (stage) => {
  const W = 360, H = 284, WORDS = ['pear', 'fig', 'banana', 'kiwi', 'plum'], SLOT = [241, 28], HOME = [[90, 92], [270, 92], [90, 151], [270, 151]];
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:14px;white-space:pre';
  const CARDS = [
    { name: 'len', about: 'the length', f: (w) => w.length },
    { name: 'last', about: 'the last letter', f: (w) => w.at(-1) },
    { name: 'lambda w: -len(w)', about: 'minus the length', f: (w) => -w.length },
    { name: 'len("fig")', about: 'called with "fig"', f: null },
  ];
  let key = null, pull = null;
  const shown = (v) => (typeof v === 'string' ? `"${v}"` : say(v));
  /** The words in the order sorted() gives: equal keys keep their order. */
  const order = () => {
    const f = key === null ? (w) => w : CARDS[key].f;
    return f ? [...WORDS].sort((a, b) => (f(a) < f(b) ? -1 : f(a) > f(b) ? 1 : 0)) : WORDS;
  };
  const inSlot = (x, y) => Math.abs(x - SLOT[0]) < 100 && y < 62, home = (i) => (key === i ? SLOT : HOME[i]);
  const put = (i, on) => { if (on) key = i; else if (key === i) key = null; };
  const svg = stage.svg(W, H, 'A call of sorted with an empty place for the key, four cards that fit there, and five words in order'), shapes = svg.group();
  stage.drawn(() => {
    if (pull && !stage.held) { put(pull.i, inSlot(pull.x, pull.y)); pull = null; }
    shapes.clear();
    const aim = pull && inSlot(pull.x, pull.y), broken = key === 3;
    shapes.add('text', { x: 4, y: 33, style: MONO }, 'sorted(words, key=');
    shapes.add('text', { x: 328, y: 33, style: MONO }, ')');
    if (key === null || aim || pull?.i === key) shapes.add('rect', { x: SLOT[0] - 82, y: SLOT[1] - 22, width: 164, height: 44, rx: 10, class: aim ? 'e heavy' : 'f dashed' });
    const first = CARDS.map((_, i) => i).sort((a, b) => (a === pull?.i) - (b === pull?.i));
    for (const i of first) {
      const held = pull?.i === i, [x, y] = held ? [pull.x, pull.y] : home(i), c = i === 3 ? 'b' : 'a';
      shapes.add('rect', { x: x - 79, y: y - 21, width: 158, height: 42, rx: 10, class: c, style: `fill:color-mix(in srgb, var(--c) ${held ? 40 : 22}%, var(--card));stroke-width:${held ? 3 : 1.5}` });
      shapes.add('text', { x, y: y - 2, class: 'middle', style: `${MONO};font-weight:700` }, CARDS[i].name);
      shapes.add('text', { x, y: y + 14, class: 'middle', style: 'font-size:13px;stroke:none;fill:var(--text)' }, CARDS[i].about);
    }
    order().forEach((w, i) => {
      const x = 36 + i * 72;
      shapes.add('rect', { x: x - 33, y: 192, width: 66, height: 34, rx: 9, class: broken ? 'f dashed' : 'd area' });
      shapes.add('text', { x, y: 214, class: 'middle', style: `${MONO};font-weight:600` }, w);
      if (key !== null && !broken) shapes.add('text', { x, y: 246, class: 'a middle', style: `${MONO};fill:var(--c);font-weight:700` }, shown(CARDS[key].f(w)));
    });
    shapes.add('text', { x: W / 2, y: 274, class: `${broken ? 'c' : ''} middle`, style: broken ? 'font-weight:600' : null }, broken ? 'TypeError: \'int\' object is not callable' : key === null ? 'without a key: by the alphabet' : 'what the key gives for each word, small to large');
  });
  CARDS.forEach((c, i) => stage.handle({
    at: () => (pull?.i === i ? [pull.x, pull.y] : home(i)),
    to: (x, y) => { if (!pull || pull.i === i) pull = { i, x: limit(x, 82, W - 82), y: limit(y, 24, 180) }; },
    axes: [{ label: `${c.name} as the key: 1 for yes`, min: 0, max: 1, step: 1, get: () => (key === i ? 1 : 0), set: (v) => put(i, v > 0.5), say: (v) => (v ? 'is the key' : 'not used') }],
  }));
  const set = (i) => () => { key = i; stage.update(); }, drag = (i) => async (film) => { await film.move(home(i), SLOT, 1); await film.wait(0.5); };
  return {
    checks: { length: () => !stage.held && key === 0, longest: () => !stage.held && key === 2, called: () => !stage.held && key === 3 },
    solve: { length: set(0), longest: set(2), called: set(3) },
    film: { length: drag(0), longest: drag(2), called: drag(3) },
  };
});
