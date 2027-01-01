// Halve the answer, not the list: the right edge of a note is pulled, and the words wrap. Each width that was tried rules out all on one side of it.
visual('programming-cut-halve', (stage) => {
  const W = 360, H = 292, LEFT = 10, CHAR = 7.4, LEAST = 13, MOST = 44, TOP = 10, LINE = 18, STRIP = 234;
  const WORDS = 'Water the plants by the window, feed the cat twice a day, and leave the key under the blue pot by the door'.split(' ');
  /** The lines of the note when a line has room for [wide] letters: each word goes on the line if it still fits. */
  function lines(wide) {
    const out = [''];
    for (const w of WORDS) { const s = out.at(-1) ? `${out.at(-1)} ${w}` : w; if (s.length <= wide) out[out.length - 1] = s; else out.push(w); }
    return out;
  }
  let most = 4, at = MOST, low, high, looks, held = false, tried = MOST; // tried: the width for which the words stand now: they move only when the finger lets go. low: the widest that is too narrow. high: the narrowest that is enough
  const fits = (w) => lines(w).length <= most, done = () => high - low === 1;
  const start = () => { [low, high, looks, at, tried] = [LEAST - 1, MOST, 0, MOST, MOST]; };
  /** A width is tried when the finger lets go. One that is clear already tells nothing new. */
  function look() { tried = at; if (at <= low || at >= high) return; looks++; if (fits(at)) high = at; else low = at; }
  start();
  const svg = stage.svg(W, H, 'A note whose right edge can be pulled, and under it a strip with all widths, tried and open'), shapes = svg.group();
  const X = (w) => LEFT + w * CHAR;
  stage.drawn(() => {
    shapes.clear();
    const wait = tried !== at, rows = lines(tried), ok = rows.length <= most, tall = Math.max(rows.length, most) * LINE + 8;
    shapes.add('rect', { x: 3, y: TOP - 6, width: X(at) + 2, height: tall + 2, rx: 6, class: 'f area', style: 'fill-opacity:.12' });
    rows.map((t) => (wait ? t.slice(0, at) : t)).forEach((t, i) => shapes.add('text', { x: LEFT, y: TOP + 13 + i * LINE, textLength: round(t.length * CHAR, 1), class: i >= most ? 'c' : '', style: `${wait ? 'opacity:.35;' : ''}font-family:var(--mono);font-variant-ligatures:none;font-size:12px;stroke:none;white-space:pre${i >= most ? ';font-weight:700' : ';fill:var(--text)'}` }, t));
    shapes.add('line', { x1: 3, x2: X(at) + 5, y1: TOP + 2 + most * LINE, y2: TOP + 2 + most * LINE, class: 'f dashed' });
    shapes.add('line', { x1: X(at) + 5, x2: X(at) + 5, y1: TOP - 6, y2: STRIP - 4, class: `${wait ? 'e' : ok ? 'd' : 'c'} bold` });
    // The strip: a place for each width, right under the edge.
    for (let w = LEAST; w <= MOST; w++) {
      const kind = w <= low ? 'c area' : w >= high ? 'd area' : 'grid';
      shapes.add('rect', { x: X(w) - CHAR / 2 + 5.5, y: STRIP, width: CHAR - 1, height: 22, rx: 2, class: kind, style: w > low && w < high ? null : 'stroke-width:1' });
    }
    if (low >= LEAST + 4) shapes.add('text', { x: X(LEAST) - 2, y: STRIP + 39, class: 'c' }, 'too narrow');
    if (high <= MOST - 4) shapes.add('text', { x: X(MOST) + 6, y: STRIP + 39, class: 'd end' }, 'fits');
    if (!done()) {
      const m = X(low + Math.floor((high - low) / 2)) + 5;
      if (low < LEAST + 4 || m > 130) if (high > MOST - 4 || m < 290) shapes.add('text', { x: m, y: STRIP + 52, class: 'e middle' }, 'middle');
      shapes.add('path', { d: `M${m} ${STRIP + 26}l6 11h-12z`, class: 'e solid' });
    }
    shapes.add('circle', { cx: X(at) + 5, cy: 204, r: 14, class: 'e halo' });
    shapes.add('circle', { cx: X(at) + 5, cy: 204, r: 8, class: 'e grip' });
  });
  stage.handle({
    at: () => [X(at) + 5, 204], way: 'sideways',
    to: (x) => { held = true; at = limit(Math.round((x - 5 - LEFT) / CHAR), LEAST, MOST); },
    axes: [{ label: 'Width of the note', min: LEAST, max: MOST, step: 1, get: () => at, set: (v) => { at = v; look(); }, say: (v) => `${v} letters, ${lines(v).length} lines` }],
  });
  stage.again.push(() => { if (held && !stage.held) { held = false; look(); stage.draw(); } });
  stage.numbers(() => {
    const n = lines(at).length, open = high - low;
    return `${at} letters wide: ${tried !== at ? 'let go to try' : `[${n <= most ? 'd' : 'c'}:${n} lines]`} | ${looks} ${looks === 1 ? 'try' : 'tries'} | ${done() ? `[d:narrowest: ${high}]` : `${open} answers left`}`;
  });
  stage.choice({ label: 'How many lines there may be', options: ['4 lines', '5 lines', '6 lines'], get: () => most - 4, set: (i) => { most = i + 4; start(); } });
  stage.buttons([['Start again', start]]);
  const go = (list, lines_) => () => { if (lines_ && most !== lines_) { most = lines_; start(); } for (const w of list) { at = w; look(); } stage.update(); };
  const pull = (list, lines_) => async (film) => {
    if (lines_) await film.press(`${lines_} lines`);
    for (const w of list) if (w > low && w < high) await film.move([X(at) + 5, 204], [X(w) + 5, 204], 0.45);
  };
  return {
    checks: { both: () => !stage.held && low >= LEAST && high < MOST, narrow: () => !stage.held && most === 4 && done(), few: () => !stage.held && most === 5 && done() && looks <= 5 },
    solve: { both: go([20, 32]), narrow: go([26, 29, 27, 28]), few: () => { most = 5; start(); go([28, 20, 24, 22, 23])(); } },
    film: { both: pull([20, 32]), narrow: pull([26, 29, 27, 28]), few: pull([28, 20, 24, 22, 23], 5) },
  };
});
