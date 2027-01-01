// A file is blocks and a list: its end is pulled, and each 4 KB it takes one more block of the disk. The last one is rarely full.
visual('programming-file-blocks', (stage) => {
  const W = 360, H = 258, SIZE = 4, MOST = 24, KB = 12, LEFT = 12, P = 28, DISK = 192; // a block has 4 KB, and 1 KB of the file is 12 units long
  const FREE = [2, 3, 5, 8, 9, 11], INK = 'stroke:none;fill:var(--text)';
  let size = 3;
  const count = () => Math.ceil(size / SIZE), filled = (k) => Math.min(size - k * SIZE, SIZE); // KB in piece k
  const X = (i) => LEFT + P * (i + 0.5), cell = (k) => LEFT + 15 + k * 36;
  const svg = stage.svg(W, H, 'A file, the list of its blocks, and a disk of twelve numbered blocks');
  const g = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const arrows = FREE.map(() => svg.arrow('e'));
  stage.drawn(() => {
    g.clear();
    text(LEFT, 14, 'The file');
    text(LEFT, 92, 'Its list');
    text(LEFT, 182, 'The disk');
    for (let k = 0; k < count(); k++) {
      const x = LEFT + k * SIZE * KB;
      g.add('rect', { x, y: 24, width: filled(k) * KB, height: 32, rx: 3, class: 'a area' });
      if (k < count() - 1 || filled(k) === SIZE) text(x + filled(k) * KB / 2, 45, k + 1, 'middle', INK);
      g.add('rect', { x: cell(k) - 14, y: 100, width: 28, height: 26, rx: 4, class: 'e area' });
      text(cell(k), 118, FREE[k], 'middle', INK);
    }
    for (let i = 0; i < 12; i++) {
      const k = FREE.indexOf(i), mine = k >= 0 && k < count(), x = X(i) - 12;
      if (mine) g.add('rect', { x, y: DISK, width: 24 * filled(k) / SIZE, height: 34, rx: 3, class: 'a area plain', style: 'fill-opacity:.5' });
      g.add('rect', { x, y: DISK, width: 24, height: 34, rx: 4, class: mine ? 'a' : k < 0 ? 'f area plain' : 'f dashed' });
      if (mine) text(X(i), DISK + 22, k + 1, 'middle', INK);
      text(X(i), DISK + 49, i, 'middle');
    }
    arrows.forEach((a, k) => { if (k < count()) a.to(cell(k), 128, X(FREE[k]), DISK - 3, 9); else a.show(false); });
    g.add('circle', { cx: LEFT + size * KB, cy: 40, r: 14, class: 'e halo' });
    g.add('circle', { cx: LEFT + size * KB, cy: 40, r: 8, class: 'e grip' });
  });
  stage.handle({
    at: () => [LEFT + size * KB, 40], way: 'sideways', to: (x) => { size = limit(Math.round((x - LEFT) / KB), 1, MOST); },
    axes: [{ label: 'Length of the file', min: 1, max: MOST, step: 1, get: () => size, set: (v) => { size = v; }, say: (v) => `${v} KB` }],
  });
  stage.numbers(() => `File: **${size} KB** | on the disk: **${count() * SIZE} KB** | empty: **${count() * SIZE - size} KB**`);
  const set = (v) => () => { size = v; stage.update(); };
  return {
    checks: { three: () => count() === 3, full: () => size === 16, over: () => size === 17 },
    solve: { three: set(10), full: set(16), over: set(17) },
  };
});
