// Looking for a word in a text that is covered: a finger pulls the word along, and where it stops, letters are compared from its end. Good jumps need few stops.
visual('programming-word-jumps', (stage) => {
  const W = 360, H = 306, N = 24, SLOT = 14.6, LEFT = 4.8, TEXT = 38, WORD = 66, GRIP = 98, ROWS = 138, ROW = 15, SHOWN = 11;
  const SEARCHES = [['THE CAT SAT BY THE GATES', 'GATE'], ['OLD BOATS REST IN HARBOR', 'HARBOR'], ['A SMALL STONE IN THE SEA', 'STONE']];
  let which = 0, at, pull, stops, seen; // at: where the word begins. stops: where it was looked at. seen: letters that were uncovered
  const text = () => SEARCHES[which][0], word = () => SEARCHES[which][1], goal = () => text().indexOf(word()), most = () => N - word().length;
  const X = (i) => LEFT + (i + 0.5) * SLOT;
  const found = () => stops.at(-1) === goal(), passed = () => !stops.includes(goal()) && Math.max(...stops) > goal();
  /** Compares from the end of the word, until two letters differ. */
  function look() {
    if (found()) return;
    stops.push(at);
    for (let k = word().length - 1; k >= 0; k--) { seen.add(at + k); if (text()[at + k] !== word()[k]) break; }
  }
  function start() { [at, pull, stops, seen] = [0, null, [], new Set()]; look(); }
  start();
  const svg = stage.svg(W, H, 'A text with covered letters, a word under it that can be pulled along, and a line for each place where it stopped');
  const shapes = svg.group(), MONO = 'font-family:var(--mono);stroke:none;font-size:14px;font-weight:600;fill:var(--text)';
  const letter = (x, y, c) => shapes.add('text', { x, y: y + 5, class: 'middle', style: MONO }, c);
  function draw() {
    if (pull !== null && !stage.held) { pull = null; if (at !== stops.at(-1)) look(); }
    shapes.clear();
    const done = found(), over = passed();
    shapes.add('text', { x: LEFT, y: 16 }, over ? 'The text. You went past the word' : done ? 'The text. Found' : 'The text, covered');
    for (let i = 0; i < N; i++) {
      const here = (done || over) && i >= goal() && i < goal() + word().length, open = seen.has(i) || here, c = here ? (done ? 'd' : 'c') : open ? 'b' : 'f';
      shapes.add('rect', { x: X(i) - SLOT / 2 + 0.8, y: TEXT - 13, width: SLOT - 1.6, height: 26, rx: 3, class: `${c} area plain`, style: open ? '' : 'fill-opacity:.5' });
      if (open && text()[i] !== ' ') letter(X(i), TEXT, text()[i]);
      // A space is a sign too.
      if (open && text()[i] === ' ') shapes.add('path', { d: `M${X(i) - 4} ${TEXT + 4}v3h8v-3`, class: 'f' });
    }
    const x0 = pull ?? X(at) - SLOT / 2;
    [...word()].forEach((c, k) => {
      const on = pull === null && at === stops.at(-1) && seen.has(at + k), same = text()[at + k] === c;
      shapes.add('rect', { x: x0 + k * SLOT + 0.8, y: WORD - 13, width: SLOT - 1.6, height: 26, rx: 3, class: `${!on ? 'e' : same ? 'd' : 'c'} area` });
      letter(x0 + (k + 0.5) * SLOT, WORD, c);
    });
    if (!done) {
      const x = x0 + word().length * SLOT / 2;
      shapes.add('circle', { cx: x, cy: GRIP, r: 14, class: 'e halo' });
      shapes.add('circle', { cx: x, cy: GRIP, r: 8, class: 'e grip' });
    }
    // The stops so far, one under the other.
    stops.slice(-SHOWN).forEach((s, k) => {
      const y = ROWS + k * ROW;
      shapes.add('line', { x1: LEFT, x2: W - LEFT, y1: y, y2: y, class: 'grid' });
      shapes.add('rect', { x: X(s) - SLOT / 2, y: y - 5, width: word().length * SLOT, height: 10, rx: 4, class: `${s === goal() ? 'd' : 'e'} area` });
    });
  }
  stage.drawn(draw);
  const grip = stage.handle({
    at: () => [(pull ?? X(at) - SLOT / 2) + word().length * SLOT / 2, GRIP], way: 'sideways',
    to: (x) => { if (found()) return; pull = limit(x - word().length * SLOT / 2, LEFT, LEFT + most() * SLOT); at = Math.round((pull - LEFT) / SLOT); },
    axes: [{ label: 'Where the word begins', min: 0, max: N - 4, step: 1, get: () => at, set: (v) => { if (!found()) at = limit(v, 0, most()); }, say: (v) => `letter ${v + 1}` }],
  });
  stage.again.push(() => grip.show(!found()));
  stage.numbers(() => {
    const n = stops.length, count = `${n} ${n === 1 ? 'stop' : 'stops'}`;
    if (found()) return `[d:Found] after **${count}** | one by one: ${goal() + 1}`;
    const sign = text()[stops.at(-1) + word().length - 1];
    return `${count} | over the last letter: ${sign === ' ' ? 'a space' : `[b:${sign}]`}`;
  });
  // For a keyboard, which has nothing to let go of.
  const keyed = stage.buttons([['Look here', () => { if (at !== stops.at(-1)) look(); }]]), waits = () => keyed.show(pull === null && at !== stops.at(-1));
  stage.again.push(waits);
  waits();
  stage.buttons([['Next search', () => { which = (which + 1) % SEARCHES.length; start(); }], ['Start again', start]]);
  const BEST = [[4, 8, 12, 13, 17, 19], [1, 5, 8, 14, 18], [5, 10]];
  const solve = (w) => () => { which = w; start(); for (const p of BEST[w]) { at = p; look(); } stage.update(); };
  const filmed = (w) => async (film) => {
    for (let n = 0; n < SEARCHES.length && which !== w; n++) await film.press('Next search', 0.3);
    if (stops.length > 1) await film.press('Start again', 0);
    const place = (p) => [LEFT + (p + word().length / 2) * SLOT, GRIP];
    for (const p of BEST[w]) await film.move(place(at), place(p), 0.35);
  };
  return {
    checks: { find: () => which === 0 && found() && !stage.held, few: () => which === 1 && found() && stops.length <= 7 && !stage.held, past: () => which === 2 && passed() && !stage.held },
    solve: { find: solve(0), few: solve(1), past: solve(2) },
    film: { find: filmed(0), few: filmed(1), past: filmed(2) },
  };
});
