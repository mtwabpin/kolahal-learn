// From letters to words: a reader is pulled along a line of code and puts its signs together to words. One loose space can be pushed in anywhere.
visual('programming-compiler-words', (stage) => {
  const W = 360, H = 300, LINE = 't=15+60*60*h', END = LINE.length, TILE = 26, LEFT = 11, TOP = 46, READER = 104, LIST = 156, ROW = 29;
  const MONO = 'font-family:var(--mono);font-variant-ligatures:none;stroke:none;fill:var(--text)';
  const HUES = { name: 'a', number: 'b', sign: 'd' };
  let space = END, read = 1; // space: how many signs are before the loose space. read: how many tiles the reader has passed
  const text = () => `${LINE.slice(0, space)} ${LINE.slice(space)}`;
  const kindOf = (c) => (/[a-z]/i.test(c) ? 'name' : /\d/.test(c) ? 'number' : 'sign');
  /**
   * The tokenizer: goes from sign to sign, and takes more as long as they fit. Each word has its kind, its text and where it begins.
   * `over` is false for the last one when nothing behind it has been seen yet, so that it may still get longer.
   */
  function words(code, whole) {
    const out = [];
    for (let i = 0; i < code.length;) {
      if (code[i] === ' ') { i++; continue; }
      const kind = kindOf(code[i]), from = i++;
      if (kind !== 'sign') while (i < code.length && (kindOf(code[i]) === kind || kind === 'name' && kindOf(code[i]) === 'number') && code[i] !== ' ') i++;
      out.push({ kind, from, text: code.slice(from, i), over: kind === 'sign' || i < code.length || whole });
    }
    return out;
  }
  const now = () => words(text().slice(0, read), read === END + 1), count = () => now().filter((w) => w.over).length;

  const svg = stage.svg(W, H, 'A line of code, one tile for each character, a reader under it, and the list of words found so far');
  const g = svg.group(), X = (i) => LEFT + i * TILE;
  const write = (x, y, s, c = '', style = null) => g.add('text', { x, y, class: c, style }, s);
  stage.drawn(() => {
    g.clear();
    const line = text(), found = now();
    for (const w of found) g.add('rect', { x: X(w.from) + 1, y: TOP, width: w.text.length * TILE - 2, height: 38, rx: 7, class: `${HUES[w.kind]} ${w.over ? 'area bold' : 'dashed bold'}` });
    [...line].forEach((c, i) => {
      if (i >= read) g.add('rect', { x: X(i) + 1, y: TOP, width: TILE - 2, height: 38, rx: 7, class: 'grid' });
      if (c !== ' ') write(X(i) + TILE / 2, TOP + 26, c, 'middle', `${MONO};font-size:20px`);
    });
    // The loose space: a low bracket, as it is often drawn.
    const s = X(space) + TILE / 2;
    g.add('path', { d: `M${s - 7} ${TOP + 22}v6h14v-6`, class: 'e bold' });
    g.add('path', { d: `M${s} 26V${TOP - 2}`, class: 'e dashed' });
    write(s > 290 ? s - 18 : s + 18, 21, 'a space', s > 290 ? 'end' : '');
    g.add('circle', { cx: s, cy: 16, r: 14, class: 'e halo' });
    g.add('circle', { cx: s, cy: 16, r: 8, class: 'e grip' });
    const r = X(read);
    g.add('path', { d: `M${r} ${TOP - 4}V${READER}`, class: 'c bold' });
    g.add('circle', { cx: r, cy: READER, r: 14, class: 'c halo' });
    g.add('circle', { cx: r, cy: READER, r: 8, class: 'c grip' });
    write(r > 250 ? r - 20 : r + 20, READER + 5, 'read up to here', r > 250 ? 'end' : '');
    write(LEFT, LIST - 14, 'The words, in order');
    found.forEach((w, i) => {
      const x = LEFT + Math.floor(i / 5) * 174, y = LIST + (i % 5) * ROW;
      write(x + 17, y + 17, i + 1, 'end');
      g.add('rect', { x: x + 24, y, width: 50, height: 24, rx: 6, class: `${HUES[w.kind]} ${w.over ? 'area' : 'dashed'}` });
      write(x + 49, y + 17, w.text, 'middle', `${MONO};font-size:15px`);
      write(x + 82, y + 17, w.over ? w.kind : `${w.kind} so far`);
    });
  });
  const setRead = (v) => { read = limit(Math.round(v), 0, END + 1); }, setSpace = (v) => { space = limit(Math.round(v), 0, END); };
  stage.handle({
    at: () => [X(read), READER], way: 'sideways', to: (x) => setRead((x - LEFT) / TILE),
    axes: [{ label: 'Characters read', min: 0, max: END + 1, step: 1, get: () => read, set: setRead }],
  });
  stage.handle({
    at: () => [X(space) + TILE / 2, 16], way: 'sideways', to: (x) => setSpace((x - LEFT) / TILE - 0.5),
    axes: [{ label: 'Place of the space', min: 0, max: END, step: 1, get: () => space, set: setSpace, say: (v) => `after ${v} characters` }],
  });
  stage.numbers(() => `Tiles read: **${read}** of ${END + 1} | finished words: **${count()}**`);
  const go = (r, s) => () => { [read, space] = [r, s]; stage.update(); };
  const end = () => read === END + 1;
  return {
    checks: {
      fifteen: () => now().some((w) => w.text === '15' && w.over),
      all: () => end() && count() === 9,
      torn: () => end() && count() === 10,
    },
    solve: { fifteen: go(5, END), all: go(END + 1, END), torn: go(END + 1, 6) },
  };
});
