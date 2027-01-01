// Distances that change with the unit: twenty songs by length and tempo, on a chart where a distance counts the same in every direction. A finger pulls the chart wider, so that a minute of length
// counts as much as more and more beats, up to 60: that is the length in seconds. The songs are put into the best two groups each time.
visual('learning-machines-cluster-songs', (stage) => {
  const W = 360, H = 216, UNIT = 1.06, LEFT = 54, TOP = 22, FROM = [1.9, 64], TO = [6.1, 176], LOW = TOP + (TO[1] - FROM[1]) * UNIT, EVEN_AT = 25.5;
  // Minutes and beats per minute, invented. P, Q and R are the first three.
  const SONGS = [[2.5, 90], [5.5, 90], [2.5, 150], [2.9, 78], [2.3, 104], [3.2, 96], [2.7, 110], [4.8, 80], [5.1, 106], [5.8, 100], [4.9, 94], [4.6, 72], [3.1, 142], [2.2, 138], [2.8, 166], [3.3, 158], [5.0, 144], [5.7, 152], [5.3, 168], [4.7, 160]];
  let wide = 1; // how many beats a minute of length counts as much as
  const gap = (p, q) => Math.hypot((p[0] - q[0]) * wide, p[1] - q[1]);
  /** The best two groups: k-means from every pair of songs, and the end with the smallest sum of squares. */
  function groups() {
    let best = null;
    for (let i = 0; i < SONGS.length; i++) for (let j = i + 1; j < SONGS.length; j++) {
      let middles = [SONGS[i], SONGS[j]], of = '';
      for (;;) {
        const now = SONGS.map((s) => (gap(s, middles[0]) <= gap(s, middles[1]) ? 0 : 1)), word = now.join('');
        if (word === of) break;
        of = word;
        middles = [0, 1].map((k) => { const own = SONGS.filter((_, n) => now[n] === k); return own.length ? [0, 1].map((c) => own.reduce((s, p) => s + p[c], 0) / own.length) : middles[k]; });
      }
      const sum = SONGS.reduce((s, p, n) => s + gap(p, middles[of[n]]) ** 2, 0);
      if (!best || sum < best.sum - 1e-6) best = { sum, of: [...of].map(Number) };
    }
    return best.of[0] ? best.of.map((g) => 1 - g) : best.of; // P is always in the first
  }
  /** What the two groups differ in: 'length' or 'tempo' if that alone parts them. */
  function by(of) {
    for (const [c, word] of [[0, 'length'], [1, 'tempo']]) { const [a, b] = [0, 1].map((g) => SONGS.filter((_, i) => of[i] === g).map((s) => s[c])); if (Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a)) return word; }
    return 'both';
  }
  const made = {}, now = () => (made[wide] ??= groups());

  const svg = stage.svg(W, H, 'Twenty songs on a chart, longer ones farther right and faster ones farther up, in two groups, and below two distances between songs');
  const X = (min) => LEFT + (min - FROM[0]) * wide * UNIT, Y = (beat) => LOW - (beat - FROM[1]) * UNIT, EDGE = () => X(TO[0]);
  const paper = svg.add('rect', { x: LEFT, y: TOP, height: LOW - TOP, class: 'f area plain', style: 'fill-opacity:.14' });
  for (const b of [80, 120, 160]) svg.add('text', { x: LEFT - 21, y: Y(b) + 4, class: 'end', style: 'font-size:12px' }, b);
  svg.add('text', { x: 4, y: 13 }, 'beats in a minute');
  const length = svg.add('text', { y: LOW + 17 }), links = ['b', 'd'].map((c) => svg.add('line', { class: `${c} bold` }));
  const dots = SONGS.map(() => svg.add('circle', { r: 5, style: 'stroke:var(--card);stroke-width:1' })), names = ['P', 'Q', 'R'].map((n) => svg.add('text', { class: 'strong' }, n));
  const line = svg.add('line', { y1: TOP, y2: LOW, class: 'e bold' }), stem = svg.add('line', { class: 'e' }), halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  // Where length and tempo are spread alike.
  const even = LEFT + (TO[0] - FROM[0]) * EVEN_AT * UNIT;
  svg.add('path', { d: `M${even} ${TOP - 3}l-5 -8h10Z`, class: 'c solid plain' });
  svg.add('text', { x: even + 10, y: 14, class: 'c' }, 'equally spread');
  const bars = [['P to Q', 'b', LOW + 34], ['P to R', 'd', LOW + 54]].map(([word, c, y], i) => { svg.add('text', { x: 4, y: y + 11, class: c, style: 'fill:var(--c)' }, word); return { bar: svg.add('rect', { x: 52, y, height: 13, rx: 3, class: `${c} solid plain` }), says: svg.add('text', { y: y + 11.5, class: c, style: 'fill:var(--c)' }), to: i + 1 }; });
  stage.drawn(() => {
    const of = now(), edge = EDGE(), mid = (TOP + LOW) / 2;
    svg.set(paper, { width: edge - LEFT });
    dots.forEach((d, i) => svg.set(d, { cx: X(SONGS[i][0]), cy: Y(SONGS[i][1]), class: `${of[i] ? 'e' : 'a'} solid` }));
    const [P, Q, R] = SONGS, at = (s) => [X(s[0]), Y(s[1])];
    [Q, R].forEach((s, i) => svg.set(links[i], { x1: at(P)[0], y1: at(P)[1], x2: at(s)[0], y2: at(s)[1] }));
    svg.set(names[0], { x: at(P)[0] - 7, y: at(P)[1] + 16, class: 'strong end' });
    svg.set(names[1], { x: at(Q)[0] + (wide < 14 ? 8 : 0), y: at(Q)[1] + 18, class: wide < 14 ? 'strong' : 'strong middle' });
    svg.set(names[2], { x: at(R)[0] - 8, y: at(R)[1] - 6, class: 'strong end' });
    svg.set(length, { x: Math.max(edge, LEFT + 52), class: 'end' }, 'longer →');
    svg.set(line, { x1: edge, x2: edge });
    svg.set(stem, { x1: edge, x2: edge + 8, y1: mid, y2: mid });
    for (const c of [halo, grip]) svg.set(c, { cx: edge + 22, cy: mid });
    for (const { bar, says, to } of bars) { const d = gap(P, SONGS[to]); svg.set(bar, { width: Math.max(2, d * UNIT) }); svg.set(says, { x: 58 + d * UNIT }, say(d, 0)); }
  });
  const pull = (v) => { wide = limit(Math.round(v), 1, 60); };
  stage.handle({ at: () => [EDGE() + 22, (TOP + LOW) / 2], way: 'sideways', to: (x) => pull((x - 22 - LEFT) / (TO[0] - FROM[0]) / UNIT), axes: [{ label: 'Beats that a minute of length counts as much as', min: 1, max: 60, step: 1, get: () => wide, set: pull }] });
  stage.numbers(() => `1 minute counts like **${wide}** ${wide === 1 ? 'beat' : 'beats'} | two groups by **${{ length: 'length', tempo: 'tempo', both: 'a bit of both' }[by(now())]}**`);
  stage.choice({ label: 'Unit of the length', options: ['in minutes', 'in seconds'], get: () => ({ 1: 0, 60: 1 })[wide] ?? -1, set: (i) => { if (i >= 0) wide = i ? 60 : 1; } });
  const go = (v) => () => { wide = v; stage.update(); };
  return {
    checks: { seconds: () => wide === 60, even: () => !stage.held && Math.abs(wide - EVEN_AT) < 2 },
    solve: { seconds: go(60), even: go(25) },
    film: { seconds: (f) => f.set(0, 60), even: (f) => f.set(0, 25) },
  };
});
