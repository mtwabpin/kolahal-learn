// A pool: six disks in groups. A tap breaks a disk. A group can spare some, and when one group is gone, the whole pool is.
visual('programming-pool-layout', (stage) => {
  const W = 360, H = 258, INK = 'stroke:none;fill:var(--text)', DISK = 44, TOP = 128, TALL = 76;
  const LAYOUTS = [{ name: 'mirror', size: 2, spare: 1 }, { name: 'raidz1', size: 3, spare: 1 }, { name: 'raidz2', size: 6, spare: 2 }];
  let kind = 0, broken = Array(6).fill(false);
  const fix = () => { broken = Array(6).fill(false); };
  const groups = (k = kind) => Array.from({ length: 6 / LAYOUTS[k].size }, (_, i) => Array.from({ length: LAYOUTS[k].size }, (__, j) => i * LAYOUTS[k].size + j));
  const hurt = (group, list = broken) => group.filter((d) => list[d]).length, dead = (group, list) => hurt(group, list) > LAYOUTS[kind].spare;
  const lost = (list = broken) => groups().some((group) => dead(group, list)), count = () => broken.filter(Boolean).length;
  const room = () => groups().length * (LAYOUTS[kind].size - LAYOUTS[kind].spare);
  /** How many of the 15 pairs of disks may fail together. */
  const pairs = () => { let n = 0; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) if (!lost(broken.map((_, d) => d === a || d === b))) n++; return n; };
  const GAP = [14, 20, 0], X = (d) => { const { size } = LAYOUTS[kind], n = 6 / size, wide = 6 * 50 + (n - 1) * GAP[kind]; return 180 - wide / 2 + 3 + d * 50 + Math.floor(d / size) * GAP[kind]; };
  const svg = stage.svg(W, H, 'A pool of six disks in groups, with the disks that are broken');
  stage.view.root.setAttribute('role', 'group');
  const g = svg.group();
  const hit = (d) => { broken[d] = !broken[d]; };
  const keys = broken.map((_, d) => {
    const e = svg.add('rect', { y: TOP, width: DISK, height: TALL, class: 'plain', role: 'switch', tabindex: 0, 'aria-label': `Break disk ${d + 1}`, style: 'pointer-events:all;cursor:pointer' });
    e.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); hit(d); stage.update(); } });
    return e;
  });
  stage.drawn(() => {
    g.clear();
    const gone = lost();
    g.add('rect', { x: 12, y: 8, width: 336, height: 48, rx: 10, class: gone ? 'c area bold' : 'd area bold' });
    g.add('text', { x: 180, y: 28, class: 'middle strong', style: INK }, gone ? 'The pool is lost, with all files' : 'The pool works');
    g.add('text', { x: 180, y: 46, class: 'middle', style: INK }, groups().length > 1 ? 'Each large file is in all groups' : 'One group holds everything');
    for (const group of groups()) {
      const x = X(group[0]) - 6, wide = X(group.at(-1)) + DISK + 6 - x, bad = dead(group), left = LAYOUTS[kind].spare - hurt(group);
      g.add('path', { d: `M${x + wide / 2} 57V92`, class: bad ? 'c dashed bold' : 'd bold' });
      g.add('rect', { x, y: 92, width: wide, height: 158, rx: 10, class: bad ? 'c dashed bold' : 'e' });
      g.add('text', { x: x + wide / 2, y: 114, class: 'middle strong', style: INK }, LAYOUTS[kind].name);
      g.add('text', { x: x + wide / 2, y: 228, class: 'middle', style: INK }, bad ? 'group lost' : wide > 200 ? `${left || 'none'} more may fail` : `spare: ${left}`);
      for (const d of group) {
        g.add('rect', { x: X(d), y: TOP, width: DISK, height: TALL, rx: 7, class: broken[d] ? 'c dashed bold' : 'a area' });
        g.add('text', { x: X(d) + DISK / 2, y: TOP + 20, class: 'middle', style: INK }, d + 1);
        if (broken[d]) g.add('path', { d: `M${X(d) + 11} ${TOP + 34}l22 26m0 -26l-22 26`, class: 'c bold' });
        else for (const y of [34, 46, 58]) g.add('path', { d: `M${X(d) + 9} ${TOP + y}h26`, class: 'a' });
        svg.set(keys[d], { x: X(d), 'aria-checked': broken[d] });
      }
    }
  });
  stage.tap((x, y) => {
    const d = [0, 1, 2, 3, 4, 5].find((i) => Math.abs(X(i) + DISK / 2 - x) <= 25);
    if (d !== undefined && y > TOP - 12 && y < TOP + TALL + 12) { hit(d); stage.update(); }
  });
  stage.numbers(() => `Room: **${room()}** of 6 disks | pairs that may fail: **${pairs()}** of 15`);
  stage.choice({ label: 'Groups', options: ['3 mirrors', '2 raidz1', '1 raidz2'], get: () => kind, set: (v) => { kind = v; fix(); } });
  stage.buttons([['New disks', fix]]);
  const to = (k, ...list) => () => { kind = k; fix(); for (const d of list) hit(d); stage.update(); };
  const taps = async (film, ...list) => { for (const d of list) await film.tap(X(d) + DISK / 2, TOP + 48); };
  return {
    checks: { most: () => kind === 0 && count() === 3 && !lost(), pair: () => kind === 0 && count() === 2 && lost(), third: () => kind === 2 && count() === 3 },
    solve: { most: to(0, 0, 3, 4), pair: to(0, 2, 3), third: to(2, 0, 3, 4) },
    film: {
      most: (film) => taps(film, 0, 3, 4),
      pair: async (film) => { if (count()) await film.press('New disks', 0.1); await taps(film, 2, 3); },
      third: async (film) => { await film.press('1 raidz2', 0.2); await taps(film, 0, 3, 4); },
    },
  };
});
