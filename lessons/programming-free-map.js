// Where is there room: files are pulled off the disk and onto it. A map says which blocks are taken, and a file goes into the gaps, in pieces if it must.
visual('programming-free-map', (stage) => {
  const W = 360, H = 264, LEFT = 12, P = 28, ROWS = [88, 154], ALL = 24, EDGE = 74, INK = 'stroke:none;fill:var(--text)'; // above EDGE is off the disk
  const FILES = { A: [0, 1, 2, 3], B: [4, 5, 6], C: [7, 8, 9, 10], D: [12, 13, 14, 15], E: [19, 20, 21, 22], F: null }, NEED = 6;
  let files, owner, content, pull = null; // content stays when the owner has gone
  function start() {
    files = structuredClone(FILES);
    [owner, content] = [Array(ALL).fill(''), Array(ALL).fill('')];
    for (const [f, list] of Object.entries(files)) for (const i of list ?? []) owner[i] = content[i] = f;
  }
  start();
  const runs = (list) => list.reduce((out, i) => { if (out.at(-1)?.at(-1) === i - 1) out.at(-1).push(i); else out.push([i]); return out; }, []);
  const free = () => owner.flatMap((o, i) => (o ? [] : [i]));
  function drop(f) { for (const i of files[f] ?? []) owner[i] = ''; files[f] = null; }
  /** The first gap that is large enough, or else the largest gaps one after another. */
  function save() {
    if (files.F || free().length < NEED) return;
    const gaps = runs(free()), one = gaps.find((r) => r.length >= NEED);
    files.F = (one ?? gaps.sort((p, q) => q.length - p.length).flat()).slice(0, NEED).sort((p, q) => p - q);
    for (const i of files.F) owner[i] = content[i] = 'F';
  }
  const X = (i) => LEFT + P * (i % 12 + 0.5), Y = (i) => ROWS[i >= 12 ? 1 : 0];
  /** The middle of a file's longest part in one row. */
  function home(f) {
    if (!files[f]) return f === 'F' ? [99, 42] : [316, 42];
    const part = [0, 1].flatMap((r) => runs(files[f].filter((i) => (i >= 12 ? 1 : 0) === r))).sort((p, q) => q.length - p.length)[0];
    return [(X(part[0]) + X(part.at(-1))) / 2, Y(part[0]) + 17];
  }
  const svg = stage.svg(W, H, 'A disk of 24 blocks with five files and gaps, a sixth file that waits, and a map of the blocks that are taken');
  const g = svg.group();
  const text = (x, y, words, c = '', style = null) => g.add('text', { x, y, class: c, style }, words);
  const hue = (f) => (f === 'F' ? 'b' : 'a');
  const strip = (f, x, y) => {
    const n = FILES[f]?.length ?? NEED;
    for (let k = 0; k < n; k++) {
      g.add('rect', { x: x + (k - n / 2) * P + 2, y: y - 17, width: 24, height: 34, rx: 4, class: hue(f), style: 'fill:var(--card)' });
      g.add('rect', { x: x + (k - n / 2) * P + 2, y: y - 17, width: 24, height: 34, rx: 4, class: `${hue(f)} area` });
      if (n % 2 === 0 || k !== (n - 1) / 2) text(x + (k - n / 2 + 0.5) * P, y + 5, f, 'middle', INK);
    }
  };
  const grip = (x, y) => { g.add('circle', { cx: x, cy: y, r: 7, class: 'e grip' }); };
  function draw() {
    if (pull && !stage.held) { const { f, y } = pull; pull = null; if (y < EDGE) drop(f); else if (f === 'F') save(); }
    g.clear();
    text(LEFT, 14, 'Waiting');
    text(348, 14, 'Bin', 'end');
    g.add('path', { d: 'M302 28H330M311 28V23H321V28M305 28L308 58H324L327 28M312 35V51M320 35V51', class: 'f' });
    for (let i = 0; i < ALL; i++) {
      const o = owner[i], lifted = pull?.f === o && o;
      g.add('rect', { x: X(i) - 12, y: Y(i), width: 24, height: 34, rx: 4, class: !o || lifted ? 'f dashed' : `${hue(o)} area` });
      const under = Object.keys(files).some((f) => files[f] && pull?.f !== f && Math.abs(home(f)[0] - X(i)) < 3 && Math.abs(home(f)[1] - Y(i) - 17) < 3);
      if (content[i] && !under) text(X(i), Y(i) + 22, content[i], 'middle', o ? INK : 'stroke:none;opacity:.75');
      text(X(i), Y(i) + 49, i, 'middle');
      g.add('rect', { x: LEFT + i * 14 + 1, y: 236, width: 12, height: 16, rx: 2, class: o ? 'e solid' : 'e' });
    }
    text(LEFT, 228, 'The map: a filled square is a block that is taken');
    for (const f of Object.keys(files)) {
      if (pull?.f === f) continue;
      const [x, y] = home(f);
      if (!files[f]) { if (f === 'F') strip(f, x, y); else continue; }
      grip(x, y);
    }
    if (pull) { strip(pull.f, pull.x, pull.y); grip(pull.x, pull.y); }
  }
  stage.drawn(draw);
  for (const f of Object.keys(FILES)) {
    const h = stage.handle({
      at: () => (pull?.f === f ? [pull.x, pull.y] : home(f)), to: (x, y) => { pull = { f, x: limit(x, 60, 300), y: limit(y, 20, 200) }; },
      axes: [{ label: `File ${f}: 1 is on the disk, 0 is not`, min: 0, max: 1, step: 1, get: () => (files[f] ? 1 : 0), set: (v) => { if (!v) drop(f); else if (f === 'F') save(); } }],
    });
    const show = () => h.show(f === 'F' || !!files[f]);
    stage.again.push(show);
    show();
  }
  const named = (list) => runs(list).map((r) => (r.length > 1 ? `${r[0]} to ${r.at(-1)}` : r[0])).join(', ');
  stage.numbers(() => `Free: **${free().length}** blocks | ${files.F ? `List of F: **${named(files.F)}**` : 'F needs **6**'}`);
  stage.buttons([['Start again', start]]);
  const from = (...steps) => () => { start(); pull = null; for (const s of steps) s(); stage.update(); };
  const without = (f) => () => drop(f);
  const OFF = [300, 42], ON = [180, 160];
  return {
    checks: {
      gone: () => !pull && !files.B && content[4] === 'B',
      pieces: () => !!files.F && runs(files.F).length === 2 && !content.includes('B'),
      whole: () => !!files.F && !pull && runs(files.F).length === 1,
    },
    solve: { gone: from(without('B')), pieces: from(without('B'), save), whole: from(without('B'), without('C'), save) },
    film: {
      gone: (film) => film.move(home('B'), OFF, 1.2),
      pieces: (film) => film.move(home('F'), ON, 1.3),
      whole: async (film) => { if (!files.F) await film.move(home('F'), ON, 0.9); await film.move(home('F'), [99, 42], 0.9); await film.move(home('C'), OFF, 0.9); await film.move(home('F'), ON, 1); },
    },
  };
});
