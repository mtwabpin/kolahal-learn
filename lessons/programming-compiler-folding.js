// Work done before the start: a line of code as small steps. A tap works a step out and carries its result to where it is used, and a pull takes a step away that nobody needs.
visual('programming-compiler-folding', (stage) => {
  const W = 360, TALL = 46, H = 7 * TALL + 4, GRIP = 24, OFF = 90, INK = 'stroke:none;fill:var(--text)';
  const MONO = `font-family:var(--mono);font-variant-ligatures:none;white-space:pre;${INK};font-size:17px`;
  // A step: what it is called, and two values with a sign between them, or one value. `input` and `print` do something outside of the program.
  const START = [
    { name: 'h', a: 'int(input())', outside: true }, { name: 'a', a: 60, op: '*', b: 60 }, { name: 'b', a: 'a', op: '*', b: 'h' }, { name: 't', a: 15, op: '+', b: 'b' },
    { name: 'm', a: 60, op: '*', b: 'h' }, { name: 's', a: 'm', op: '*', b: 60 }, { name: null, a: 't', outside: true },
  ];
  let steps, known, pull = null, note = ''; // known: whether h is always 2. pull: { step, x }
  const fresh = () => { steps = START.map((s) => ({ ...s })); known = false; note = ''; pull = null; };
  fresh();
  const number = (v) => typeof v === 'number';
  const users = (s) => steps.filter((o) => o !== s && (o.a === s.name || o.b === s.name));
  /** The value of a step that has only numbers on its right side. */
  const value = (s) => (!number(s.a) ? null : !s.op ? s.a : !number(s.b) ? null : s.op === '*' ? s.a * s.b : s.a + s.b);
  const ready = (s) => s.name !== null && value(s) !== null && (!!s.op || users(s).length > 0);
  /** Folding: the result takes the place of the step, and of its name wherever that is used. */
  function fold(s) {
    if (!ready(s)) { note = s.name === null ? 'This line shows the result' : value(s) === null ? `${!s.op ? s.name : number(s.a) ? s.b : s.a} isn't known yet` : ''; return; }
    const v = value(s), to = users(s).map((u) => u.name ?? 'print');
    for (const u of users(s)) { if (u.a === s.name) u.a = v; if (u.b === s.name) u.b = v; }
    Object.assign(s, { a: v, op: undefined, b: undefined });
    note = `**${v}** put into ${to.join(' and ') || s.name}`;
  }
  /** Dead code: a step may go when nobody uses it, and when it does nothing outside. */
  function remove(s) {
    const by = users(s);
    if (by.length) { note = `[c:${by.map((u) => u.name ?? 'print').join(' and ')} still needs ${s.name}]`; return; }
    if (s.outside) { note = s.name === null ? '[c:This is what the program is for]' : '[c:It waits for somebody: that has to stay]'; return; }
    note = `${s.name} is gone`;
    steps.splice(steps.indexOf(s), 1);
  }
  const write = (s) => (s.name === null ? `print(${s.a})` : `${s.name} = ${s.a}${s.op ? ` ${s.op} ${s.b}` : ''}`);

  const svg = stage.svg(W, H, 'The steps of a program, one below the other, each with who uses its result');
  stage.view.root.setAttribute('role', 'group');
  const g = svg.group(), Y = (i) => 2 + i * TALL + TALL / 2;
  const keys = START.map((_, i) => {
    const e = svg.add('rect', { x: 50, y: Y(i) - 20, width: 306, height: 40, rx: 9, class: 'plain', role: 'button', tabindex: 0, style: 'pointer-events:all;cursor:pointer' });
    e.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); fold(steps[i]); stage.update(); } });
    return e;
  });
  stage.tap((x, y) => { const s = steps[Math.floor((y - 2) / TALL)]; if (s && x > 46) { fold(s); stage.update(); } });
  function draw() {
    if (pull && !stage.held) { const { step, x } = pull; pull = null; if (x > OFF && steps.includes(step)) remove(step); }
    g.clear();
    steps.forEach((s, i) => {
      const dx = pull?.step === s ? pull.x : 0, y = Y(i), by = users(s), dead = s.name !== null && !by.length && !s.outside, now = ready(s);
      const box = g.group({ transform: `translate(${round(dx, 1)} 0)`, style: dx ? `opacity:${round(1 - Math.min(dx, 200) / 320, 2)}` : null });
      box.add('rect', { x: 4, y: y - 20, width: 352, height: 40, rx: 9, class: dead ? 'c dashed' : now ? 'e area bold' : 'f area plain', style: dead ? null : `fill-opacity:${now ? 0.18 : 0.1}` });
      box.add('circle', { cx: GRIP, cy: y, r: 13, class: 'e halo' });
      box.add('circle', { cx: GRIP, cy: y, r: 7, class: 'e grip' });
      box.add('text', { x: 54, y: y + 6, style: MONO }, write(s));
      box.add('text', { x: 346, y: y + 5, class: `end ${dead ? 'c' : ''}` }, s.name === null ? 'shows it' : dead ? 'used by nobody' : by.length ? `used by ${by.map((u) => u.name ?? 'print').join(', ')}` : 'asks for h');
    });
    keys.forEach((k, i) => { svg.show(k, i < steps.length); if (steps[i]) svg.set(k, { 'aria-label': `${write(steps[i])}. Work it out` }); });
  }
  stage.drawn(draw);
  const grips = START.map((_, i) => stage.handle({
    at: () => [GRIP + (pull && pull.step === steps[i] ? pull.x : 0), Y(i)], way: 'sideways', to: (x) => { if (steps[i]) pull = { step: pull?.step ?? steps[i], x: limit(x - GRIP, 0, 300) }; },
    axes: [{ label: `Take away line ${i + 1}`, min: 0, max: 1, step: 1, get: () => 0, set: (v) => { if (v && steps[i]) remove(steps[i]); }, say: () => (steps[i] ? write(steps[i]) : '') }],
  }));
  const show = () => grips.forEach((p, i) => p.show(i < steps.length));
  stage.again.push(show);
  show();
  stage.numbers(() => `Steps in each run: **${steps.length}** | ${note || 'tap a line, or pull it off'}`);
  function know(v) {
    if (!v) { fresh(); return; }
    if (known) return;
    known = true;
    note = 'h is known before the start';
    const h = steps.find((s) => s.name === 'h');
    if (h) Object.assign(h, { a: 2, outside: false });
  }
  stage.choice({ label: 'What h is', options: ['h is typed in', 'h is always 2'], get: () => (known ? 1 : 0), set: know });
  stage.buttons([['Start again', fresh]]);
  const find = (name) => steps.find((s) => s.name === name), gone = (name) => !find(name);
  const LISTS = { dead: ['-s', '-m'], fold: ['a', '-a'], known: ['h', 'b', 't'] };
  const act = (list) => { for (const what of list) if (what[0] === '-') remove(find(what[1])); else fold(find(what)); };
  const solve = (upTo) => () => { fresh(); for (const k of ['dead', 'fold', 'known'].slice(0, upTo)) { if (k === 'known') know(1); act(LISTS[k]); } stage.update(); };
  const filmed = (k) => async (film) => {
    if (k === 'known') await film.press('h is always 2', 0.5);
    for (const what of LISTS[k]) {
      const y = Y(steps.indexOf(find(what.at(-1))));
      if (what[0] === '-') await film.move([GRIP, y], [GRIP + 170, y], 0.8); else await film.tap(150, y);
    }
    await film.wait(0.5);
  };
  return {
    checks: { dead: () => !pull && gone('m') && gone('s'), fold: () => !pull && gone('a') && find('b')?.a === 3600 || steps.length === 1, known: () => !pull && known && steps.at(-1).a === 7215 },
    solve: { dead: solve(1), fold: solve(2), known: solve(3) },
    film: { dead: filmed('dead'), fold: filmed('fold'), known: filmed('known') },
  };
});
