// The parts of a small computer on both sides of one bus. A finger pulls a value from the part that gives it to the part that takes it: that is one tick of the clock.
visual('computers-small-bus', (stage) => {
  const OPS = ['STOP', 'LOAD', 'ADD', 'SUB', 'STORE', 'JUMP', 'JUMPZ', 'CALL', 'RETURN'], PROGRAM = [0x15, 0x26, 0x47, 0, 0, 20, 22, 0], TEXT = (n) => (n > 143 ? `${n}` : n > 127 ? 'RETURN' : n > 15 ? `${OPS[n >> 4]} ${n & 15}` : 'STOP');
  let s, ticks, last, pull = null, aim = null, way = null, queue = [];
  // s: what is in each part. last: what the last tick did, in words. pull: { from, at } while a finger holds a value. aim: chosen by keys. way: a value on the bus, { from, to, t }.
  function start() { s = { counter: 0, address: 0, memory: [...PROGRAM, 0, 0, 0, 0, 0, 0, 0, 0], instruction: null, a: 0, b: 0 }; [ticks, last, way, queue, aim] = [0, 'Nothing has moved yet', null, [], null]; }
  start();
  const NAMES = { counter: 'counter', address: 'address', memory: 'memory', instruction: 'instruction', a: 'A', b: 'B', sum: 'sum' };
  const GIVE = ['counter', 'memory', 'instruction', 'a', 'sum'], TAKE = ['address', 'memory', 'instruction', 'a', 'b', 'counter'];
  /** What a part puts on the bus. The instruction gives its right half only, the cell. */
  const gives = (p) => ({ counter: s.counter, memory: s.memory[s.address], instruction: (s.instruction ?? 0) & 15, a: s.a, sum: (s.a + s.b) & 255 })[p];
  /** One tick: [from] gives, [to] takes. */
  function tick(from, to) {
    const v = gives(from), code = to === 'instruction' || (to === 'memory' && s.address < 5);
    if (to === 'memory') s.memory[s.address] = v; else s[to] = to === 'address' || to === 'counter' ? v & 15 : v;
    if (from === 'memory' && to === 'instruction') s.counter = (s.counter + 1) & 15;
    ticks++;
    last = `tick ${ticks}: ${NAMES[from]} gives **${code && from === 'memory' ? TEXT(v) : v}**, ${NAMES[to]} takes it`;
  }
  function finish() { if (way) { const { from, to } = way; way = null; tick(from, to); } }
  function send(from, to) { finish(); aim = null; way = { from, to, t: 0 }; if (stage.calm) finish(); else motion.go(); }

  const W = 360, H = 330, BUS = 180, L = 6, R = 220, WIDE = 128, MONO = 'font-family:var(--mono);font-size:14px;stroke:none', INK = 'stroke:none;fill:var(--text)';
  const BOX = { counter: [L, 12, 46, 'e'], address: [L, 72, 46, 'b'], memory: [L, 132, 192, 'f'], instruction: [R, 12, 46, 'a'], a: [R, 72, 46, 'd'], b: [R, 132, 46, 'd'], sum: [R, 192, 46, 'd'] };
  const MID = (p) => BOX[p][1] + (p === 'memory' ? 96 : 23), SIDE = (p) => (BOX[p][0] === L ? L + WIDE : R), GRIP = (p) => [BOX[p][0] === L ? SIDE(p) + 14 : R - 14, MID(p)];
  /** The part under a finger that can take the value. */
  const under = ([x, y], from) => TAKE.find((p) => p !== from && x > BOX[p][0] - 12 && x < BOX[p][0] + WIDE + 18 && y > BOX[p][1] - 6 && y < BOX[p][1] + BOX[p][2] + 6) ?? null;
  const svg = stage.svg(W, H, 'Counter, address and memory on the left of a bus, instruction, A, B and their sum on the right'), shapes = svg.group(), top = svg.group();
  /** The way from one part to another over the bus, and a place on it, from 0 to 1. */
  function road(from, to) {
    const p = [[SIDE(from), MID(from)], [BUS, MID(from)], [BUS, MID(to)], [SIDE(to), MID(to)]], d = p.slice(1).map((q, i) => Math.hypot(q[0] - p[i][0], q[1] - p[i][1])), all = d[0] + d[1] + d[2];
    return { d: `M${p.map((q) => q.join(' ')).join('L')}`, at(k) { let far = k * all, i = 0; while (i < 2 && far > d[i]) far -= d[i++]; const f = d[i] ? far / d[i] : 0; return [0, 1].map((n) => p[i][n] + (p[i + 1][n] - p[i][n]) * f); } };
  }
  function chip([x, y], text, color = 'e') {
    const w = Math.max(30, String(text).length * 9 + 12);
    top.add('rect', { x: x - w / 2, y: y - 12, width: w, height: 24, rx: 7, class: `${color} solid`, style: 'stroke:var(--card);stroke-width:2' });
    top.add('text', { x, y: y + 5, class: 'middle on strong' }, text);
  }
  const shown = (p) => { const v = gives(p); return p === 'memory' && v > 15 && s.address < 5 ? TEXT(v) : v; };
  function draw() {
    if (pull && !stage.held) { const to = under(pull.at, pull.from); const { from } = pull; pull = null; if (to) send(from, to); }
    shapes.clear();
    top.clear();
    const from = pull?.from ?? aim?.from ?? way?.from, to = pull ? under(pull.at, pull.from) : aim?.to ?? way?.to;
    shapes.add('path', { d: `M${BUS} 10V322`, class: 'f', style: 'stroke-width:12;stroke-opacity:.35;stroke-linecap:round' });
    for (const p of Object.keys(BOX)) shapes.add('path', { d: `M${SIDE(p)} ${MID(p)}H${BUS}`, class: 'f', style: 'stroke-opacity:.5' });
    shapes.add('path', { d: `M${R + WIDE} ${MID('a')}H356V${MID('sum')}H${R + WIDE}M${R + WIDE} ${MID('b')}H356`, class: 'd', style: 'fill:none' });
    if (from) shapes.add('path', { d: to ? road(from, to).d : `M${SIDE(from)} ${MID(from)}H${BUS}V${pull ? limit(pull.at[1], 10, 322) : MID(from)}`, class: 'e heavy', style: 'fill:none' });
    for (const [p, [x, y, h, c]] of Object.entries(BOX)) {
      const hot = p === to;
      shapes.add('rect', { x, y, width: WIDE, height: h, rx: 10, class: hot ? 'e heavy' : `${c} bold`, style: 'fill:var(--card)' });
      if (hot) shapes.add('rect', { x, y, width: WIDE, height: h, rx: 10, class: 'e area plain' });
      if (p === 'memory') continue;
      shapes.add('text', { x: x + 9, y: y + 17, class: c }, p === 'sum' ? 'sum A + B' : NAMES[p]);
      shapes.add('text', { x: x + WIDE - 9, y: y + 38, class: `end strong ${c}`, style: `${MONO};font-size:17px` }, p === 'instruction' ? (s.instruction === null ? '…' : TEXT(s.instruction)) : p === 'sum' ? gives('sum') : s[p]);
    }
    shapes.add('text', { x: L + 9, y: 150 }, `memory, cell ${s.address}`);
    for (let i = 0; i < 8; i++) {
      const y = 158 + i * 20, now = i === s.address;
      if (now) shapes.add('rect', { x: L + 4, y, width: WIDE - 8, height: 19, rx: 5, class: 'b area' });
      shapes.add('text', { x: L + 14, y: y + 15, class: 'middle', style: now ? INK : '' }, i);
      shapes.add('text', { x: L + WIDE - 9, y: y + 15, class: 'end', style: `${MONO};fill:var(--text)` }, i < 4 ? TEXT(s.memory[i]) : s.memory[i]);
    }
    shapes.add('text', { x: R + 64, y: 278, class: 'middle strong', style: `${INK};font-size:20px` }, ticks);
    shapes.add('text', { x: R + 64, y: 298, class: 'middle' }, ticks === 1 ? 'tick' : 'ticks');
    for (const p of GIVE) {
      const [x, y] = GRIP(p);
      top.add('circle', { cx: x, cy: y, r: 14, class: 'e halo' });
      top.add('circle', { cx: x, cy: y, r: 8, class: 'e grip' });
    }
    if (pull) chip([limit(pull.at[0], 30, 330), Math.max(14, pull.at[1] - 30)], shown(pull.from));
    if (way) chip(road(way.from, way.to).at(soft(way.t)), shown(way.from));
  }
  const soft = (k) => k * k * (3 - 2 * k);
  const motion = stage.motion((seconds) => {
    if (way) { way.t = Math.min(1, way.t + seconds / 0.6); if (way.t >= 1) finish(); } else if (queue.length) way = { ...queue.shift(), t: 0 };
    if (!way && !queue.length) motion.rest();
    stage.update();
  }, { go: false, held: false });
  stage.drawn(draw);
  for (const from of GIVE) {
    const list = TAKE.filter((p) => p !== from);
    stage.handle({
      at: () => (pull?.from === from ? pull.at : GRIP(from)), to: (x, y) => { if (!pull) { finish(); queue = []; aim = null; } pull = { from, at: [x, y] }; },
      axes: [{ label: `${NAMES[from]} gives its value to`, min: 0, max: list.length, step: 1, get: () => (aim?.from === from ? list.indexOf(aim.to) + 1 : 0), set: (i) => { aim = i ? { from, to: list[i - 1] } : null; }, say: (i) => (i ? NAMES[list[i - 1]] : 'nobody') }],
    });
  }
  stage.numbers(() => last);
  stage.buttons([
    ['Fetch', () => { finish(); queue = []; const two = [{ from: 'counter', to: 'address' }, { from: 'memory', to: 'instruction' }]; if (stage.calm) for (const m of two) tick(m.from, m.to); else { queue = two; motion.go(); } }],
    ['Start again', start],
  ]);
  const tickKey = stage.buttons([['Tick', () => { if (aim) send(aim.from, aim.to); }]]); // for a keyboard: the arrow keys choose, this does it
  const again = () => tickKey.show(!!aim);
  stage.again.push(again);
  again();
  const rest = () => !way && !queue.length && !stage.held, run = (...list) => () => { start(); for (const m of list) tick(...m); stage.update(); };
  const F = [['counter', 'address'], ['memory', 'instruction']], LOAD = [...F, ['instruction', 'address'], ['memory', 'a']], ADD = [...LOAD, ...F, ['instruction', 'address'], ['memory', 'b'], ['sum', 'a']];
  const drag = async (film, from, to) => { const [x, y, h] = BOX[to]; await film.move(GRIP(from), [x + WIDE / 2, y + h / 2], 0.9); await film.wait(0.5); };
  return {
    checks: {
      fetch: () => rest() && s.instruction === 0x15 && s.counter === 1,
      load: () => rest() && s.instruction === 0x15 && s.address === 5 && s.a === 20,
      add: () => rest() && s.instruction === 0x26 && s.a === 42 && s.b === 22,
    },
    solve: { fetch: run(...F), load: run(...LOAD), add: run(...ADD) },
    film: {
      fetch: async (film) => { for (const m of F) await drag(film, ...m); },
      load: async (film) => { for (const m of LOAD.slice(2)) await drag(film, ...m); },
      add: async (film) => { await film.press('Fetch', 1.5); for (const m of ADD.slice(6)) await drag(film, ...m); },
    },
  };
});
