// A name is only a pointer: a name is pulled to another folder, and the end of its arrow to another file. The blocks of the disk stay where they are.
visual('programming-file-names', (stage) => {
  const W = 360, H = 322, LEFT = 12, P = 28, DISK = 264, INK = 'stroke:none;fill:var(--text)';
  const TOP = [18, 138], TALL = 104, MID = 130, FOLDERS = ['Home', 'Trip'], NAMES = ['sea.jpg', 'copy.jpg'], LISTS = [[2, 3, 5], [7, 8, 10]], HUES = ['a', 'b'];
  let names, files, wrote, kept, pull = null; // pull: { n, what: 'name' or 'end', x, y }
  const start = () => { names = [{ on: true, folder: 0, to: 0 }, { on: false, folder: 0, to: 1 }]; files = [true, false]; [wrote, kept] = [0, false]; };
  start();
  const count = (f) => names.filter((n) => n.on && n.to === f).length;
  /** A file without a name is gone: its blocks are free again. */
  const tidy = () => { files = files.map((there, f) => there && count(f) > 0); };
  const move = (n, folder) => { if (folder !== names[n].folder) { names[n].folder = folder; wrote = 0; } };
  const point = (n, to) => { if (files[to] && to !== names[n].to) { names[n].to = to; wrote = 0; tidy(); } };
  function copy() {
    const [first, second] = names;
    if (second.on) { kept = first.to === second.to; second.on = false; wrote = 0; tidy(); return; }
    Object.assign(second, { on: true, folder: first.folder, to: 1 - first.to });
    files[second.to] = true;
    [wrote, kept] = [3, false];
  }
  const X = (i) => LEFT + P * (i + 0.5);
  const row = (n) => (n && names[0].on && names[0].folder === names[1].folder ? 1 : 0);
  const tag = (n) => [30, TOP[names[n].folder] + 34 + row(n) * 48], end = (n) => [208, TOP[names[n].to] + 29 + n * 50];
  const place = (n, what, home) => (pull?.n === n && pull.what === what ? [pull.x, pull.y] : home(n));
  const svg = stage.svg(W, H, 'Two folders with names, arrows from the names to files, and the disk with the blocks of the files');
  const g = svg.group(), arrows = NAMES.map(() => svg.arrow('e bold')), over = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const grip = ([x, y]) => { over.add('circle', { cx: x, cy: y, r: 13, class: 'e halo' }); over.add('circle', { cx: x, cy: y, r: 7, class: 'e grip' }); };
  function draw() {
    if (pull && !stage.held) { const { n, what, y } = pull; pull = null; if (what === 'name') move(n, y < MID ? 0 : 1); else point(n, y < MID ? 0 : 1); }
    g.clear();
    over.clear();
    FOLDERS.forEach((f, i) => {
      g.add('rect', { x: 6, y: TOP[i], width: 146, height: TALL, rx: 10, class: 'f' });
      text(12, TOP[i] - 4, f);
    });
    files.forEach((there, f) => {
      const y = TOP[f];
      g.add('rect', { x: 236, y, width: 118, height: TALL, rx: 10, class: there ? HUES[f] : 'f dashed' });
      if (!there) { text(295, y + 58, 'no file', 'middle'); return; }
      text(295, y + 24, `File ${14 + f}`, 'strong middle', INK);
      LISTS[f].forEach((b, k) => {
        g.add('rect', { x: 250 + k * 32, y: y + 38, width: 27, height: 26, rx: 4, class: 'e area' });
        text(263.5 + k * 32, y + 56, b, 'middle', INK);
      });
      text(295, y + 88, `${count(f)} ${count(f) === 1 ? 'name' : 'names'}`, 'middle');
    });
    for (let i = 0; i < 12; i++) {
      const f = LISTS.findIndex((l) => l.includes(i)), mine = f >= 0 && files[f], other = f < 0 && [0, 1, 6, 11].includes(i);
      g.add('rect', { x: X(i) - 12, y: DISK, width: 24, height: 34, rx: 4, class: mine ? `${HUES[f]} area` : other ? 'f area plain' : 'f dashed' });
      if (mine) text(X(i), DISK + 22, LISTS[f].indexOf(i) + 1, 'middle', INK);
      text(X(i), DISK + 49, i, 'middle');
    }
    names.forEach((name, n) => {
      if (!name.on) { arrows[n].show(false); return; }
      const [x, y] = place(n, 'name', tag), e = place(n, 'end', end);
      over.add('rect', { x: x - 18, y: y - 17, width: 128, height: 34, rx: 8, class: 'e', style: 'fill:var(--card)' });
      over.add('rect', { x: x - 18, y: y - 17, width: 128, height: 34, rx: 8, class: 'e area' });
      over.add('text', { x: x + 20, y: y + 5, style: INK }, NAMES[n]);
      arrows[n].to(x + 110, y, e[0] + 26, e[1]);
      grip([x, y]);
      grip(e);
    });
  }
  stage.drawn(draw);
  const grips = NAMES.flatMap((name, n) => [
    stage.handle({
      at: () => place(n, 'name', tag), to: (x, y) => { pull = { n, what: 'name', x: limit(x, 24, 240), y: limit(y, 20, 240) }; },
      axes: [{ label: `Folder of ${name}`, min: 0, max: 1, step: 1, get: () => names[n].folder, set: (v) => move(n, v), say: (v) => FOLDERS[v] }],
    }),
    stage.handle({
      at: () => place(n, 'end', end), to: (x, y) => { pull = { n, what: 'end', x: limit(x, 160, 320), y: limit(y, 20, 240) }; },
      axes: [{ label: `File that ${name} points to`, min: 0, max: 1, step: 1, get: () => names[n].to, set: (v) => point(n, v), say: (v) => `file ${14 + v}` }],
    }),
  ]);
  const show = () => { for (const i of [2, 3]) grips[i].show(names[1].on); };
  stage.again.push(show);
  show();
  stage.numbers(() => `Blocks written by the last step: **${wrote}**`);
  stage.buttons([[() => (names[1].on ? 'Delete copy.jpg' : 'Copy sea.jpg'), copy], ['Start again', start]]);
  const from = (...steps) => () => { start(); pull = null; for (const s of steps) s(); stage.update(); };
  const moved = () => move(0, 1), linked = () => point(1, 0);
  return {
    checks: {
      move: () => !pull && names[0].folder === 1,
      copy: () => names[1].on && names[0].to !== names[1].to,
      two: () => !pull && names[1].on && names[0].to === names[1].to,
      one: () => kept && !names[1].on,
    },
    solve: { move: from(moved), copy: from(moved, copy), two: from(moved, copy, linked), one: from(moved, copy, linked, copy) },
  };
});
