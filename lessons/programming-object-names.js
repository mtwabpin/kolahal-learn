// Names and objects: a finger pulls the arrow of a name to another lamp, which copies nothing. A change through one name is then seen through the other.
visual('programming-object-names', (stage) => {
  const W = 360, H = 290, NAMES = ['a', 'b', 'c'], COLORS = ['a', 'd', 'b'], Y = [46, 132, 218], BOX = 226;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:15px';
  let to, lamps, pull = null, line, shared, copied; // to: the lamp of each name. lamps: the level of each, null for one that isn't there
  const start = () => { [to, lamps, pull, line, shared, copied] = [[0, 1, 1], [2, 4, null], null, 'a.level is 2', false, false]; };
  start();
  const names = (l) => NAMES.filter((_, i) => to[i] === l), alive = (l) => lamps[l] !== null && names(l).length > 0;
  const dot = (i) => [66, Y[i]], over = (x, y) => (x > BOX - 26 ? Y.findIndex((v) => Math.abs(y - v) < 42) : -1);
  /** name = other: the arrow goes where the other's goes. No line of a program reaches a lamp without a name. */
  function turn(i, l) {
    if (l < 0 || l === to[i] || !alive(l)) return;
    line = `${NAMES[i]} = ${names(l)[0]}`;
    if (i !== 1) copied = false; // a or c went elsewhere: the two are no longer a lamp and its copy
    to[i] = l;
  }
  function brighter(i) {
    lamps[to[i]]++;
    line = `${NAMES[i]}.level += 1`;
    if (to[0] === to[1] && i < 2) shared = true;
  }
  function copy() {
    const free = [2, 0, 1].find((l) => lamps[l] === null) ?? [0, 1, 2].find((l) => l !== to[0] && l !== to[1] && (l !== to[2] || names(l).length === 1));
    lamps[free] = lamps[to[0]];
    to[2] = free;
    line = 'c = copy.copy(a)';
    copied = true;
  }
  const svg = stage.svg(W, H, 'The names a, b and c, each with an arrow to a lamp that has a level'), shapes = svg.group();
  stage.drawn(() => {
    if (pull && !stage.held) { turn(pull.i, over(pull.x, pull.y)); pull = null; }
    shapes.clear();
    const aim = pull ? over(pull.x, pull.y) : -1;
    lamps.forEach((level, l) => {
      if (level === null) return;
      const y = Y[l], on = names(l).length > 0;
      shapes.add('rect', { x: BOX, y: y - 35, width: 130, height: 70, rx: 14, class: aim === l && on ? 'e bold' : `f ${on ? '' : 'dashed'}`, style: 'fill:var(--tile)' });
      const part = on ? Math.min(level / 9, 1) : 0; // as bright as it gets from 9 on, and the number goes on
      for (let k = 0; k < 8 && on; k++) {
        const t = k * TAU / 8, r = 16 + 2 + part * 10;
        shapes.add('path', { d: `M${round(BOX + 36 + 17 * Math.cos(t))} ${round(y + 17 * Math.sin(t))}L${round(BOX + 36 + r * Math.cos(t))} ${round(y + r * Math.sin(t))}`, class: 'b bold' });
      }
      shapes.add('circle', { cx: BOX + 36, cy: y, r: 13, class: on ? 'b' : 'f', style: `fill:color-mix(in srgb, var(--c) ${Math.round(part * 85 + 5)}%, var(--card))` });
      shapes.add('text', { x: BOX + 96, y: y - 6, class: 'middle', style: 'stroke:none' }, on ? 'level' : 'no name');
      shapes.add('text', { x: BOX + 96, y: y + 16, class: 'middle', style: `stroke:none;font-size:19px;font-weight:600;fill:var(--${on ? 'text' : 'muted'})` }, level);
    });
    NAMES.forEach((name, i) => {
      const [x, y] = dot(i), c = COLORS[i];
      shapes.add('rect', { x: 8, y: y - 20, width: 58, height: 40, rx: 10, class: `${c} area` });
      shapes.add('text', { x: 30, y: y + 6, class: 'middle', style: `${MONO};font-size:18px;font-weight:600` }, name);
      const end = pull?.i === i ? [pull.x, pull.y] : [BOX - 3, Y[to[i]] + (i - 1) * 16];
      shapes.arrow(`${c} bold`).to(x, y, ...end);
      shapes.add('circle', { cx: x, cy: y, r: 14, class: `${c} halo` });
      shapes.add('circle', { cx: x, cy: y, r: 8, class: `${c} grip` });
    });
    shapes.add('text', { x: W / 2, y: 282, class: 'middle', style: MONO }, line);
  });
  NAMES.forEach((name, i) => stage.handle({
    at: () => (pull?.i === i ? [pull.x, pull.y] : dot(i)),
    to: (x, y) => { if (!pull || pull.i === i) pull = { i, x: limit(x, 8, W - 8), y: limit(y, 10, 262) }; },
    axes: [{ label: `The lamp that ${name} leads to`, min: 1, max: 3, step: 1, get: () => to[i] + 1, set: (v) => turn(i, Math.round(v) - 1), say: (v) => `lamp ${v}` }],
  }));
  stage.numbers(() => NAMES.map((n, i) => `\`${n}.level\` [${COLORS[i]}:${lamps[to[i]]}]`).join(' | '));
  stage.buttons(NAMES.map((n, i) => [`${n} + 1`, () => brighter(i)]));
  stage.buttons([['c = copy of a', copy], ['Start again', start]]);
  const pulls = (i, l) => (film) => film.move(dot(i), [BOX + 30, Y[l]], 1);
  const same = () => { start(); turn(1, 0); brighter(1); }, lost = () => { same(); turn(2, 0); };
  return {
    checks: {
      same: () => !stage.held && shared && to[0] === to[1],
      lost: () => !stage.held && to[0] === to[1] && to[1] === to[2],
      copy: () => !stage.held && copied && names(to[2]).length === 1 && lamps[to[2]] !== lamps[to[0]],
    },
    solve: { same: () => { same(); stage.update(); }, lost: () => { lost(); stage.update(); }, copy: () => { lost(); copy(); brighter(2); stage.update(); } },
    film: {
      same: async (film) => { await pulls(1, 0)(film); await film.wait(0.3); await film.press('b + 1', 0.6); },
      lost: async (film) => { await pulls(2, to[0])(film); await film.wait(0.6); },
      copy: async (film) => { await film.press('c = copy of a', 0.7); await film.press('c + 1', 0.6); },
    },
  };
});
