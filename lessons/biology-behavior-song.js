// Born with it, and learned: a young white-crowned sparrow hears a tape at an age that a finger pulls, and a picture of sound shows what it sings when it is grown.
// The rule is the result of the experiments: its own kind's song, heard from day 10 to day 50, is learned. Anything else leaves the plain song of a bird that heard none.
visual('biology-behavior-song', (stage) => {
  const W = 360, H = 316, OWN = 0, OTHER = 1, NONE = 2;
  let age = 90, tape = NONE, tried = [];

  // ---- What the bird learns ----

  const learns = (kind, day) => kind === OWN && day >= 10 && day <= 50;
  const learned = () => learns(tape, age);

  // ---- The songs, as pictures of sound: seconds to the right, pitch in kHz upward ----

  const LEFT = 92, WIDE = 258, HIGH = 74, TOPS = [24, 130];
  const at = (top) => (s, khz) => `${(LEFT + s / 2 * WIDE).toFixed(1)} ${(top + HIGH - (khz - 2) / 6 * HIGH).toFixed(1)}`;
  const buzz = (P, from, to, low, high) => { let d = ''; for (let s = from; s <= to; s += 0.035) d += `M${P(s, low)}L${P(s, high)}`; return d; };
  /** For each song the thick strokes (whistles and sweeps) and the thin ones (buzzes). */
  const songs = {
    own: (P) => [`M${P(0.06, 4.2)}L${P(0.46, 4.2)}M${P(0.56, 5.3)}L${P(0.82, 5.3)}${[1.3, 1.43, 1.56, 1.69, 1.82].map((s) => `M${P(s, 6.8)}Q${P(s + 0.02, 4.2)} ${P(s + 0.07, 3.1)}`).join('')}`, buzz(P, 0.91, 1.2, 4, 6.4)],
    other: (P) => [`${[0.08, 0.3, 0.52].map((s) => `M${P(s, 3)}L${P(s + 0.05, 6.6)}L${P(s + 0.1, 3.4)}`).join('')}${[1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9].map((s) => `M${P(s, 6.9)}L${P(s + 0.03, 5.6)}`).join('')}`, buzz(P, 0.76, 1.16, 2.6, 4.2)],
    plain: (P) => [`M${P(0.1, 4)}Q${P(0.22, 4.5)} ${P(0.34, 4)}T${P(0.6, 4)}M${P(0.78, 4.9)}Q${P(0.92, 4.5)} ${P(1.06, 4.9)}T${P(1.3, 4.8)}M${P(1.48, 3.8)}L${P(1.84, 3.5)}`, ''],
  };

  // ---- The drawing ----

  const svg = stage.svg(W, H, 'Two pictures of sound, of a tape and of a grown bird, and a line with the days of its life');
  const ink = 'fill:var(--text)';
  const panel = (top, title) => {
    svg.add('text', { x: LEFT, y: top - 8, style: ink }, title);
    svg.add('rect', { x: LEFT, y: top, width: WIDE, height: HIGH, rx: 8, class: 'f plain', style: 'fill:var(--c);fill-opacity:.13' });
    return [svg.add('path', { style: 'stroke-width:5' }), svg.add('path', { style: 'stroke-width:2' })];
  };
  const heard = panel(TOPS[0], 'On the tape'), sung = panel(TOPS[1], 'What the bird sings when it is grown');
  const silent = svg.add('text', { x: LEFT + WIDE / 2, y: TOPS[0] + HIGH / 2 + 5, class: 'middle' }, 'no song is played');
  // A recorder, and the bird: gray below, brown wings, black and white stripes on the head.
  svg.add('rect', { x: 14, y: 36, width: 62, height: 44, rx: 7, class: 'f area' });
  const reels = [30, 60].map((x) => { svg.add('circle', { cx: x, cy: 54, r: 9, class: 'f' }); return svg.add('path', { d: `M${x - 7} 54h14M${x} 47v14`, class: 'f' }); });
  svg.add('path', { d: 'M28 72h34', class: 'f bold' });
  const bird = svg.group();
  const part = (d, fill, more = '') => bird.add('path', { d, style: `fill:${fill};stroke:#4a4038;stroke-width:1.2;${more}` });
  part('M22 176L6 204L14 207L32 190Z', '#7a5c44');
  part('M20 178C20 158 36 148 52 150C62 152 66 162 64 176C62 192 50 200 38 199C26 198 20 190 20 178Z', '#b9b4ae');
  part('M20 176C26 164 42 164 50 174C50 186 40 194 28 192C22 190 19 184 20 176Z', '#8a674a');
  part('M26 184Q38 186 47 176M25 178Q36 179 46 171', 'none');
  part('M44 156C44 142 54 136 64 138C74 140 78 148 75 156C72 164 62 168 54 166C48 164 44 162 44 156Z', '#c9c5bf');
  part('M45 150C47 139 58 134 69 140C62 139 53 143 46 153Z', '#1f1c1a', 'stroke:none');
  part('M46 153C52 144 62 141 71 142L73 145C62 144 54 148 47 157Z', '#ffffff', 'stroke:none');
  part('M47 157C54 150 62 147 74 148L74 151C64 150 56 153 50 161Z', '#1f1c1a', 'stroke:none');
  const beak = [part('M75 149L86 150L75 153Z', '#e0a03c'), part('M75 153L84 156L74 157Z', '#e0a03c')];
  bird.add('circle', { cx: 67, cy: 149.5, r: 2, style: 'fill:#000;stroke:#fff;stroke-width:.8' });
  part('M38 199L36 208M46 198L47 208', 'none');
  // The days of its life.
  const X = (day) => 26 + day / 200 * 306, LINE = 262;
  svg.add('text', { x: X(0) - 12, y: 232, style: ink }, 'Age when it hears the tape');
  svg.add('path', { d: `M${X(0)} ${LINE}H${X(200)}`, class: 'f heavy' });
  for (const day of [0, 50, 100, 150, 200]) { svg.add('path', { d: `M${X(day)} ${LINE - 6}V${LINE + 6}`, class: 'f' }); svg.add('text', { x: X(day), y: LINE + 31, class: 'middle' }, String(day)); }
  svg.add('text', { x: X(0) - 12, y: LINE + 48 }, 'days');
  svg.add('text', { x: X(150), y: LINE + 48, class: 'middle' }, 'starts to sing');
  const marks = svg.group(), halo = svg.add('circle', { r: 14, cy: LINE, class: 'b halo' }), grip = svg.add('circle', { r: 8, cy: LINE, class: 'b grip' });

  function draw() {
    const P = at(TOPS[0]), Q = at(TOPS[1]), played = tape === OWN ? songs.own(P) : tape === OTHER ? songs.other(P) : ['', ''], result = (learned() ? songs.own : songs.plain)(Q);
    heard.forEach((e, i) => svg.set(e, { d: played[i], class: tape === OWN ? 'd' : 'c' }));
    sung.forEach((e, i) => svg.set(e, { d: result[i], class: learned() ? 'd' : 'a' }));
    svg.show(silent, tape === NONE);
    reels.forEach((r, i) => svg.set(r, { transform: `rotate(${tape === NONE ? 0 : age * 9 + i * 20} ${30 + i * 30} 54)` }));
    svg.set(beak[1], { transform: 'rotate(8 75 153)' });
    marks.clear();
    for (const [kind, day] of tried) marks.add('circle', { cx: X(day), cy: LINE - 15, r: 3.5, class: `${learns(kind, day) ? 'd' : 'f'} solid` });
    for (const e of [halo, grip]) { svg.set(e, { cx: X(age) }); svg.show(e, tape !== NONE); }
    hold?.show(tape !== NONE);
  }
  let hold = null;
  stage.drawn(draw);
  const note = () => { if (tape !== NONE && !stage.held && !tried.some(([k, d]) => k === tape && d === age)) tried = [...tried, [tape, age]].slice(-24); };
  const put = (v) => { age = limit(Math.round(v / 5) * 5, 0, 140); };
  stage.numbers(() => (tape === NONE ? 'It hears no song while it grows up: a **plain** song' : `Tape on day **${age}**: ${learned() ? '**the song of its kind**' : 'a **plain** song, as if it had heard none'}`));
  hold = stage.handle({ at: () => [X(age), LINE], way: 'sideways', to: (x) => put((x - X(0)) / 306 * 200), axes: [{ label: 'Age when it hears the tape', min: 0, max: 140, step: 5, get: () => age, set: put, say: (v) => `day ${v}` }] });
  stage.choice({ label: 'The tape', options: ['Its own kind', 'Another kind', 'No tape'], get: () => tape, set: (i) => { tape = i; } });
  hold.show(false);
  const go = (kind, day) => () => { [tape, age] = [kind, day]; stage.update(); };
  const still = (is) => () => { note(); return !stage.held && is(); };
  return {
    checks: { learn: still(() => learned()), late: still(() => tape === OWN && age > 50), other: still(() => tape === OTHER && age >= 10 && age <= 50) },
    solve: { learn: go(OWN, 30), late: go(OWN, 80), other: go(OTHER, 30) },
  };
});
