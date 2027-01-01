// The most frequent ones (Misra and Gries): three drawers for letters that arrive in any order. When a letter finds no drawer, it is thrown out
// together with one from each drawer. Everything that ever came is still to be seen here: in a drawer, or in a group of four different letters.
visual('programming-maybe-frequent', (stage) => {
  const W = 360, H = 330, KEYS = 271, TOP = 24, BASE = 250, DRAWERS = 3, MOST = 76, LETTERS = 'ABCDEF', COLOR = ['a', 'b', 'c', 'd', 'e', 'f'];
  const SHARE = [0.42, 0.2, 0.12, 0.1, 0.09, 0.07]; // of the stream, invented
  const chance = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const next = chance(5), stream = Array.from({ length: MOST }, () => { let r = next(); const i = SHARE.findIndex((p) => (r -= p) < 0); return i < 0 ? 5 : i; });
  let drawers = [null, null, null], groups = [], came = 0, flowed = 0; // a drawer is { letter, count }
  function take(letter) {
    if (came >= MOST) return;
    came++;
    const own = drawers.find((d) => d?.letter === letter), free = drawers.indexOf(null);
    if (own) own.count++;
    else if (free >= 0) drawers[free] = { letter, count: 1 };
    else {
      groups.push([letter, ...drawers.map((d) => d.letter)]);
      drawers = drawers.map((d) => (d.count > 1 ? { ...d, count: d.count - 1 } : null));
    }
  }
  const inside = (letter) => drawers.find((d) => d?.letter === letter)?.count ?? 0, really = (letter) => inside(letter) + groups.filter((g) => g.includes(letter)).length;
  const svg = stage.svg(W, H, 'Three drawers with letters piled up in them, beside them the groups of four letters that were thrown out, and six keys'), shapes = svg.group();
  const INK = 'stroke:none;fill:var(--text);font-weight:600';
  stage.drawn(() => {
    shapes.clear();
    shapes.add('text', { x: 57, y: 12, class: 'middle' }, '3 drawers');
    shapes.add('text', { x: 240, y: 12, class: 'middle' }, groups.length ? 'thrown out, four at a time' : 'nothing thrown out yet');
    const most = Math.max(1, ...drawers.map((d) => d?.count ?? 0)), h = Math.min(18, (BASE - TOP - 2) / most);
    const tile = (x, y, w, tall, letter) => {
      shapes.add('rect', { x: x + 0.7, y: y + 0.7, width: w - 1.4, height: tall - 1.4, rx: 4, class: `${COLOR[letter]} area` });
      if (tall > 12) shapes.add('text', { x: x + w / 2, y: y + tall / 2 + 4.5, class: 'middle', style: INK }, LETTERS[letter]);
    };
    for (let k = 0; k < DRAWERS; k++) {
      const x = 4 + k * 37, d = drawers[k];
      shapes.add('path', { d: `M${x} ${TOP - 2}V${BASE + 3}H${x + 33}V${TOP - 2}`, class: 'f bold' });
      for (let n = 0; n < (d?.count ?? 0); n++) tile(x + 3, BASE - (n + 1) * h, 27, h, d.letter);
    }
    groups.forEach((g, i) => { const x = 128 + (i % 10) * 23, y = TOP + 2 + Math.floor(i / 10) * 84; g.forEach((letter, n) => tile(x, y + n * 18.5, 20, 18.5, letter)); });
    COLOR.forEach((c, i) => {
      shapes.add('rect', { x: i * 60 + 3, y: KEYS + 2, width: 54, height: 55, rx: 14, class: `${c} area bold` });
      shapes.add('text', { x: i * 60 + 30, y: KEYS + 35, class: 'middle', style: `${INK};font-size:17px` }, LETTERS[i]);
    });
  });
  const label = (i) => `One ${LETTERS[i]} comes`;
  [...LETTERS].forEach((_, i) => {
    const b = Object.assign(make('button'), { type: 'button' });
    b.style.cssText = `position:absolute;padding:0;margin:0;min-height:0;border:0;background:none;border-radius:14px;left:${i * 60 / W * 100}%;top:${KEYS / H * 100}%;width:${60 / W * 100}%;height:${59 / H * 100}%`;
    b.setAttribute('aria-label', label(i));
    press(b, () => { take(i); stage.update(); });
    stage.box.append(b);
  });
  stage.numbers(() => `${came} ${came === 1 ? 'letter' : 'letters'} came${came >= MOST ? ', and no more fit here' : ''} | [a:A: really ${really(0)}, in its drawer ${inside(0)}] | [b:B: really ${really(1)}, in its drawer ${inside(1)}]`);
  const clear = () => { [drawers, groups, came, flowed] = [[null, null, null], [], 0, 0]; }, ten = () => { for (let k = 0; k < 10; k++) { const at = flowed; take(stream[at % MOST]); flowed++; } };
  stage.buttons([['Ten from the stream', ten], ['Start again', clear]]);
  const PUSH = [0, 0, 0, 1, 2, 3, 1, 2, 3, 1, 2, 3];
  const all = (list) => () => { clear(); list.forEach(take); stage.update(); };
  const flow = (times) => () => { clear(); for (let k = 0; k < times; k++) ten(); stage.update(); }; // after 30 letters F has a drawer, and came once
  const film = (list) => async (film) => { if (came) await film.press('Start again', 0.1); for (const i of list) await film.press(label(i), 0); };
  return {
    checks: {
      stream: () => came >= 40 && really(0) * (DRAWERS + 1) > came && inside(0) > 0,
      push: () => really(0) >= 3 && inside(0) === 0,
      once: () => came >= 10 && drawers.some((d) => d && really(d.letter) === 1),
    },
    solve: { stream: flow(4), push: all(PUSH), once: flow(3) },
    film: { stream: async (film) => { for (let k = 0; k < 4; k++) await film.press('Ten from the stream', 0.4); }, push: film(PUSH), once: async (film) => { if (came) await film.press('Start again', 0.1); for (let k = 0; k < 3; k++) await film.press('Ten from the stream', 0.3); } },
  };
});
