// Striping: a file is dealt out over one to four disks. Writing gets faster with each, and so does the number of computers that lose everything.
visual('programming-raid-stripe', (stage) => {
  const W = 360, H = 306, LEFT = 12, PARTS = 8, MOST = 4, STEP = 84, DISK = 76, TOP = 74, TALL = 100, FAIL = 0.1, INK = 'stroke:none;fill:var(--text)';
  let mode = 0, count = 1, broken = -1; // mode: 1 for a mirror. broken: the disk that is broken, or -1
  /** The parts of the file on disk d. */
  const on = (d) => Array.from({ length: PARTS }, (_, k) => k).filter((k) => mode || k % count === d);
  const seconds = () => (mode ? PARTS : PARTS / count);
  /** The chance that the file is lost in a year: when any of the disks fails, or only when all do. */
  const chance = () => (mode ? FAIL ** count : 1 - (1 - FAIL) ** count);
  const gone = (k) => broken >= 0 && (!mode || count === 1) && k % count === broken;
  const svg = stage.svg(W, H, 'A file of eight parts, the disks that hold them, how long writing takes, and a hundred computers with those that lose the file');
  const g = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const X = (d) => LEFT + STEP * d;
  stage.drawn(() => {
    g.clear();
    text(LEFT, 14, 'The file');
    for (let k = 0; k < PARTS; k++) {
      g.add('rect', { x: LEFT + 42 * k, y: 20, width: 38, height: 26, rx: 5, class: gone(k) ? 'c dashed bold' : 'a area' });
      if (gone(k)) g.add('path', { d: `M${LEFT + 42 * k + 13} 27l12 12m0 -12l-12 12`, class: 'c bold' });
      else text(LEFT + 42 * k + 19, 38, k + 1, 'middle', INK);
    }
    for (let d = 0; d < MOST; d++) {
      const is = d < count;
      text(X(d) + DISK / 2, TOP - 7, is ? `Disk ${d + 1}` : '', 'middle', INK);
      g.add('rect', { x: X(d), y: TOP, width: DISK, height: TALL, rx: 8, class: !is ? 'f dashed' : d === broken ? 'c dashed bold' : 'e area' });
      if (!is) continue;
      on(d).forEach((k, i) => {
        const x = X(d) + 6 + (i % 2) * 33, y = TOP + 6 + Math.floor(i / 2) * 23;
        if (d === broken) return;
        g.add('rect', { x, y, width: 31, height: 20, rx: 4, class: 'a area' });
        text(x + 15.5, y + 15, k + 1, 'middle', INK);
      });
      if (d === broken) g.add('path', { d: `M${X(d) + 10} ${TOP + 10}L${X(d) + DISK - 10} ${TOP + TALL - 10}M${X(d) + DISK - 10} ${TOP + 10}L${X(d) + 10} ${TOP + TALL - 10}`, class: 'c bold' });
    }
    g.add('circle', { cx: X(count - 1) + DISK, cy: TOP + TALL / 2, r: 8, class: 'e grip' });
    text(LEFT, 196, `Writing it ${broken < 0 ? 'takes' : 'took'} ${seconds() === PARTS / 3 ? 'almost 3' : seconds()} s`);
    g.add('rect', { x: LEFT, y: 203, width: 336, height: 10, rx: 5, class: 'f area plain' });
    g.add('rect', { x: LEFT, y: 203, width: 336 * seconds() / PARTS, height: 10, rx: 5, class: 'b solid plain' });
    const lost = Math.round(chance() * 100);
    text(LEFT, 238, `Of 100 such computers, ${lost || 'fewer than 1'} lose${lost === 1 || !lost ? 's' : ''} the file in a year`);
    for (let i = 0; i < 100; i++) g.add('rect', { x: LEFT + Math.floor(i / 4) * 13.5, y: 246 + (i % 4) * 14, width: 11, height: 11, rx: 2, class: i < lost ? 'c solid plain' : 'f area plain' });
  });
  const add = (n) => { count = limit(Math.round(n), 1, MOST); broken = -1; };
  stage.handle({
    at: () => [X(count - 1) + DISK, TOP + TALL / 2], way: 'sideways', to: (x) => add((x - LEFT - DISK) / STEP + 1),
    axes: [{ label: 'Number of disks', min: 1, max: MOST, step: 1, get: () => count, set: add }],
  });
  const hit = (d) => { broken = broken === d ? -1 : d; };
  stage.tap((x, y) => {
    const d = Math.floor((x - LEFT) / STEP);
    if (y > TOP && y < TOP + TALL && d >= 0 && d < count) { hit(d); stage.update(); }
  });
  stage.numbers(() => 'Example: in a year, **10 of 100** disks fail');
  stage.choice({ label: 'How the file is laid on the disks', options: ['Striped', 'Mirrored'], get: () => mode, set: (v) => { [mode, broken] = [v, -1]; } });
  stage.buttons([['Break a disk', () => hit(broken < 0 ? count - 1 : broken)]]);
  const to = (m, n, b) => () => { [mode, count, broken] = [m, n, b]; stage.update(); };
  return {
    checks: { fast: () => !mode && count === 4 && broken < 0, holes: () => !mode && count > 1 && broken >= 0, safe: () => mode === 1 && count === 2 },
    solve: { fast: to(0, 4, -1), holes: to(0, 4, 1), safe: to(1, 2, -1) },
    film: {
      fast: (film) => film.set(0, 4),
      holes: async (film) => { if (count < 2) await film.set(0, 4); await film.tap(X(1) + 30, TOP + 80); },
      safe: async (film) => { await film.press('Mirrored', 0.3); await film.set(0, 2); },
    },
  };
});
