// Does it ever stop? says() claims for four programs and four texts whether the program stops. The claims are set by taps, and the fourth program asks
// says() about its own text and does the opposite. What the programs do is worked out from their text and from the claims.
visual('programming-limits-stop', (stage) => {
  const W = 360, H = 324, CODE = 17, TOP = 86, LEFT = 30, CELL = 82, ROW = 59, NAMES = 'ABCD', COLOR = ['a', 'b', 'd', 'e'];
  const TEXT = ['print("hello")', 'while True: pass', 'while "while" in text: pass', 'while says(text,text)=="stops": pass'];
  const claims = TEXT.map(() => TEXT.map(() => true)); // claims[program][text]: whether says() answers "stops"
  /** What program [p] really does with the text of [t]: true when it stops. */
  const stops = (p, t) => [true, false, !TEXT[t].includes('while'), !claims[t][t]][p];
  const right = (p, t) => claims[p][t] === stops(p, t), all = NAMES.length ** 2;
  const count = () => claims.flat().filter((_, i) => right(Math.floor(i / 4), i % 4)).length;
  let before = null; // what was claimed about the last cell when 15 were right for the first time

  const svg = stage.svg(W, H, 'Four short programs, and a table with a claim for each of them and each text it reads: stops, or runs forever'), shapes = svg.group();
  const MONO = 'font-family:var(--mono);font-size:13px;stroke:none;fill:var(--text);white-space:pre;font-variant-ligatures:none';
  const tests = svg.add('text', { style: MONO }, 'mmmmmmmmmm'), size = Math.min(13, 13 * (W - LEFT - 2) / (36 * (tests.getComputedTextLength() / 10 || 7.8)));
  svg.show(tests, false);
  const at = (p, t) => [LEFT + t * CELL, TOP + p * ROW];
  stage.drawn(() => {
    shapes.clear();
    TEXT.forEach((line, p) => {
      shapes.add('text', { x: 6, y: 13 + p * CODE, class: `${COLOR[p]} strong` }, NAMES[p]);
      shapes.add('text', { x: LEFT, y: 13 + p * CODE, style: `${MONO};font-size:${round(size, 1)}px` }, line);
      shapes.add('text', { x: LEFT + (p + 0.5) * CELL, y: TOP - 4, class: 'middle' }, `reads ${NAMES[p]}`);
      shapes.add('text', { x: 6, y: TOP + (p + 0.5) * ROW + 5, class: `${COLOR[p]} strong` }, NAMES[p]);
    });
    for (let p = 0; p < 4; p++) for (let t = 0; t < 4; t++) {
      const [x, y] = at(p, t), ok = right(p, t), cx = x + CELL / 2;
      shapes.add('rect', { x: x + 2, y: y + 2, width: CELL - 4, height: ROW - 4, rx: 10, class: ok ? 'd area' : 'c area bold', style: ok ? 'fill-opacity:.16;stroke-opacity:.5' : 'fill-opacity:.2' });
      shapes.add('text', { x: cx, y: y + 24, class: 'middle', style: 'stroke:none;fill:var(--text);font-weight:600' }, claims[p][t] ? 'stops' : 'forever');
      shapes.add('path', { d: ok ? `M${cx - 7} ${y + 40}l5 5l9 -10` : `M${cx - 5} ${y + 35}l10 10m0 -10l-10 10`, class: ok ? 'd bold' : 'c bold' });
    }
  });
  const label = (p, t) => `Program ${NAMES[p]} reads ${NAMES[t]}`;
  const turn = (p, t) => { claims[p][t] = !claims[p][t]; };
  const zones = [];
  for (let p = 0; p < 4; p++) for (let t = 0; t < 4; t++) {
    const [x, y] = at(p, t), b = Object.assign(make('button'), { type: 'button' });
    b.style.cssText = `position:absolute;padding:0;margin:0;min-height:0;border:0;background:none;border-radius:10px;left:${x / W * 100}%;top:${y / H * 100}%;width:${CELL / W * 100}%;height:${ROW / H * 100}%`;
    b.setAttribute('aria-label', label(p, t));
    press(b, () => { turn(p, t); stage.update(); });
    stage.box.append(b);
    zones.push([b, p, t]);
  }
  const look = () => {
    if (count() === all - 1 && !right(3, 3)) before ??= claims[3][3];
    for (const [b, p, t] of zones) b.setAttribute('aria-description', `says: ${claims[p][t] ? 'stops' : 'runs forever'}, which is ${right(p, t) ? 'right' : 'wrong'}`);
  };
  stage.again.push(look);
  look();
  stage.numbers(() => `[d:${count()} right] | [c:${all - count()} wrong]`);
  const three = () => [0, 1, 2].every((p) => NAMES.split('').every((_, t) => right(p, t)));
  /** The cells to tap, in an order in which each is settled once: the first three programs, then the fourth. */
  const wrong = (upTo) => { for (let p = 0; p < upTo; p++) for (let t = 0; t < 4; t++) if (!right(p, t) && !(p === 3 && t === 3)) return [p, t]; return null; };
  const finish = (upTo) => { for (let w = wrong(upTo); w; w = wrong(upTo)) turn(...w); stage.update(); };
  const go = (upTo) => async (film) => { for (let w = wrong(upTo); w; w = wrong(upTo)) await film.press(label(...w), 0.05); };
  const last = () => before !== null && count() === all - 1 && claims[3][3] !== before;
  return {
    checks: { three, fifteen: () => count() === all - 1, last },
    solve: { three: () => finish(3), fifteen: () => finish(4), last: () => { finish(4); if (!last()) { turn(3, 3); stage.update(); } } },
    film: { three: go(3), fifteen: go(4), last: async (film) => { await go(4)(film); if (!last()) await film.press(label(3, 3), 0.6); } },
  };
});
