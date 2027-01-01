// What do three programs share? A fence is pulled down through the layers of a computer: what is above it each box has for itself, what is below is there once.
visual('programming-container-fence', (stage) => {
  const W = 360, H = 282, INK = 'stroke:none;fill:var(--text)', NAMES = ['Shop', 'Mail', 'Wiki'];
  const TOP = [30, 96, 162, 228], TALL = 42, GAP = [84, 150, 216]; // the layers, and where the fence can be
  const KINDS = ['Ordinary programs', 'Containers', 'Virtual machines'], BRINGS = ['only a program', 'a program and its files', 'a whole system'];
  let fence = 0, dead = -1, pull = null; // dead: the kernel that crashed, 0 to 2, or 0 when there is only one
  const X = (i) => 12 + 114 * i, kernels = () => (fence === 2 ? 3 : 1);
  const stopped = (i) => dead >= 0 && (kernels() === 1 || dead === i);
  const running = () => NAMES.filter((_, i) => !stopped(i)).length;
  function put(n) { if (n !== fence) [fence, dead] = [n, -1]; }
  const svg = stage.svg(W, H, 'Three programs on one computer, with layers for files, kernel and hardware, and a fence between what each has for itself and what all share');
  const g = svg.group(), over = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const block = (x, y, width, words, c, down) => {
    g.add('rect', { x, y, width, height: TALL, rx: 8, class: down ? 'c dashed bold' : `${c} area` });
    text(x + width / 2, y + TALL / 2 + 5, down ? `${words}: stopped` : words, 'middle', INK);
  };
  stage.drawn(() => {
    g.clear();
    over.clear();
    text(180, 16, KINDS[fence], 'strong middle');
    NAMES.forEach((name, i) => {
      if (fence) g.add('rect', { x: X(i) - 4, y: TOP[0] - 5, width: 116, height: GAP[fence] - TOP[0] + 1, rx: 12, class: 'e' });
      block(X(i) + 2, TOP[0], 104, name, 'a', stopped(i));
      if (fence > 0) block(X(i) + 2, TOP[1], 104, 'Its files', 'b', false);
      if (fence > 1) block(X(i) + 2, TOP[2], 104, 'Kernel', 'd', dead === i);
    });
    if (fence < 1) block(12, TOP[1], 336, 'Libraries and files, the same for all', 'b', false);
    if (fence < 2) block(12, TOP[2], 336, 'One kernel for all', 'd', dead >= 0);
    block(12, TOP[3], 336, fence === 2 ? 'Hypervisor and hardware' : 'Hardware', 'f', false);
    const y = pull && stage.held ? pull : GAP[fence];
    over.add('line', { x1: 4, x2: 356, y1: y, y2: y, class: 'e heavy' });
    over.add('circle', { cx: 180, cy: y, r: 14, style: 'fill:var(--card);stroke:none' });
    over.add('circle', { cx: 180, cy: y, r: 14, class: 'e halo' });
    over.add('circle', { cx: 180, cy: y, r: 8, class: 'e grip' });
  });
  stage.handle({
    at: () => [180, pull && stage.held ? pull : GAP[fence]], way: 'upright', to: (x, y) => { pull = limit(y, GAP[0], GAP[2]); put(Math.round((pull - GAP[0]) / 66)); },
    axes: [{ label: 'The fence', min: 0, max: 2, step: 1, get: () => fence, set: (v) => { pull = null; put(Math.round(v)); }, say: (v) => KINDS[v] }],
  });
  stage.tap((x, y) => { if (y > TOP[2] && y < TOP[2] + TALL) { dead = fence === 2 ? limit(Math.floor((x - 10) / 114), 0, 2) : 0; stage.update(); } });
  stage.numbers(() => `Each brings **${BRINGS[fence]}** | running: **${running()}** of 3`);
  stage.buttons([['Crash a kernel', () => { dead = kernels() === 3 ? 1 : 0; }], ['Start again', () => { dead = -1; }]]);
  const go = (f, d) => () => { [fence, dead, pull] = [f, d, null]; stage.update(); };
  return {
    checks: { container: () => fence === 1 && dead < 0, all: () => fence === 1 && dead >= 0, one: () => fence === 2 && dead >= 0 },
    solve: { container: go(1, -1), all: go(1, 0), one: go(2, 1) },
    film: {
      container: (film) => film.move([180, GAP[fence]], [180, GAP[1]], 1.2),
      all: (film) => film.press('Crash a kernel', 0.6),
      one: async (film) => { await film.move([180, GAP[fence]], [180, GAP[2]], 1.2); await film.press('Crash a kernel', 0.6); },
    },
  };
});
