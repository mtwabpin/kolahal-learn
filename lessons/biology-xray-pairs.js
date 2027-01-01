// Backbone or not: three pairs of animals that look alike from outside, and an X-ray that a finger holds over them.
visual('biology-xray-pairs', (stage) => {
  const COLUMNS = [92, 268], ROWS = [50, 154, 258], R = 46;
  // What each has inside, for the line of words.
  const ANIMALS = [
    { id: 'snake', name: 'Snake', says: 'a [e:backbone] of hundreds of vertebrae' }, { id: 'worm', name: 'Earthworm', says: 'a gut, and nothing hard at all' },
    { id: 'fish', name: 'Fish', says: 'a [e:backbone] from the head to the tail' }, { id: 'squid', name: 'Squid', says: 'a thin, stiff blade, but no backbone' },
    { id: 'turtle', name: 'Turtle', says: 'a [e:backbone], grown onto the shell' }, { id: 'crab', name: 'Crab', says: 'no bones: its [a:hard shell] holds it up' },
  ].map((a, i) => ({ ...a, x: COLUMNS[i % 2], y: ROWS[Math.floor(i / 2)] }));
  const lens = { x: COLUMNS[0], y: ROWS[1] }, seen = new Set();
  const nearest = () => ANIMALS.find((a) => Math.hypot(a.x - lens.x, a.y - lens.y) < 30);

  const svg = stage.svg(360, 324, 'Snake and earthworm, fish and squid, turtle and crab, with an X-ray to look into them');
  const outside = svg.group();
  const clip = svg.add('clipPath', { id: 'xray-lens' }), hole = svg.add('circle', { r: R });
  clip.append(hole);
  const back = svg.add('circle', { r: R, style: 'stroke:none;fill:color-mix(in srgb, var(--info) 16%, var(--card))' });
  const inside = svg.group({ 'clip-path': 'url(#xray-lens)' });
  const ring = svg.add('circle', { r: R, style: 'stroke:var(--text);stroke-width:4' });
  const stick = svg.add('path', { style: 'stroke:var(--text);stroke-width:8' });

  // ---- The animals, each about 140 wide around 0, 0. o is the outside, n what the X-ray shows ----
  const wave = (x) => 15 * Math.sin(x / 19), body = (from, to) => Array.from({ length: 29 }, (_, i) => from + (to - from) * i / 28).map((x, i) => `${i ? 'L' : 'M'}${round(x, 1)} ${round(wave(x), 1)}`).join('');
  const faint = 'stroke-opacity:.35;stroke-width:1.5';
  const tube = (g, c, d, wide) => { g.add('path', { d, style: `stroke:var(--${c});stroke-width:${wide}` }); g.add('path', { d, style: `stroke:color-mix(in srgb, var(--${c}) 30%, var(--card));stroke-width:${wide - 3}` }); };
  /** Short lines across a body, every step: their half length is h. */
  const across = (from, to, step, h) => {
    let d = '';
    for (let x = from; x < to; x += step) {
      const s = 15 / 19 * Math.cos(x / 19), l = Math.hypot(1, s), [nx, ny] = [-s / l * h, h / l];
      d += `M${round(x - nx, 1)} ${round(wave(x) - ny, 1)}L${round(x + nx, 1)} ${round(wave(x) + ny, 1)}`;
    }
    return d;
  };
  const DRAW = {
    snake(o, n) {
      tube(o, 'good', body(-70, 52), 17);
      o.add('ellipse', { cx: 58, cy: wave(58) + 1, rx: 14, ry: 10, class: 'd', style: 'fill:color-mix(in srgb, var(--good) 30%, var(--card))' });
      o.add('circle', { cx: 62, cy: wave(58) - 3, r: 2, style: 'fill:var(--text);stroke:none' });
      o.add('path', { d: `M72 ${wave(58) + 1}h6l4 -3m-4 3l4 3`, class: 'c' });
      n.add('path', { d: across(-62, 46, 6, 7), style: 'stroke:var(--text)' });
      n.add('path', { d: body(-70, 48), class: 'e heavy' });
      n.add('ellipse', { cx: 58, cy: wave(58) + 1, rx: 12, ry: 7, style: 'stroke:var(--text);stroke-width:2' });
    },
    worm(o, n) {
      tube(o, 'bad', body(-70, 66), 15);
      o.add('path', { d: body(6, 24), style: 'stroke:color-mix(in srgb, var(--bad) 60%, var(--card));stroke-width:15;stroke-linecap:butt' });
      o.add('path', { d: across(-64, 64, 8, 6), class: 'c', style: 'stroke-opacity:.5;stroke-width:1' });
      n.add('path', { d: body(-70, 66), style: 'stroke:color-mix(in srgb, var(--bad) 25%, var(--card));stroke-width:13' });
      n.add('path', { d: body(-66, 64), class: 'b bold' });
    },
    fish(o, n) {
      const shape = 'M68 0C50 -26 0 -32 -38 -4L-66 -22C-60 -6 -60 6 -66 22L-38 4C0 32 50 26 68 0Z';
      o.add('path', { d: shape, class: 'a area' });
      o.add('path', { d: 'M-6 -22C0 -36 20 -36 28 -24M6 22C4 32 16 34 20 23M34 -14C26 -5 26 6 34 14', class: 'a' });
      o.add('circle', { cx: 50, cy: -6, r: 3, style: 'fill:var(--text);stroke:none' });
      n.add('path', { d: shape, class: 'a', style: faint });
      let ribs = '';
      for (let x = -28; x < 32; x += 7) { const h = 6 + 13 * Math.sin((x + 38) / 90 * Math.PI); ribs += `M${x} 0l-6 ${round(-h, 1)}M${x} 0l-6 ${round(h, 1)}`; }
      n.add('path', { d: `${ribs}M-44 0l-18 -15M-44 0l-19 -7M-44 0l-19 7M-44 0l-18 15`, style: 'stroke:var(--text)' });
      n.add('path', { d: 'M-46 0H36', class: 'e heavy' });
      n.add('path', { d: 'M36 -14C50 -14 62 -6 66 0C62 6 50 12 36 12Z', style: 'stroke:var(--text);stroke-width:2' });
      n.add('circle', { cx: 50, cy: -5, r: 4, style: 'stroke:var(--text)' });
    },
    squid(o, n) {
      const mantle = 'M-68 0C-46 -20 -6 -20 16 -14V14C-6 20 -46 20 -68 0Z', head = 'M16 -11H30C36 -6 36 6 30 11H16Z', skin = 'fill:color-mix(in srgb, var(--bad) 28%, var(--card))';
      const arms = 'M32 -8C46 -14 54 -4 66 -12M34 -3C48 -6 54 4 70 -2M34 3C46 4 54 10 68 8M32 8C42 14 52 10 62 17';
      o.add('path', { d: 'M-66 -2L-42 -28L-26 -15M-66 2L-42 28L-26 15', class: 'c area' });
      o.add('path', { d: arms, class: 'c heavy' });
      o.add('path', { d: mantle, class: 'c', style: skin });
      o.add('path', { d: head, class: 'c', style: skin });
      o.add('circle', { cx: 25, cy: -3, r: 3.5, style: 'fill:var(--text);stroke:none' });
      for (const d of [mantle, head, arms]) n.add('path', { d, class: 'c', style: faint });
      n.add('path', { d: 'M-62 0C-40 -4 -10 -4 12 0C-10 4 -40 4 -62 0Z', class: 'b area' });
      n.add('ellipse', { cx: -14, cy: 9, rx: 13, ry: 4, class: 'f' });
    },
    turtle(o, n) {
      const shell = 'M-50 12C-46 -24 -20 -34 2 -34C26 -34 42 -18 46 12Z';
      o.add('path', { d: 'M44 6C50 -8 56 -14 64 -12C72 -10 72 0 64 3C56 5 52 8 46 12M-34 12L-38 27H-24L-20 12M20 12L18 27H32L34 12M-50 10L-62 14L-48 13', class: 'd area' });
      o.add('path', { d: shell, class: 'b', style: 'fill:color-mix(in srgb, var(--warn) 30%, var(--card))' });
      o.add('path', { d: 'M-46 0H43M-22 0L-14 -30M2 0V-34M25 0L19 -30', class: 'b' });
      o.add('circle', { cx: 64, cy: -6, r: 2, style: 'fill:var(--text);stroke:none' });
      n.add('path', { d: shell, class: 'b', style: 'stroke-width:3' });
      n.add('path', { d: 'M-40 -12L-36 10M-28 -23L-25 10M-13 -29V10M3 -31V10M18 -28L17 10M31 -19L30 10', style: 'stroke:var(--text)' });
      n.add('path', { d: 'M-60 13L-48 4C-42 -18 -20 -30 2 -30C24 -30 38 -16 44 2C50 2 52 -6 56 -8', class: 'e heavy' });
      n.add('path', { d: 'M-30 8L-32 25M25 8V25', style: 'stroke:var(--text);stroke-width:3' });
      n.add('path', { d: 'M56 -10C62 -13 70 -10 70 -5C68 0 60 1 57 -2Z', style: 'stroke:var(--text);stroke-width:2' });
    },
    crab(o, n) {
      const shell = 'M-36 -2C-34 -22 -16 -26 0 -26S34 -22 36 -2C30 14 14 20 0 20S-30 14 -36 -2Z';
      const limbs = [-1, 1].map((s) => `M${s * 34} 2L${s * 54} -2L${s * 64} 12M${s * 31} 9L${s * 50} 9L${s * 58} 22M${s * 25} 15L${s * 42} 19L${s * 46} 30M${s * 28} -16L${s * 42} -24`).join('');
      const hands = [-1, 1].map((s) => `M${s * 42} -22C${s * 36} -34 ${s * 46} -42 ${s * 58} -38L${s * 50} -31L${s * 62} -30C${s * 58} -20 ${s * 48} -18 ${s * 42} -22Z`).join('');
      o.add('path', { d: limbs, class: 'a heavy' });
      o.add('path', { d: hands + shell, class: 'a', style: 'fill:color-mix(in srgb, var(--info) 30%, var(--card))' });
      o.add('path', { d: 'M-10 -26v-6M10 -26v-6M-8 2q8 5 16 0', style: 'stroke:var(--text);stroke-width:2' });
      n.add('path', { d: limbs, class: 'a', style: 'stroke-width:7' });
      n.add('path', { d: limbs, style: 'stroke:color-mix(in srgb, var(--info) 16%, var(--card));stroke-width:2.5' });
      n.add('path', { d: shell + hands, class: 'a', style: 'stroke-width:5' });
      n.add('path', { d: 'M-22 -4C-14 -14 -8 -12 -4 -2M22 -4C14 -14 8 -12 4 -2', class: 'c area' });
    },
  };
  for (const { id, name, x, y } of ANIMALS) {
    DRAW[id](outside.group({ transform: `translate(${x} ${y})` }), inside.group({ transform: `translate(${x} ${y})` }));
    outside.add('text', { x, y: y + 57, class: 'middle', style: 'fill:var(--text)' }, name);
  }

  stage.drawn(() => {
    for (const c of [hole, back, ring]) svg.set(c, { cx: lens.x, cy: lens.y });
    const d = R * Math.SQRT1_2 + 2;
    svg.set(stick, { d: `M${lens.x + d} ${lens.y + d}l12 12` });
    const a = nearest();
    if (a) seen.add(a.id);
  });
  stage.numbers(() => { const a = nearest(); return a ? `**${a.name}**: ${a.says}` : 'Hold the X-ray over an animal'; });
  stage.handle({
    at: () => [lens.x, lens.y], to: (x, y) => { lens.x = limit(x, 40, 320); lens.y = limit(y, 46, 270); },
    axes: [{ label: 'The X-ray, across', min: 40, max: 320, step: 4, get: () => lens.x, set: (v) => { lens.x = v; } }, { label: 'The X-ray, down', min: 46, max: 270, step: 4, get: () => lens.y, set: (v) => { lens.y = v; } }],
  });
  // Both of a pair have to be looked at, and one of them is under the X-ray at the end.
  const both = (a, b) => () => seen.has(a) && seen.has(b) && [a, b].includes(nearest()?.id);
  const place = (id) => { const a = ANIMALS.find((o) => o.id === id); return [a.x, a.y]; };
  const over = (...ids) => () => { for (const id of ids) { [lens.x, lens.y] = place(id); stage.update(); } };
  const film = (...ids) => async (f) => { for (const id of ids) { await f.set(0, ...place(id)); await f.wait(1); } };
  return {
    checks: { long: both('snake', 'worm'), swim: both('fish', 'squid'), shell: both('turtle', 'crab') },
    solve: { long: over('snake', 'worm'), swim: over('fish', 'squid'), shell: over('turtle', 'crab') },
    film: { long: film('snake', 'worm'), swim: film('fish', 'squid'), shell: film('turtle', 'crab') },
  };
});
