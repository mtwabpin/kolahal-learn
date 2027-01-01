// Parity: three disks with bits and a fourth that makes the ones in each row even. A disk is pulled out, and its bits are found again from the others.
visual('programming-raid-parity', (stage) => {
  const W = 360, H = 312, N = 4, ROWS = 3, P = 3, LEFT = 10, STEP = 74, DISK = 66, TOP = 30, TALL = 218, OUT = 56, INK = 'stroke:none;fill:var(--text)';
  const MONO = 'stroke:none;fill:var(--text);font-family:var(--mono);font-size:22px;font-weight:600';
  let bits, guess, turned, pull; // bits[disk][row]. guess[disk]: null while it is there, else what was put into its places, or null for each
  const start = () => { [bits, guess, turned, pull] = [[[1, 0, 0], [1, 0, 1], [0, 1, 1], [0, 1, 0]], Array(N).fill(null), 0, Array(N).fill(0)]; };
  start();
  const gone = () => guess.filter(Boolean).length;
  const remove = (d) => { guess = guess.map((list, k) => (list || k === d ? Array(ROWS).fill(null) : null)); pull[d] = 0; }; // what was worked out on the way goes too: nothing wrote it to a disk
  const shown = (d, r) => (guess[d] ? guess[d][r] : bits[d][r]);
  /** How many ones a row has, or null while a place is empty. */
  function ones(r) {
    const row = bits.map((_, d) => shown(d, r));
    return row.includes(null) ? null : row.reduce((a, b) => a + b, 0);
  }
  function touch(d, r) {
    if (guess[d]) guess[d][r] = guess[d][r] === 1 ? 0 : 1;
    else if (d !== P && !gone()) { bits[d][r] ^= 1; bits[P][r] ^= 1; turned++; }
  }
  const X = (d) => LEFT + STEP * d, Y = (r) => TOP + 10 + r * 56, grip = (d) => [X(d) + DISK / 2, TOP + TALL - 20 + pull[d]];
  const svg = stage.svg(W, H, 'Three disks with three bits each, a fourth disk with their parity, and how many ones each row has');
  stage.view.root.setAttribute('role', 'group');
  const g = svg.group();
  for (let d = 0; d < N; d++) for (let r = 0; r < ROWS; r++) {
    const e = svg.add('rect', { x: X(d) + 4, y: Y(r), width: DISK - 8, height: 50, class: 'plain', role: 'button', tabindex: 0, 'aria-label': `Row ${r + 1} of ${d === P ? 'the parity disk' : `disk ${d + 1}`}`, style: 'pointer-events:all;cursor:pointer' });
    e.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); touch(d, r); stage.update(); } });
  }
  function draw() {
    pull.forEach((far, d) => { if (far && !stage.held) { pull[d] = 0; if (far > OUT * 0.6) remove(d); } });
    g.clear();
    g.add('text', { x: 331, y: 18, class: 'middle' }, 'Ones');
    for (let r = 0; r < ROWS; r++) {
      const n = ones(r);
      g.add('text', { x: 331, y: Y(r) + 24, class: `middle strong ${n === null ? '' : n % 2 ? 'c' : 'd'}` }, n ?? '?');
      g.add('text', { x: 331, y: Y(r) + 41, class: `middle ${n === null ? '' : n % 2 ? 'c' : 'd'}` }, n === null ? '' : n % 2 ? 'odd' : 'even');
    }
    for (let d = 0; d < N; d++) {
      const c = d === P ? 'b' : 'a', y = pull[d];
      g.add('text', { x: X(d) + DISK / 2, y: 18, class: 'middle', style: INK }, d === P ? 'Parity' : `Disk ${d + 1}`);
      g.add('rect', { x: X(d), y: TOP + y, width: DISK, height: TALL, rx: 10, class: guess[d] ? 'f dashed' : 'e area' });
      for (let r = 0; r < ROWS; r++) {
        const v = shown(d, r);
        g.add('rect', { x: X(d) + 9, y: Y(r) + 2 + y, width: DISK - 18, height: 46, rx: 8, class: guess[d] ? `${v === null ? 'f' : 'd'} dashed bold` : `${c} ${v ? 'area' : ''} bold` });
        g.add('text', { x: X(d) + DISK / 2, y: Y(r) + 33 + y, class: 'middle', style: MONO }, v ?? '?');
      }
      if (guess[d]) g.add('text', { x: X(d) + DISK / 2, y: TOP + TALL - 16, class: 'middle' }, 'gone');
      else g.add('circle', { cx: grip(d)[0], cy: grip(d)[1], r: 7, class: 'e grip' });
    }
  }
  stage.drawn(draw);
  const grips = bits.map((_, d) => stage.handle({
    at: () => grip(d), way: 'upright', to: (x, y) => { if (!guess[d]) pull[d] = limit(y - TOP - TALL + 20, 0, OUT); },
    axes: [{ label: `Pull out ${d === P ? 'the parity disk' : `disk ${d + 1}`}: 1 does it`, min: 0, max: 1, step: 1, get: () => (guess[d] ? 1 : 0), set: (v) => { if (v && !guess[d]) remove(d); } }],
  }));
  const show = () => grips.forEach((h, d) => h.show(!guess[d]));
  stage.again.push(show);
  show();
  stage.tap((x, y) => {
    const d = Math.floor((x - LEFT + 4) / STEP), r = Math.floor((y - TOP - 7) / 56);
    if (d >= 0 && d < N && r >= 0 && r < ROWS) { touch(d, r); stage.update(); }
  });
  const found = () => gone() === 1 && guess.every((list, d) => !list || list.every((v, r) => v === bits[d][r]));
  stage.numbers(() => (gone() > 1 ? `${['Two', 'Three', 'Four'][gone() - 2]} gaps in each row: **${['two', 'four', 'eight'][gone() - 2]} ways fit**` : found() ? 'Found again: **all 3 bits**' : gone() ? 'Tap the empty places: 1, then 0' : 'Tap a bit of disk 1, 2 or 3 to change it'));
  stage.buttons([['Start again', start]]);
  const from = (...list) => () => { start(); for (const act of list) act(); stage.update(); };
  const back = () => { remove(1); guess[1] = [...bits[1]]; };
  const away = (film, d) => { const [x, y] = grip(d); return film.move([x, y], [x, y + OUT], 0.9); };
  return {
    checks: { flip: () => turned > 0 && !gone(), back: found, second: () => gone() === 2 },
    solve: { flip: from(() => touch(0, 1)), back: from(back), second: from(back, () => remove(2)) },
    film: {
      flip: (film) => film.tap(X(0) + DISK / 2, Y(1) + 25),
      back: async (film) => {
        await away(film, 1);
        for (let r = 0; r < ROWS; r++) for (let n = bits[1][r] ? 1 : 2; n > 0; n--) await film.tap(X(1) + DISK / 2, Y(r) + 25);
      },
      second: (film) => away(film, 2),
    },
  };
});
