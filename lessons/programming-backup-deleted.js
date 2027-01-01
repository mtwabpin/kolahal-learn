// Mirror, snapshot, backup: a tap adds each of them, and a button lets something go wrong. What is left of the letter?
visual('programming-backup-deleted', (stage) => {
  const W = 360, H = 268, INK = 'stroke:none;fill:var(--text)', DISKS = [24, 128], WIDE = 92, NOW = 78, SNAP = 158, AWAY = 246;
  let mirror = false, snap = false, backup = false, what = ''; // what went wrong: 'deleted', 'disk', 'fire' or ''
  const start = () => { [mirror, snap, backup, what] = [false, false, false, '']; };
  /** Whether a copy is still there: of today on disk 0 or 1, of the snapshot on them, or of the backup. */
  const safe = (d) => what !== 'fire' && !(what === 'disk' && d === 0);
  const now = (d) => (d ? mirror : true) && safe(d) && what !== 'deleted', old = (d) => snap && (d ? mirror : true) && safe(d);
  const left = () => [now(0) || now(1) ? (what === 'disk' ? 'on disk 2' : 'on the disk') : '', old(0) || old(1) ? 'in the snapshot' : '', backup ? 'in the backup' : ''].filter(Boolean);
  const svg = stage.svg(W, H, 'At home a disk with a letter, a place for a second disk and for snapshots, and elsewhere a place for a backup');
  stage.view.root.setAttribute('role', 'group');
  const g = svg.group();
  const turn = { mirror: () => { mirror = !mirror; what = ''; }, snap: () => { snap = !snap; what = ''; }, backup: () => { backup = !backup; what = ''; } };
  const AREAS = { mirror: [DISKS[1], 44, WIDE, 184], snap: [DISKS[0], SNAP - 8, WIDE, 70], backup: [AWAY + 5, 44, 92, 184] };
  const keys = Object.entries(AREAS).map(([name, [x, y, width, height]]) => {
    const e = svg.add('rect', { x, y, width, height, class: 'plain', role: 'switch', tabindex: 0, 'aria-label': { mirror: 'A second disk as a mirror', snap: 'Snapshots', backup: 'A backup elsewhere' }[name], style: 'pointer-events:all;cursor:pointer' });
    e.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); turn[name](); stage.update(); } });
    return [e, name];
  });
  const text = (x, y, words, c = 'middle', style = INK) => g.add('text', { x, y, class: c, style }, words);
  const cross = (x, y, w, h) => g.add('path', { d: `M${x} ${y}l${w} ${h}m0 ${-h}l${-w} ${h}`, class: 'c bold' });
  /** A sheet of paper with the letter on it, or its empty place. */
  function paper(x, y, is, c) {
    g.add('path', { d: `M${x} ${y}h28l10 10v32h-38z`, class: is ? `${c} area bold` : 'c dashed' });
    if (is) g.add('path', { d: `M${x + 7} ${y + 16}h22m-22 8h24m-24 8h17`, class: c });
  }
  const plus = (x, y, words) => { text(x, y, '+', 'middle strong'); text(x, y + 20, words); };
  stage.drawn(() => {
    g.clear();
    const fire = what === 'fire';
    g.add('rect', { x: 12, y: 6, width: 220, height: 256, rx: 12, class: fire ? 'c dashed bold' : 'f' });
    g.add('rect', { x: AWAY - 6, y: 6, width: 114, height: 256, rx: 12, class: 'f' });
    text(122, 28, fire ? 'At home: burned down' : 'At home', 'middle strong');
    text(AWAY + 51, 28, 'Elsewhere', 'middle strong');
    DISKS.forEach((x, d) => {
      const is = d ? mirror : true, bad = is && !safe(d);
      g.add('rect', { x, y: 44, width: WIDE, height: 184, rx: 8, class: bad ? 'c dashed bold' : is ? 'e area' : 'f dashed' });
      if (!is) { plus(x + WIDE / 2, 126, 'Mirror'); return; }
      text(x + WIDE / 2, 248, `Disk ${d + 1}`);
      text(x + WIDE / 2, 64, 'Today');
      paper(x + 27, NOW, now(d), 'a');
      if (d === 0 || snap) g.add('path', { d: `M${x} ${SNAP - 16}h${WIDE}`, class: 'grid' });
      if (snap) { text(x + WIDE / 2, SNAP + 2, 'Snapshot'); paper(x + 27, SNAP + 14, old(d), 'b'); } else if (d === 0) plus(x + WIDE / 2, SNAP + 24, 'Snapshot');
      if (bad) cross(x + 8, 52, WIDE - 16, 168);
    });
    g.add('rect', { x: AWAY + 5, y: 44, width: 92, height: 184, rx: 8, class: backup ? 'e area' : 'f dashed' });
    if (backup) { text(AWAY + 51, 64, 'Backup'); paper(AWAY + 32, NOW, true, 'd'); text(AWAY + 51, 150, 'of last'); text(AWAY + 51, 168, 'night'); } else plus(AWAY + 51, 126, 'Backup');
    for (const [e, name] of keys) e.setAttribute('aria-checked', { mirror, snap, backup }[name]);
  });
  const inside = (x, y, [a, b, w, h]) => x >= a && x <= a + w && y >= b && y <= b + h;
  stage.tap((x, y) => { const name = ['snap', 'mirror', 'backup'].find((n) => inside(x, y, AREAS[n])); if (name) { turn[name](); stage.update(); } });
  stage.numbers(() => (!what ? 'Tap a place with + to add it' : left().length ? `The letter is still there: **${left().join(', ')}**` : 'The letter is **gone**'));
  const wrong = (name) => () => { what = name; };
  stage.buttons([['Delete it', wrong('deleted')], ['Disk 1 breaks', wrong('disk')], ['Fire', wrong('fire')]]);
  const to = (m, s, b, w) => () => { [mirror, snap, backup, what] = [m, s, b, w]; stage.update(); };
  const mid = ([x, y, w, h]) => [x + w / 2, y + h / 2];
  const add = (film, name) => film.tap(...mid(AREAS[name]));
  return {
    checks: { disk: () => mirror && !snap && !backup && what === 'disk', both: () => mirror && !snap && !backup && what === 'deleted', snap: () => snap && !backup && what === 'deleted', fire: () => backup && what === 'fire' },
    solve: { disk: to(true, false, false, 'disk'), both: to(true, false, false, 'deleted'), snap: to(true, true, false, 'deleted'), fire: to(true, true, true, 'fire') },
    film: {
      disk: async (film) => { await add(film, 'mirror'); await film.press('Disk 1 breaks', 0.4); },
      both: (film) => film.press('Delete it', 0.4),
      snap: async (film) => { await add(film, 'snap'); await film.press('Delete it', 0.4); },
      fire: async (film) => { await add(film, 'backup'); await film.press('Fire', 0.5); },
    },
  };
});
