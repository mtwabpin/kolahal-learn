// A mirror: two disks with the same picture. A finger pulls one out, a new one fills again from the other, and with both gone the picture is gone.
visual('programming-raid-mirror', (stage) => {
  const W = 360, H = 316, WIDE = 12, ALL = 96, TOP = 140, TALL = 124, LEFT = [30, 194], SIZE = 136, OUT = 44;
  // A boat on the sea: each letter is the color of a cell.
  const PICTURE = ['ffffffffffff', 'fffffbffffff', 'fffffbbfffff', 'fffffbbbffff', 'fffffbbbbfff', 'ffccccccccff', 'aaaccccccaaa', 'aaaaaaaaaaaa'].join('');
  let have, old, pull; // have: how many cells each disk holds, or null for one that is gone. old: still the disk from the start. pull: how far each is pulled.
  const start = () => { [have, old, pull] = [[ALL, ALL], [true, true], [0, 0]]; };
  start();
  const best = () => Math.max(have[0] ?? 0, have[1] ?? 0), whole = () => best() === ALL, copies = () => have.filter((n) => n === ALL).length;
  const filling = () => [0, 1].find((d) => have[d] !== null && have[d] < ALL && have[1 - d] === ALL);
  const remove = (d) => { [have[d], old[d], pull[d]] = [null, false, 0]; };
  /** Puts a new, empty disk into the first slot that has none. Without animations it is filled in two presses, so that there is a time between. */
  function insert() {
    if (stage.calm && filling() !== undefined) { have[filling()] = ALL; return; }
    const d = have.indexOf(null);
    if (d < 0) return;
    have[d] = 0;
    if (stage.calm && filling() === d) have[d] = 30;
    else motion.go();
  }
  const svg = stage.svg(W, H, 'The picture that the computer reads, and under it two disks that hold the same picture');
  const g = svg.group();
  function picture(x, y, cell, count) {
    for (const c of 'abcf') {
      let d = '';
      for (let i = 0; i < count; i++) if (PICTURE[i] === c) d += `M${x + (i % WIDE) * cell} ${y + Math.floor(i / WIDE) * cell}h${cell - 1}v${cell - 1}h${1 - cell}z`;
      if (d) g.add('path', { d, class: c === 'f' ? 'f area plain' : `${c} solid plain` });
    }
  }
  function draw() {
    [0, 1].forEach((d) => { if (pull[d] && !stage.held) { const far = pull[d]; pull[d] = 0; if (far > OUT * 0.6) remove(d); } });
    g.clear();
    g.add('text', { x: 180, y: 14, class: 'middle' }, 'What the computer reads');
    g.add('rect', { x: 120, y: 22, width: 121, height: 81, rx: 4, class: whole() ? 'd' : 'c dashed' });
    picture(121, 23, 10, best());
    if (!best()) g.add('text', { x: 180, y: 67, class: 'middle strong c' }, 'Nothing');
    [0, 1].forEach((d) => {
      const x = LEFT[d], y = TOP + pull[d];
      g.add('path', { d: `M${x + SIZE / 2} ${TOP - 8}V118H180V106`, class: have[d] === ALL ? 'd bold' : 'f dashed' });
      g.add('rect', { x: x - 5, y: TOP - 5, width: SIZE + 10, height: TALL + 10, rx: 10, class: 'f dashed' });
      if (have[d] === null) { g.add('text', { x: x + SIZE / 2, y: TOP + 66, class: 'middle' }, 'No disk'); return; }
      g.add('rect', { x, y, width: SIZE, height: TALL, rx: 8, style: 'fill:var(--card);stroke:none' });
      g.add('rect', { x, y, width: SIZE, height: TALL, rx: 8, class: 'e area' });
      g.add('text', { x: x + SIZE / 2, y: y + 17, class: 'middle', style: 'stroke:none;fill:var(--text)' }, old[d] ? `Disk ${d + 1}` : 'New disk');
      picture(x + 14, y + 25, 9, have[d]);
      g.add('circle', { cx: x + SIZE / 2, cy: y + TALL - 14, r: 7, class: 'e grip' });
    });
  }
  stage.drawn(draw);
  const grips = [0, 1].map((d) => stage.handle({
    at: () => [LEFT[d] + SIZE / 2, TOP + pull[d] + TALL - 14], way: 'upright', to: (x, y) => { if (have[d] !== null) pull[d] = limit(y - TOP - TALL + 14, 0, OUT); },
    axes: [{ label: `Pull out disk ${d + 1}: 1 does it`, min: 0, max: 1, step: 1, get: () => (have[d] === null ? 1 : 0), set: (v) => { if (v && have[d] !== null) remove(d); } }],
  }));
  const show = () => grips.forEach((h, d) => h.show(have[d] !== null));
  stage.again.push(show);
  show();
  const motion = stage.motion((s) => {
    const d = filling();
    if (d === undefined) { motion.rest(); return; }
    have[d] = Math.min(ALL, have[d] + s * 42);
    have[d] = have[d] > ALL - 0.01 ? ALL : have[d];
    stage.update();
  }, { go: false, held: false });
  stage.numbers(() => (filling() !== undefined ? 'The new disk is filled from the other one' : whole() ? `Whole copies: **${copies()}**` : 'Whole copies: **0**. The picture is lost'));
  stage.buttons([[() => (stage.calm && filling() !== undefined ? 'Fill it' : 'Put in a new disk'), insert], ['Start again', start]]);
  const from = (...list) => () => { start(); for (const act of list) act(); stage.update(); };
  const fresh = (d) => () => { have[d] = ALL; };
  const away = (film, d) => { const x = LEFT[d] + SIZE / 2, y = TOP + TALL - 14; return film.move([x, y], [x, y + OUT], 0.9); };
  return {
    checks: { one: () => have.includes(null) && whole(), swapped: () => !old[0] && !old[1] && whole(), lost: () => !whole() && have.some((n) => n > 0) },
    solve: {
      one: from(() => remove(0)), swapped: from(() => remove(0), fresh(0), () => remove(1)),
      lost: from(() => remove(0), fresh(0), () => remove(1), () => { have[1] = 30; }, () => remove(0)),
    },
    film: {
      one: (film) => away(film, 0),
      swapped: async (film) => { await film.press('Put in a new disk', 2.5); await away(film, 1); },
      lost: async (film) => { await film.press('Put in a new disk', 0.1); await away(film, 0); },
    },
  };
});
