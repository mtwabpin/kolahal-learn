// The power goes out in the middle of saving: a flash is moved along the writes. What is left of it is on the disk, the rest never gets there.
visual('programming-power-cut', (stage) => {
  const W = 360, H = 292, LEFT = 12, P = 28, DISK = 158, INK = 'stroke:none;fill:var(--text)', FROM = 30, TO = 330;
  const OLD = ['1', '9', '9', '8'], NEW = ['2', '0', '1', '5'], FILE = [3, 4, 5, 6], NEXT = 8, LEFTOVER = '7', ADDED = '3';
  const ORDERS = [['block 3', 'block 4', 'block 5', 'block 6'], ['list', 'map', 'data'], ['data', 'map', 'list']];
  let mode = 0, cut = 4; // cut: how many writes were done before the power went out
  const steps = () => ORDERS[mode].length, done = (what) => ORDERS[mode].indexOf(what) < cut;
  /** What is on the disk then: the list of the file, the content of its blocks, and whether the map says that block 8 is taken. */
  const disk = () => (mode
    ? { list: done('list') ? [...FILE, NEXT] : FILE, holds: [...NEW, done('data') ? ADDED : LEFTOVER], taken: done('map') }
    : { list: FILE, holds: OLD.map((o, k) => (k < cut ? NEW[k] : o)), taken: false });
  const read = () => { const { list, holds } = disk(); return list.map((_, k) => holds[k]).join(''); };
  const wrong = () => (mode ? mode === 1 && cut > 0 && cut < 3 : cut > 0 && cut < 4);
  const X = (i) => LEFT + P * (i + 0.5), at = () => FROM + (TO - FROM) * cut / steps();
  const svg = stage.svg(W, H, 'The writes of one save in a row with a flash between them, and what is on the disk afterwards');
  const g = svg.group(), arrows = [...FILE, NEXT].map(() => svg.arrow('e'));
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  stage.drawn(() => {
    const { list, holds, taken } = disk(), wide = (TO - FROM) / steps();
    g.clear();
    text(LEFT, 14, 'The writes, from left to right');
    ORDERS[mode].forEach((w, k) => {
      g.add('rect', { x: FROM + k * wide + 2, y: 26, width: wide - 4, height: 30, rx: 5, class: k < cut ? 'd area' : 'f dashed' });
      text(FROM + (k + 0.5) * wide, 46, w, 'middle', k < cut ? INK : 'stroke:none');
    });
    // The flash.
    const x = at();
    g.add('path', { d: `M${x} 22V62`, class: cut < steps() ? 'c bold' : 'f bold' });
    g.add('circle', { cx: x, cy: 76, r: 14, class: 'e grip' });
    g.add('path', { d: `M${x + 3} 66L${x - 5} 78H${x}L${x - 3} 86L${x + 5} 74H${x}Z`, style: 'fill:var(--card);stroke:none' });
    text(LEFT, 120, 'List');
    list.forEach((b, k) => {
      const fresh = k === 4;
      g.add('rect', { x: 82 + k * 32, y: 102, width: 28, height: 26, rx: 4, class: fresh ? 'd area' : 'e area' });
      text(96 + k * 32, 120, b, 'middle', INK);
    });
    for (let i = 0; i < 12; i++) {
      const k = i === NEXT ? 4 : FILE.indexOf(i), other = [0, 1, 9].includes(i), fresh = mode ? i === NEXT && done('data') : k >= 0 && k < cut;
      const mine = k >= 0 && k < 4 || i === NEXT && (list.length > 4 || fresh);
      g.add('rect', { x: X(i) - 12, y: DISK, width: 24, height: 34, rx: 4, class: fresh ? 'd area' : other ? 'f area plain' : mine ? (i === NEXT ? 'c area' : 'a area') : 'f dashed' });
      if (k >= 0) text(X(i), DISK + 22, i === NEXT ? holds[4] : holds[k], 'middle', mine ? INK : 'stroke:none;opacity:.75');
      text(X(i), DISK + 49, i, 'middle');
      const full = other || i >= 3 && i <= 6 || i === NEXT && taken;
      g.add('rect', { x: X(i) - 8, y: 214, width: 16, height: 12, rx: 2, class: full ? 'e solid' : 'e' });
    }
    arrows.forEach((a, k) => { if (k < list.length) a.to(96 + k * 32, 130, X(list[k]), DISK - 3, 8); else a.show(false); });
    text(LEFT, 246, 'The map: filled means taken');
    const all = cut === steps(), words = mode ? (wrong() ? 'the last digit is from a deleted file' : cut < 3 ? 'as before, nothing wrong' : 'saved') : all ? 'the new number' : cut ? 'neither old nor new' : 'the old number';
    text(LEFT, 278, `Read: ${read()}`, 'strong', INK);
    text(108, 278, words, wrong() ? 'c' : '');
  });
  const set = (v) => { cut = limit(Math.round(v), 0, steps()); };
  stage.handle({
    at: () => [at(), 76], way: 'sideways', to: (x) => set((x - FROM) / (TO - FROM) * steps()),
    axes: [{ label: 'Writes done before the power goes out', min: 0, max: 4, step: 1, get: () => cut, set }],
  });
  stage.numbers(() => (cut < steps() ? `Power cut after **${cut}** of ${steps()} writes` : 'All writes done, **no** power cut'));
  stage.choice({ label: 'What is saved', options: ['Overwrite', 'List first', 'Data first'], get: () => mode, set: (v) => { mode = v; cut = steps(); } });
  const go = (m, c) => () => { [mode, cut] = [m, c]; stage.update(); };
  return {
    checks: { half: () => mode === 0 && wrong(), foreign: () => mode === 1 && wrong(), safe: () => mode === 2 && cut > 0 && cut < 3 },
    solve: { half: go(0, 1), foreign: go(1, 1), safe: go(2, 1) },
    film: {
      foreign: async (film) => { await film.press('List first', 0.5); await film.set(0, 1); },
      safe: async (film) => { await film.press('Data first', 0.5); await film.set(0, 1); },
    },
  };
});
