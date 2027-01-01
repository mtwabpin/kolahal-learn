// A card on a page, with a text beside it. A finger changes its width, its color or its place, and the steps that the browser has to do again light up.
visual('computers-browser-again', (stage) => {
  const WORDS = 'Six boats lie in the harbor and wait for the wind to turn.'.split(' ');
  const CHAR = 7.2, LINE = 19, X0 = 18, Y0 = 18, HIGH = 92, RIGHT = 346, FOOT = 206, LEAST = 92, MOST = 210;
  const STEPS = [['Styles', 1], ['Layout', 9], ['Paint', 7], ['Together', 1]]; // milliseconds, chosen for this example
  const NEEDS = { first: [1, 1, 1, 1], width: [1, 1, 1, 1], color: [1, 0, 1, 1], place: [1, 0, 0, 1] };
  let wide = 130, color = 0, dx = 0, dy = 0, last = 'first';
  const cost = () => STEPS.reduce((sum, [, ms], i) => sum + ms * NEEDS[last][i], 0);
  /** Where the words go: in the room that the card's width leaves. Its place (dx, dy) doesn't come up here, as it changes nothing for the others. */
  function layout() {
    const from = X0 + wide + 14, out = [];
    let x = from, line = 0;
    for (const t of WORDS) { const long = t.length * CHAR; if (x > from && x + long > RIGHT - 6) { x = from; line++; } out.push({ t, x, y: Y0 + 14 + line * LINE }); x += long + CHAR; }
    return { words: out, row: Math.max(HIGH, (line + 1) * LINE) };
  }
  const svg = stage.svg(360, 322, 'A page with a card, a text beside it and a box below. Under the page are the four steps of the browser');
  svg.add('rect', { x: 6, y: 6, width: 348, height: FOOT - 4, rx: 12, class: 'f' });
  const words = WORDS.map((t) => svg.add('text', { textLength: round(t.length * CHAR, 1), lengthAdjust: 'spacingAndGlyphs', style: 'font-family:var(--mono);font-size:12px;stroke:none;fill:var(--text)' }, t));
  const below = svg.add('rect', { x: X0, width: RIGHT - X0, height: 30, rx: 8, class: 'f area' });
  const hole = svg.add('rect', { x: X0, y: Y0, height: HIGH, rx: 10, class: 'f dashed' });
  const card = svg.add('rect', { height: HIGH, rx: 10 }), mark = svg.add('rect', { rx: 13, class: 'e dashed bold' });
  const chips = STEPS.map(([name], i) => { const x = 6 + i * 88; return [svg.add('rect', { x, y: 222, width: 84, height: 30, rx: 10 }), svg.add('text', { x: x + 42, y: 242, class: 'middle' }, name)]; });
  const T = (ms) => 8 + ms * 17, parts = svg.group();
  svg.add('path', { d: `M${T(0)} 306H${T(20)}`, class: 'axis' });
  svg.add('path', { d: `M${T(16.7)} 262V312`, class: 'c bold' });
  svg.add('text', { x: T(16.7) - 6, y: 320, class: 'c end' }, 'next picture is due: 16.7 ms');
  const rings = ['a', 'b'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  const middle = () => [X0 + dx + wide / 2 - 12, Y0 + dy + 34], corner = () => [X0 + dx + wide, Y0 + dy + HIGH - 6];
  stage.drawn(() => {
    const l = layout(), low = Y0 + l.row + 12;
    l.words.forEach((w, i) => svg.set(words[i], { x: w.x, y: w.y }));
    svg.set(below, { y: low });
    svg.set(hole, { width: wide });
    svg.show(hole, dx || dy);
    svg.set(card, { x: X0 + dx, y: Y0 + dy, width: wide, style: `stroke:none;fill:color-mix(in srgb, color-mix(in srgb, var(--warn) ${100 - color}%, var(--good)) 55%, var(--card))` });
    // What was painted again: the page, or only the card.
    svg.show(mark, last === 'width' || last === 'color');
    svg.set(mark, last === 'width' ? { x: 10, y: 10, width: 340, height: FOOT - 12 } : { x: X0 + dx - 3, y: Y0 + dy - 3, width: wide + 6, height: HIGH + 6 });
    chips.forEach(([box, name], i) => {
      const on = NEEDS[last][i];
      svg.set(box, { class: on ? 'e solid plain' : 'f dashed' });
      svg.set(name, { class: on ? 'middle on' : 'middle f' });
    });
    parts.clear();
    let t = 0;
    STEPS.forEach(([, ms], i) => { if (NEEDS[last][i]) { parts.add('rect', { x: T(t) + 0.5, y: 272, width: ms * 17 - 1, height: 26, rx: 4, class: t + ms > 16.7 ? 'c solid plain' : 'e solid plain' }); t += ms; } });
    for (const c of rings[0]) svg.set(c, { cx: middle()[0], cy: middle()[1] });
    for (const c of rings[1]) svg.set(c, { cx: corner()[0], cy: corner()[1] });
  });
  const size = (v) => { const w = limit(Math.round(v), LEAST, MOST); if (w !== wide) { wide = w; last = 'width'; dx = Math.min(dx, 342 - X0 - wide); } };
  const go = (x, y) => { const a = limit(Math.round(x), -8, 342 - X0 - wide), b = limit(Math.round(y), -8, 94); if (a !== dx || b !== dy) { [dx, dy] = [a, b]; last = 'place'; } };
  stage.handle({ at: middle, to: (x, y) => go(x - X0 - wide / 2 + 12, y - Y0 - 34), axes: [{ label: 'Card to the right', min: -8, max: 232, step: 1, get: () => dx, set: (v) => go(v, dy) }, { label: 'Card down', min: -8, max: 94, step: 1, get: () => dy, set: (v) => go(dx, v) }] });
  stage.handle({ at: corner, way: 'sideways', to: (x) => size(x - X0 - dx), axes: [{ label: 'Width of the card', min: LEAST, max: MOST, step: 1, get: () => wide, set: size }] });
  stage.numbers(() => `${{ first: 'the first time', width: '[b:width] changed', color: 'color changed', place: '[a:place] changed' }[last]} | ${cost()} ms of work`);
  stage.slider({ label: 'Color of the card', color: 'd', min: 0, max: 100, step: 5, get: () => color, set: (v) => { if (v !== color) { color = v; last = 'color'; } }, say: (v) => `${v}% green` });
  return {
    checks: { all: () => !stage.held && last === 'width', paint: () => !stage.held && last === 'color', lift: () => !stage.held && last === 'place' },
    solve: {
      all: () => { size(190); stage.update(); }, paint: () => { color = 80; last = 'color'; stage.update(); }, lift: () => { go(70, 50); stage.update(); },
    },
    test: { layout, cost },
  };
});
