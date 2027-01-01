// A recipe, then the thing: a grip pulls an expression down to its recipe (evaluating), and the recipe on into the store (building).
visual('programming-build-recipe', (stage) => {
  const W = 360, H = 322, INK = 'stroke:none;fill:var(--text)', GRIP = 332, Y = [42, 158, 276];
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;white-space:pre;font-size:13px';
  const WORDS = ['hello', 'goodbye'], DRV = [['x4d1', 'a'], ['r8w6', 'b']], OUT = [['q7m2', 'd'], ['b5n9', 'c']];
  let word, level, built, pull = null; // level: 0 expression, 1 recipe, 2 in the store. built: which of the two results is there. pull: the grip's y under a finger
  const start = () => { [word, level, built] = [0, 0, [false, false]]; };
  start();
  const settle = (v) => { level = v; if (v === 2) built[word] = true; };
  const nearest = (y) => (y < (Y[0] + Y[1]) / 2 ? 0 : y < Y[2] - 22 ? 1 : 2);
  const svg = stage.svg(W, H, 'An expression, its recipe below it, and the store at the bottom');
  const g = svg.group(), down = [svg.arrow('e bold'), svg.arrow('e bold')], over = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const code = (x, y, words, c = '', more = '') => text(x, y, words, c, `${MONO};${c ? 'font-weight:700' : 'fill:var(--text)'};${more}`);
  /** A line of code in pieces, each with its color: they follow each other in every font. */
  function pieces(x, y, list) { const line = code(x, y, ''); for (const [words, c] of list) line.append(g.add('tspan', { class: c, style: c ? 'fill:var(--c);font-weight:700' : null }, words)); }
  /** A store path: a rounded box with the hash in its own color, then the name. */
  function path(x, y, w, [hash, hue], name, there = true) {
    g.add('rect', { x, y, width: w, height: 28, rx: 10, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x, y, width: w, height: 28, rx: 10, class: there ? `${hue} area` : 'f dashed' });
    code(x + 9, y + 18, hash, hue);
    text(x + 44, y + 19, name, '', INK);
  }
  function draw() {
    if (pull !== null && !stage.held) { settle(nearest(pull)); pull = null; }
    g.clear();
    over.clear();
    const y = pull ?? Y[level], seen = pull === null ? level : nearest(pull), work = limit((y - Y[1]) / (Y[2] - 22 - Y[1]), 0, 1);
    g.add('rect', { x: 6, y: 20, width: 300, height: 52, rx: 10, class: 'e area' });
    text(8, 14, 'Expression');
    code(16, 41, 'runCommand "note" { }');
    code(16, 60, `  "echo ${WORDS[word]} > $out"`);
    const known = seen >= 1;
    text(8, 102, 'Recipe');
    g.add('rect', { x: 6, y: 108, width: 300, height: 100, rx: 10, class: known ? 'e area' : 'f dashed' });
    if (known) {
      path(14, 115, 132, DRV[word], 'note.drv');
      text(160, 134, 'needs bash and more', '', INK);
      code(16, 162, `run:  echo ${WORDS[word]} > $out`);
      pieces(16, 182, [['$out: /nix/store/'], OUT[word], ['…-note']]);
      if (work > 0) { g.add('rect', { x: 16, y: 192, width: 280, height: 7, rx: 3.5, class: 'f' }); g.add('rect', { x: 16, y: 192, width: Math.max(7, 280 * work), height: 7, rx: 3.5, class: 'd solid plain' }); }
    } else text(156, 162, 'not worked out yet', 'middle');
    text(8, 238, 'Store');
    g.add('rect', { x: 6, y: 244, width: 300, height: 72, rx: 10, class: 'f' });
    WORDS.forEach((w, i) => {
      const x = 14 + i * 146, place = built[i] || (known && i === word);
      if (!place) return;
      path(x, 251, 138, OUT[i], 'note', built[i]);
      text(x + 69, 302, built[i] ? w : 'nothing here yet', 'middle', built[i] ? `${INK};font-weight:600` : null);
    });
    // The way down, with its two steps.
    down[0].to(GRIP, Y[0], GRIP, Y[1] - 16);
    down[1].to(GRIP, Y[1] + 16, GRIP, Y[2] - 14);
    text(GRIP - 14, 96, 'Evaluate', 'end strong');
    text(GRIP - 14, 232, 'Build', 'end strong');
    over.add('circle', { cx: GRIP, cy: y, r: 13, class: 'e halo' });
    over.add('circle', { cx: GRIP, cy: y, r: 7, class: 'e grip' });
  }
  stage.drawn(draw);
  stage.handle({
    way: 'upright', at: () => [GRIP, pull ?? Y[level]], to: (x, y) => { pull = limit(y, Y[0], Y[2]); },
    axes: [{ label: 'How far it is pulled down', min: 0, max: 2, step: 1, get: () => level, set: settle, say: (v) => ['the expression', 'evaluated to a recipe', 'built'][v] }],
  });
  stage.choice({ label: 'The text that is written', options: WORDS, get: () => word, set: (v) => { if (v !== word) [word, level] = [v, 0]; } });
  const go = (w, l, b) => () => { pull = null; [word, level, built] = [w, l, [...b]]; stage.update(); };
  const drag = (film, a, b) => film.move([GRIP, Y[a]], [GRIP, Y[b]], 1.3);
  return {
    checks: { recipe: () => pull === null && level === 1, built: () => pull === null && level === 2, both: () => pull === null && built[0] && built[1] },
    solve: { recipe: go(0, 1, [false, false]), built: go(0, 2, [true, false]), both: go(1, 2, [true, true]) },
    film: {
      recipe: async (film) => { await drag(film, 0, 1); await film.wait(0.5); },
      built: (film) => drag(film, 1, 2),
      both: async (film) => { await film.press('goodbye'); await drag(film, 0, 2); },
    },
  };
});
