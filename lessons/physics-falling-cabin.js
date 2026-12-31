// Weight and weightlessness: a person on a scale in a cabin. A finger sets how the cabin gets faster, up or down.
visual('physics-falling-cabin', (stage) => {
  const PLACES = [['Earth', 9.8], ['Moon', 1.6], ['400 km up', 8.7]], MASS = 60, MOST = 10;
  let place = 0, a = 0, t = 0;
  const g = () => PLACES[place][1], weight = () => MASS * g();
  /** What the scale pushes with, and shows. Without a push the person floats: nothing pulls them onto it. */
  const push = () => Math.max(0, MASS * (g() + a));
  const floats = () => push() < 1;

  const W = 360, H = 316, MID = 158, M = 11, BAR = 312, N = 0.1;
  const svg = stage.svg(W, H, 'A person on a scale in a cabin, with the weight and the push of the scale as arrows');
  const wind = svg.group();
  svg.add('rect', { x: 78, y: 34, width: 164, height: 248, rx: 12, class: 'f area bold', style: 'fill-opacity:.1' });
  const rope = svg.add('path', { d: 'M160 2V34', class: 'f heavy' });
  svg.add('rect', { x: 122, y: 262, width: 76, height: 16, rx: 5, class: 'f solid' });
  const person = svg.group();
  person.add('circle', { cx: 0, cy: -106, r: 14, class: 'e area bold' });
  person.add('path', { d: 'M0 -92V-42M0 -42L-13 -1M0 -42L13 -1', class: 'e heavy' });
  const arms = person.add('path', { class: 'e heavy' });
  const down = svg.arrow('b heavy'), up = svg.arrow('a heavy');
  const weightName = svg.add('text', { x: 92, y: 0, class: 'b' }, 'weight'), pushName = svg.add('text', { x: 206, y: 0, class: 'a' }, 'push');
  const shown = svg.add('text', { x: 160, y: 304, class: 'middle strong' });
  svg.add('path', { d: `M${BAR} ${MID - MOST * M}V${MID + MOST * M}`, class: 'axis' });
  for (const v of [-10, 0, 10]) {
    svg.add('path', { d: `M${BAR - 6} ${MID - v * M}h12`, class: 'axis' });
  }
  svg.add('text', { x: BAR, y: MID - MOST * M - 26, class: 'middle' }, 'faster up');
  svg.add('text', { x: BAR, y: MID + MOST * M + 36, class: 'middle' }, 'faster down');
  const change = svg.arrow('d heavy'), grip = svg.add('circle', { cx: BAR, r: 8, class: 'd grip' }), halo = svg.add('circle', { cx: BAR, r: 14, class: 'd halo' });

  function draw() {
    const float = floats(), foot = float ? 238 : 262, y = MID - a * M;
    svg.set(person.root, { transform: `translate(160 ${foot})${float ? ' rotate(9)' : ''}` });
    svg.set(arms, { d: float ? 'M0 -80L-24 -98M0 -80L24 -96' : 'M0 -80L-17 -50M0 -80L17 -50' });
    // The arrows begin at the person's middle, beside each other.
    down.to(128, 150, 128, 150 + weight() * N);
    up.to(192, 262, 192, 262 - push() * N);
    svg.set(weightName, { y: 143, x: 98 });
    svg.set(pushName, { y: 256 - push() * N, x: 178 });
    svg.show(pushName, !float);
    svg.set(shown, null, `Scale: ${say(push(), 0)} N`);
    change.to(BAR, MID, BAR, y + (a > 0 ? 8 : -8));
    if (Math.abs(a) < 1) change.show(false);
    for (const e of [grip, halo]) svg.set(e, { cy: y });
    svg.show(rope, !(a <= -g() + 0.05));
    wind.clear();
    // Lines that run past the cabin, against the way it gets faster.
    if (Math.abs(a) > 0.05) for (let k = 0; k < 8; k++) {
      const long = 10 + Math.abs(a) * 3, at = (((k * 83 + t * 24 * a) % 270) + 270) % 270 + 20;
      wind.add('path', { d: `M${k % 2 ? 60 - k % 3 * 16 : 256 + k % 3 * 8} ${at}v${long}`, class: 'f', style: 'stroke-opacity:.6' });
    }
  }
  stage.motion((s) => { if (Math.abs(a) > 0.05) { t += s; draw(); } });
  stage.drawn(draw);
  stage.numbers(() => `[b:Weight] = ${say(weight(), 0)} N | ${a === 0 ? 'the cabin is at rest' : `[d:${say(Math.abs(a))} m/s] more each second, ${a > 0 ? 'up' : 'down'}`}`);
  // Nearly zero is zero: an exact place for the finger. The cabin doesn't fall faster than things do there.
  const set = (v) => { const w = limit(v, -g(), MOST); a = Math.abs(w) < 0.4 ? 0 : w < -g() + 0.35 ? -g() : snap(w, 0.1); };
  stage.handle({
    at: () => [BAR, MID - a * M], way: 'upright', to: (x, y) => set((MID - y) / M),
    axes: [{ label: 'How much faster the cabin gets each second, up', min: -10, max: MOST, step: 0.5, get: () => a, set }],
  });
  stage.choice({ label: 'Where', options: PLACES.map(([n]) => n), get: () => place, set: (i) => { place = i; a = 0; } });
  const solve = (i, v) => () => { [place, a] = [i, v]; stage.update(); };
  return {
    checks: {
      heavy: () => place === 0 && push() >= 1.5 * weight(),
      zero: () => place === 0 && floats(),
      moon: () => place === 1 && a === 0,
      station: () => place === 2 && floats(),
    },
    solve: { heavy: solve(0, 5), zero: solve(0, -9.8), moon: solve(1, 0), station: solve(2, -8.7) },
  };
});
