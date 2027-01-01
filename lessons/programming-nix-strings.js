// A text with a window in it: a tape of values is pulled along behind it. A number doesn't fit, and a package gives its path and is then needed by the text.
visual('programming-nix-strings', (stage) => {
  const W = 360, H = 292, MID = 108, CELL = 46, TX = 74, TW = 118, TAB = 202, TOP = 14, BOTTOM = 202;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);white-space:pre;font-size:';
  const TAPE = ['port', 'toString port', 'hello', 'hello.version'], KIND = ['number', 'string', 'package', 'string'], COLORS = ['b', 'd', 'a', 'd'];
  const GIVES = [null, '80', '/nix/store/k3f9…-hello-2.12', '2.12'];
  let place = 0, pull = null; // place: which cell is behind the window. pull: the same with a fraction, while a finger has the tape
  const now = () => pull ?? place, at = () => limit(Math.round(now()), 0, 3);
  const svg = stage.svg(W, H, 'A text with a window, a tape of values behind it, and the text that comes out');
  const cut = svg.add('clipPath', { id: 'nix-tape' });
  cut.append(svg.add('rect', { x: TX - 4, y: TOP, width: TW + 60, height: BOTTOM - TOP, rx: 8 }));
  const tape = svg.group({ 'clip-path': 'url(#nix-tape)' }), g = svg.group(), need = svg.arrow('a bold');
  const text = (to, x, y, words, c, style) => to.add('text', { x, y, class: c, style }, words);
  function draw() {
    if (pull !== null && !stage.held) { place = at(); pull = null; }
    tape.clear();
    g.clear();
    const i = at(), set = Math.abs(now() - i) < 0.2, y = (k) => MID + (k - now()) * CELL, bad = set && !i;
    TAPE.forEach((name, k) => {
      const on = set && k === i;
      if (y(k) + CELL / 2 < TOP || y(k) - CELL / 2 > BOTTOM) return;
      tape.add('rect', { x: TX, y: y(k) - CELL / 2 + 2, width: TW, height: CELL - 4, rx: 8, class: `${COLORS[k]} area`, style: on ? 'fill-opacity:.34' : 'fill-opacity:.1;stroke-opacity:.5' });
      text(tape, TX + TW / 2, y(k) + 5, name, 'middle', `${MONO}13.5px${on ? '' : ';fill:var(--muted)'}`);
    });
    // The tab that the finger has: between two cells, so that it never lies on the text.
    const tab = y(1.5);
    tape.add('path', { d: `M${TX + TW} ${tab}H${TAB}`, class: 'e bold' });
    g.add('circle', { cx: TAB, cy: tab, r: 13, class: 'e halo' });
    g.add('circle', { cx: TAB, cy: tab, r: 7.5, class: 'e grip' });
    text(g, 64, MID + 6, '"see ${', 'end', `${MONO}15px`);
    text(g, 217, MID + 6, '}"', '', `${MONO}15px`);
    g.add('rect', { x: TX - 3, y: MID - CELL / 2, width: TW + 6, height: CELL, rx: 10, class: bad ? 'c heavy' : 'e heavy' });
    text(g, 303, 28, 'This text needs', 'middle', null);
    const pack = set && i === 2;
    if (pack) {
      g.add('rect', { x: 250, y: 40, width: 106, height: 46, rx: 12, class: 'a area bold' });
      text(g, 303, 59, 'k3f9', 'a middle', `${MONO}13px;fill:var(--c);font-weight:700`);
      text(g, 303, 77, 'hello 2.12', 'middle', 'stroke:none;fill:var(--text)');
    } else {
      g.add('rect', { x: 250, y: 40, width: 106, height: 46, rx: 12, class: 'f dashed' });
      text(g, 303, 67, 'nothing', 'middle', null);
    }
    need.to(303, 214, 303, pack ? 90 : 214);
    text(g, 8, 232, set ? `${TAPE[i]} is a ${KIND[i]}` : '', '', null);
    g.add('rect', { x: 5, y: 242, width: 350, height: 44, rx: 12, class: `${bad ? 'c' : pack ? 'a' : 'd'} area`, style: 'fill-opacity:.18' });
    if (bad) text(g, 180, 269, 'error: cannot coerce an integer to a string: 80', 'middle', 'stroke:none;fill:var(--text)');
    else text(g, 180, 269, set ? `"see ${GIVES[i]}"` : '…', 'middle', `${MONO}14px`);
  }
  stage.drawn(draw);
  stage.handle({
    at: () => [TAB, MID + (1.5 - now()) * CELL], way: 'upright', to: (x, y) => { pull = limit(1.5 - (y - MID) / CELL, 0, 3); },
    axes: [{ label: 'What is behind the window', min: 0, max: 3, step: 1, get: () => place, set: (v) => { place = v; }, say: (v) => TAPE[v] }],
  });
  const go = (k) => () => { [place, pull] = [k, null]; stage.update(); };
  const tab = (k) => [TAB, MID + (1.5 - k) * CELL], way = (k) => (film) => film.move(tab(place), tab(k), 1.2);
  return {
    checks: { number: () => pull === null && place === 1, pack: () => pull === null && place === 2, version: () => pull === null && place === 3 },
    solve: { number: go(1), pack: go(2), version: go(3) },
    film: { number: way(1), pack: way(2), version: way(3) },
  };
});
