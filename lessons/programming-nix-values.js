// A let in Nix: four names, each with its value beside it, and arrows from a value to those that use it. A finger pulls the numbers and the order of the lines.
visual('programming-nix-values', (stage) => {
  const W = 360, H = 290, CODE = 38, CHIP = 250, TRACK = 130, STEP = 10.5, GRIP = 19;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:14px;white-space:pre';
  let wide = 4, edge = 1, order = [0, 1, 2, 3], twice = 0, last = 0, pull = null; // order: which line stands where. twice: 1 when the third name is wide again. last: the number pulled last
  const USES = { 1: [0], 3: [0, 1], 4: [3, 2] }; // the line 4 is the expression after in
  const values = () => { const high = wide + 2, area = wide * high; return [wide, high, edge, area, area + edge]; };
  /** Whether line [i] depends on the line that was pulled last. */
  const moved = (i) => i === last || (USES[i] ?? []).some(moved);
  const Y = (place) => 50 + place * 50, home = (i) => (i === 4 ? 256 : Y(order.indexOf(i)));
  const at = (i) => (pull?.i === i ? pull.y : home(i));
  const code = (i) => [`wide = ${wide};`, 'high = wide + 2;', `${twice ? 'wide' : 'edge'} = ${edge};`, 'area = wide * high;'][i];
  const svg = stage.svg(W, H, 'Four names with what they are, the value of each, and arrows from a value to the lines that use it');
  const g = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  function put(i, place) {
    order = order.filter((k) => k !== i);
    order.splice(limit(place, 0, 3), 0, i);
  }
  function chip(i, y) {
    const on = !twice && moved(i), big = i === 4, w = big ? 52 : 42, h = big ? 34 : 28;
    g.add('rect', { x: CHIP, y: y - h / 2, width: w, height: h, rx: 8, class: twice ? 'f dashed' : `${last ? 'b' : 'a'} ${on ? 'area bold' : ''}`, style: on || twice ? null : 'stroke:var(--muted)' });
    text(CHIP + w / 2, y + (big ? 6 : 5), twice ? '?' : values()[i], `middle${big ? ' strong' : ''}`, `stroke:none;fill:var(--text)${big ? ';font-size:18px' : ''}`);
  }
  function draw() {
    if (pull && !stage.held) { const { i, y } = pull; pull = null; put(i, Math.round((y - 50) / 50)); }
    g.clear();
    text(8, 18, 'let', '', MONO);
    text(CHIP + 21, 18, 'value', 'middle');
    for (const i of order) {
      const y = at(i), bad = twice && i === 2;
      g.add('rect', { x: 4, y: y - 20, width: 238, height: 40, rx: 10, class: `${bad ? 'c' : 'f'} area ${bad ? 'bold' : 'plain'}`, style: 'fill-opacity:.14' });
      for (const dy of [-4, 4]) g.add('path', { d: `M${GRIP - 7} ${y + dy}h14`, class: 'e bold' });
      text(CODE, y + 5, code(i), '', MONO);
      if (i === 0 || i === 2) {
        const c = i ? 'b' : 'a', v = i ? edge : wide;
        g.add('path', { d: `M${TRACK + STEP} ${y}H${TRACK + 9 * STEP}`, class: 'f' });
        g.add('circle', { cx: TRACK + v * STEP, cy: y, r: 13, class: `${c} halo` });
        g.add('circle', { cx: TRACK + v * STEP, cy: y, r: 7.5, class: `${c} grip` });
      }
      chip(i, y);
    }
    text(8, 261, 'in', '', MONO);
    text(CODE, 261, 'area + edge', '', MONO);
    chip(4, 256);
    if (twice) { text(8, 286, "error: attribute 'wide' already defined", 'c', 'font-weight:600'); return; }
    // From each value to the lines that use it. An arrow leaves below and arrives above, or the other way round.
    for (const [to, list] of Object.entries(USES)) {
      for (const from of list) {
        const a = at(from), b = at(Number(to)), way = Math.sign(b - a), x1 = CHIP + 43, x2 = CHIP + (to === '4' ? 54 : 44), out = x1 + 14 + Math.min(4, Math.abs(b - a) / 50) * 15;
        const y1 = a + way * 6, y2 = b - way * 7, c = moved(from) ? `${last ? 'b' : 'a'} bold` : 'f';
        g.add('path', { d: `M${x1} ${y1}C${out} ${y1} ${out} ${y2} ${x2 + 7} ${y2}`, class: c });
        g.add('path', { d: `M${x2} ${y2}l8 -4.5v9Z`, class: `${c} solid` });
      }
    }
  }
  stage.drawn(draw);
  const number = (i, v) => { const n = limit(Math.round(v), 1, 9); last = i; if (i) edge = n; else wide = n; };
  for (const [i, name] of [[0, 'wide'], [2, 'edge']]) {
    stage.handle({
      at: () => [TRACK + (i ? edge : wide) * STEP, at(i)], way: 'sideways', to: (x) => number(i, (x - TRACK) / STEP),
      axes: [{ label: `The number ${name}`, min: 1, max: 9, step: 1, get: () => (i ? edge : wide), set: (v) => number(i, v) }],
    });
  }
  ['wide', 'high', 'edge', 'area'].forEach((name, i) => stage.handle({
    at: () => [GRIP, at(i)], way: 'upright', to: (x, y) => { pull = { i, y: limit(y, 40, 212) }; },
    axes: [{ label: `The place of the line ${name}`, min: 1, max: 4, step: 1, get: () => order.indexOf(i) + 1, set: (v) => put(i, v - 1) }],
  }));
  stage.numbers(() => (twice ? 'No value: a name is given twice' : `The value of it all: **${values()[4]}**`));
  stage.choice({ label: 'The third name', options: ['Call it `edge`', 'Call it `wide`'], get: () => twice, set: (v) => { twice = v; } });
  const go = (w, list, t) => () => { [wide, edge, order, twice, last, pull] = [w, 1, [...list], t, 0, null]; stage.update(); };
  const FIRST = [3, 0, 1, 2];
  return {
    checks: { order: () => !pull && !twice && order[0] === 3, value: () => !twice && values()[4] === 49, twice: () => twice === 1 },
    solve: { order: go(4, FIRST, 0), value: go(6, FIRST, 0), twice: go(6, FIRST, 1) },
    film: {
      order: (film) => film.move([GRIP, home(3)], [GRIP, 42], 1.5),
      value: (film) => film.move([TRACK + wide * STEP, home(0)], [TRACK + 6 * STEP, home(0)], 1.5),
      twice: (film) => film.press('Call it wide', 0.5),
    },
  };
});
