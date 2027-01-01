// One list with two names, each with a type. A finger puts animals in by either name: as a list of animals it takes a cat, and then the dogs are asked to bark.
visual('programming-type-stand-in', (stage) => {
  const W = 360, H = 306, DOORS = [[6, 170], [184, 170]], TOP = 48, DEEP = 52, BOX = 132, SPOT = (i) => 42 + i * 69, TRAY = [[120, 264], [240, 264]];
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:13px;white-space:pre';
  let mode = 0, list, pull, line, tone, barked, refused; // mode 0: animals is a list[Animal], 1: a Sequence[Animal]. list: 0 for a dog, 1 for a cat
  const start = () => { [list, pull, line, tone, barked, refused] = [[0, 0], null, 'two dogs in one list', '', false, null]; };
  start();
  const over = (x, y) => (y > TOP - 20 && y < TOP + DEEP + 34 ? (x < W / 2 ? 0 : 1) : -1);
  function put(kind, door) {
    if (door < 0) return;
    const call = `${door ? 'animals' : 'dogs'}.append(${kind ? 'Cat()' : 'Dog()'})`;
    barked = false;
    refused = null;
    if ((door && mode) || (!door && kind)) { [line, tone, refused] = [`refused: ${call}`, 'c', `${door}${kind}`]; return; }
    if (list.length > 4) { [line, tone] = ['The list is full. Start again.', '']; return; }
    list.push(kind);
    [line, tone] = [call, 'd'];
  }
  function face(x, y, kind, size = 1) {
    const c = kind ? 'b' : 'a', fill = 'fill:color-mix(in srgb, var(--c) 38%, var(--card))';
    const g = shapes.add('g', { transform: `translate(${x} ${y}) scale(${size})`, class: c });
    const add = (tag, attributes) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attributes)) e.setAttribute(k, v); g.append(e); };
    if (kind) add('path', { d: 'M-15 -7L-14 -23L-3 -14ZM15 -7L14 -23L3 -14Z', class: `${c} bold`, style: fill });
    add('circle', { cx: 0, cy: 0, r: 16, class: `${c} bold`, style: fill });
    if (!kind) add('path', { d: 'M-12 -12C-24 -12 -23 6 -17 9C-13 6 -12 0 -10 -6ZM12 -12C24 -12 23 6 17 9C13 6 12 0 10 -6Z', class: `${c} bold`, style: fill });
    for (const s of [-6, 6]) add('circle', { cx: s, cy: -3, r: 2, style: 'fill:var(--text);stroke:none' });
    add('path', { d: 'M-3 4H3L0 7Z', style: 'fill:var(--text);stroke:none' });
    if (kind) add('path', { d: 'M8 5L20 3M8 8L19 10M-8 5L-20 3M-8 8L-19 10', class: c });
  }
  const svg = stage.svg(W, H, 'A list of animals with two names, dogs and animals, and a dog and a cat that can be put in'), shapes = svg.group();
  stage.drawn(() => {
    if (pull && !stage.held) { put(pull.kind, over(pull.x, pull.y)); pull = null; }
    shapes.clear();
    const aim = pull ? over(pull.x, pull.y) : -1;
    shapes.add('text', { x: 6, y: 15, style: MONO }, `animals: ${mode ? 'Sequence' : 'list'}[Animal] = dogs`);
    shapes.add('text', { x: 6, y: 34, class: mode ? 'd' : 'c' }, mode ? 'The checker lets this line pass.' : 'The checker refuses this line. What if it didn\'t?');
    DOORS.forEach(([x, w], i) => {
      const shut = i && mode, c = i ? 'b' : 'a';
      shapes.add('rect', { x, y: TOP, width: w, height: DEEP, rx: 12, class: aim === i ? 'e heavy' : `${c} bold ${shut ? 'dashed' : 'area'}` });
      shapes.add('text', { x: x + w / 2, y: TOP + 22, class: 'middle', style: `${MONO};font-size:15px;font-weight:700` }, i ? 'animals' : 'dogs');
      shapes.add('text', { x: x + w / 2, y: TOP + 41, class: 'middle', style: MONO }, i ? `${mode ? 'Sequence' : 'list'}[Animal]` : 'list[Dog]');
      shapes.arrow(`${c} bold`).to(x + w / 2, TOP + DEEP, x + w / 2, BOX - 2);
    });
    shapes.add('rect', { x: 6, y: BOX, width: 348, height: 74, rx: 14, class: 'f bold', style: 'fill:var(--tile)' });
    const cat = list.indexOf(1), upTo = barked ? (cat < 0 ? list.length : cat + 1) : 0;
    list.forEach((kind, i) => {
      face(SPOT(i), BOX + 32, kind);
      if (i < upTo) shapes.add('text', { x: SPOT(i), y: BOX + 66, class: `${kind ? 'c' : 'd'} middle`, style: 'font-weight:600' }, kind ? 'no bark' : 'woof');
    });
    shapes.add('text', { x: W / 2, y: 227, class: `${tone} middle`, style: `${MONO};${tone ? 'fill:var(--c);font-weight:600' : ''}` }, line);
    TRAY.forEach(([x, y], k) => {
      if (pull?.kind === k) return;
      face(x, y, k);
      shapes.add('text', { x, y: y + 34, class: 'middle' }, k ? 'a cat' : 'a dog');
    });
    if (pull) face(pull.x, pull.y, pull.kind, 1.15);
  });
  [0, 1].forEach((kind) => stage.handle({
    at: () => (pull?.kind === kind ? [pull.x, pull.y] : TRAY[kind]),
    to: (x, y) => { if (!pull || pull.kind === kind) pull = { kind, x: limit(x, 24, W - 24), y: limit(y, 24, H - 30) }; },
    axes: [{ label: `Put a ${kind ? 'cat' : 'dog'} in: 1 by the name dogs, 2 by the name animals`, min: 0, max: 2, step: 1, get: () => 0, set: (v) => put(kind, Math.round(v) - 1) }],
  }));
  function bark() {
    barked = true;
    refused = null;
    [line, tone] = list.includes(1) ? ['AttributeError: no bark', 'c'] : ['for d in dogs: d.bark()', 'd'];
  }
  stage.buttons([['All dogs: bark', bark], ['Start again', start]]);
  stage.choice({ label: 'The type of animals', options: ['`list[Animal]`', '`Sequence[Animal]`'], get: () => mode, set: (v) => { mode = v; start(); } });
  const drop = (film, kind, door) => film.move(TRAY[kind], [DOORS[door][0] + 85, TOP + 26], 1.1);
  return {
    checks: { dogs: () => !stage.held && refused === '01', bark: () => !stage.held && barked && !mode && list.includes(1), look: () => !stage.held && mode === 1 && refused === '11' },
    solve: {
      dogs: () => { mode = 0; start(); put(1, 0); stage.update(); },
      bark: () => { mode = 0; start(); put(1, 1); bark(); stage.update(); },
      look: () => { mode = 1; start(); put(1, 1); stage.update(); },
    },
    film: {
      dogs: async (film) => { await drop(film, 1, 0); await film.wait(0.5); },
      bark: async (film) => { await drop(film, 1, 1); await film.press('All dogs: bark', 0.8); },
      // A film that leaves out the task before shows here how the cat gets in.
      look: async (film) => { if (!list.includes(1)) { await drop(film, 1, 1); await film.press('All dogs: bark', 0.9); } await film.press('Sequence[Animal]', 0.5); await drop(film, 1, 1); await film.wait(0.5); },
    },
  };
});
