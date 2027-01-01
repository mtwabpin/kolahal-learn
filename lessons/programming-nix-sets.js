// Two attribute sets on sheets: the right one is pulled over the left one, as // does it. What stands on the upper sheet covers the whole of what lies under it.
visual('programming-nix-sets', (stage) => {
  const W = 360, H = 292, L = 4, WIDE = 172, FAR = 180, TOP = 26, BOTTOM = 208, GRIP = [L + WIDE - 20, 15];
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text);font-size:13px;white-space:pre';
  let mode = 1, over = false, pull = null; // mode: what is in mine. over: whether mine lies on base. pull: how far it is from there, while a finger has it
  const slide = () => pull ?? (over ? 0 : FAR);
  const svg = stage.svg(W, H, 'Two sheets, base and mine, each with attributes in it. The sheet mine can be pulled over base');
  const g = svg.group();
  const text = (x, y, words, c = '', style = MONO) => g.add('text', { x, y, class: c, style }, words);
  /** A box with the lines of an attribute. A line is [how deep, words, whether it comes from base]. */
  function box(x, y, h, c, lines) {
    g.add('rect', { x: x + 7, y, width: WIDE - 14, height: h, rx: 7, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x: x + 7, y, width: WIDE - 14, height: h, rx: 7, class: `${c} area` });
    lines.forEach(([deep, words, old], k) => {
      if (old) g.add('rect', { x: x + 9, y: y + 7 + k * 20, width: WIDE - 18, height: 19, rx: 4, class: 'a area plain', style: 'fill-opacity:.45' });
      text(x + 13 + deep * 14, y + 20 + k * 20, words);
    });
  }
  function sheet(x, c, name) {
    g.add('rect', { x, y: TOP, width: WIDE, height: BOTTOM - TOP, rx: 12, class: c, style: 'stroke-width:2' });
    text(x + 8, 19, name, `${c} strong`, null);
  }
  function draw() {
    if (pull !== null && !stage.held) { over = pull < FAR / 2; pull = null; }
    g.clear();
    const x = L + slide(), on = slide() < 1;
    sheet(L, 'a', on ? '' : 'base');
    // What is covered isn't drawn.
    if (!on || mode) box(L, 34, 30, 'a', [[0, 'port = 80;']]);
    if (!on || !mode) box(L, 72, 90, 'a', [[0, 'log = {'], [1, 'level = "info";'], [1, 'color = true;'], [0, '};']]);
    box(L, 170, 30, 'a', [[0, 'user = "ada";']]);
    if (pull !== null) g.add('rect', { x, y: TOP, width: WIDE, height: BOTTOM - TOP, rx: 12, class: 'b area plain', style: 'fill-opacity:.1' });
    sheet(x, 'b', on ? 'base // mine' : 'mine');
    if (!mode) box(x, 34, 30, 'b', [[0, 'port = 8080;']]);
    if (mode === 1) box(x, 72, 90, 'b', [[0, 'log = {'], [1, 'level = "debug";'], [0, '};']]);
    if (mode === 2) box(x, 72, 90, 'b', on ? [[0, 'log = {'], [1, 'level = "debug";'], [1, 'color = true;', true], [0, '};']] : [[0, 'log = base.log // {'], [1, 'level = "debug";'], [0, '};']]);
    if (on) {
      // Where the sheet came from: what it covers now.
      text(L + FAR + 8, 19, 'covered', '', null);
      const lines = mode ? [[0, 'log = {'], [1, 'level = "info";'], [1, 'color = true;'], [0, '};']] : [[0, 'port = 80;']];
      g.add('rect', { x: L + FAR + 7, y: mode ? 72 : 34, width: WIDE - 14, height: mode ? 90 : 30, rx: 7, class: 'f dashed' });
      lines.forEach(([deep, words], k) => text(L + FAR + 13 + deep * 14, (mode ? 92 : 54) + k * 20, words, '', `${MONO};fill:var(--muted)`));
    }
    g.add('circle', { cx: GRIP[0] + slide(), cy: GRIP[1], r: 12, class: 'b halo' });
    g.add('circle', { cx: GRIP[0] + slide(), cy: GRIP[1], r: 7, class: 'b grip' });
    if (slide() === FAR) text(L + FAR + 100, 20, '←', 'b', 'fill:var(--c);stroke:none;font-size:18px;font-weight:700');
    // What one gets by a path of names.
    text(8, 232, on ? 'In base // mine there is' : 'In base there is', '', null);
    const mine = (m) => on && m.includes(mode), gone = on && mode === 1;
    [['.port', mine([0]) ? '8080' : '80', mine([0])], ['.log.level', mine([1, 2]) ? '"debug"' : '"info"', mine([1, 2])], ['.log.color', gone ? 'missing' : 'true', false]].forEach(([name, value, m], k) => {
      const cx = 62 + k * 118, c = gone && k === 2 ? 'c' : m ? 'b' : 'a';
      g.add('rect', { x: cx - 55, y: 241, width: 110, height: 48, rx: 9, class: `${c} area${c === 'c' ? ' bold dashed' : ' plain'}` });
      text(cx, 259, name, 'middle');
      text(cx, 280, value, 'middle', `${MONO};font-weight:700;font-size:14px`);
    });
  }
  stage.drawn(draw);
  stage.handle({
    at: () => [GRIP[0] + slide(), GRIP[1]], way: 'sideways', to: (x) => { pull = limit(x - GRIP[0], 0, FAR); },
    axes: [{ label: 'The sheet mine: 1 lies on base, 0 beside it', min: 0, max: 1, step: 1, get: () => (over ? 1 : 0), set: (v) => { over = v === 1; }, say: (v) => (v ? 'on base' : 'beside base') }],
  });
  stage.choice({ label: 'What is in mine', options: ['`log`', '`base.log //`', '`port`'], get: () => (mode + 2) % 3, set: (v) => { mode = (v + 1) % 3; over = false; pull = null; } });
  for (const b of stage.controls.lastElementChild.children) { b.style.cssText = 'padding:0 6px;font-size:14px'; for (const c of b.querySelectorAll('code')) c.style.cssText = 'background:none;padding:0'; }
  const go = (m) => () => { [mode, over, pull] = [m, true, null]; stage.update(); };
  const cover = (film) => film.move([GRIP[0] + FAR, GRIP[1]], GRIP, 1.5), change = (words) => async (film) => { await film.press(words, 0.4); await cover(film); };
  return {
    checks: { lost: () => over && mode === 1, kept: () => over && mode === 2 },
    solve: { lost: go(1), kept: go(2) },
    film: { lost: cover, kept: change('base.log //') },
  };
});
