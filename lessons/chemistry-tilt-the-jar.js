// Solid, liquid and gas: a jar with the same 30 particles as ice, as water or as steam. A finger tips it over, and the lid
// of the last two can come off.
visual('chemistry-tilt-the-jar', (stage) => {
  // HALF and TALL: half of the jar's inner width and height. R: a particle's radius.
  const W = 360, H = 304, X = 180, Y = 152, HALF = 64, TALL = 74, R = 8, N = 30, FLOOR = H - 8, ARM = TALL + 32, FAST = 95;
  const KINDS = ['Ice', 'Water', 'Steam'];
  let kind = 0, tilt = 0, open = false, ice = [0, TALL - 45], dots = [];
  const turn = () => tilt * TAU / 360;
  /** From the page to the jar, whose own y goes from the lid to the bottom, and back. */
  const toJar = ([x, y], t = turn()) => [(x - X) * Math.cos(t) + (y - Y) * Math.sin(t), -(x - X) * Math.sin(t) + (y - Y) * Math.cos(t)];
  const toPage = ([u, v], t = turn()) => [X + u * Math.cos(t) - v * Math.sin(t), Y + u * Math.sin(t) + v * Math.cos(t)];
  /** The places in a block of ice, 6 by 5, a little apart from each other. */
  const inIce = (i) => [ice[0] + (i % 6 - 2.5) * 18, ice[1] + (Math.floor(i / 6) - 2) * 18];

  function reset() {
    [open, ice] = [false, [0, TALL - 45]];
    dots = Array.from({ length: N }, (_, i) => {
      // Steam: spread over the jar without being in rows.
      const own = kind === 2 ? [((i + 0.5) * 0.56984 % 1 * 2 - 1) * (HALF - 10), ((i + 0.5) / N * 2 - 1) * (TALL - 10)] : inIce(i), [x, y] = toPage(own);
      return { x, y, vx: Math.cos(i * 2.4) * FAST, vy: Math.sin(i * 2.4) * FAST, inside: true };
    });
    if (stage.calm) calmly();
  }
  /** Keeps a particle on its side of the glass. Through the mouth it can go when the lid is off. */
  function walls(d) {
    let [u, v] = toJar([d.x, d.y]), [nu, nv] = [0, 0];
    if (d.inside) {
      if (open && v < -TALL && Math.abs(u) < HALF) d.inside = false;
      else {
        const [a, b] = [limit(u, R - HALF, HALF - R), limit(v, open ? -TALL - 20 : R - TALL, TALL - R)];
        [nu, nv, u, v] = [a - u, b - v, a, b];
      }
    } else if (Math.abs(u) < HALF + R + 3 && v > -TALL - R && v < TALL + R + 3) {
      // Outside: out by the nearest side, or in again by the mouth.
      if (v < -TALL && Math.abs(u) < HALF - R) { if (v > -TALL - 2) d.inside = true; } else {
        const side = HALF + R + 3 - Math.abs(u), low = TALL + R + 3 - v;
        if (side < low) { nu = Math.sign(u) * side; u += nu; } else { nv = low; v += nv; }
      }
    }
    if (nu || nv) [d.x, d.y] = toPage([u, v]);
    const [x, y] = [limit(d.x, R, W - R), limit(d.y, R, FLOOR - R)];
    const [px, py] = toPage([nu, nv]).map((p, k) => p - [X, Y][k]), hit = [px + x - d.x, py + y - d.y], l = Math.hypot(...hit);
    [d.x, d.y] = [x, y];
    return l > 0.001 ? hit.map((h) => h / l) : null;
  }
  /** Steam: each flies straight on until it meets a wall. */
  function fly(s) {
    for (const d of dots) {
      d.x += d.vx * s;
      d.y += d.vy * s;
      const n = walls(d), into = n ? d.vx * n[0] + d.vy * n[1] : 0;
      if (into < 0) { d.vx -= 2 * into * n[0]; d.vy -= 2 * into * n[1]; }
    }
  }
  /** Water: each falls, and none can be where another is. */
  function flow(s, wild) {
    for (const d of dots) {
      d.before = [d.x, d.y];
      d.vy += 700 * s;
      d.x += d.vx * s + (Math.random() - 0.5) * wild;
      d.y += d.vy * s + (Math.random() - 0.5) * wild;
    }
    for (let k = 0; k < 8; k++) {
      for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) {
        const p = dots[i], q = dots[j], dx = p.x - q.x || 0.01, dy = p.y - q.y || 0.01, l = Math.hypot(dx, dy), by = (R * 2 - l) / 2;
        // The glass is between two that are not on the same side of it.
        if (by <= 0 || p.inside !== q.inside && Math.abs(toJar([p.x, p.y])[1] + TALL) > R * 2) continue;
        p.x += dx / l * by; p.y += dy / l * by; q.x -= dx / l * by; q.y -= dy / l * by;
      }
      for (const d of dots) walls(d);
    }
    for (const d of dots) [d.vx, d.vy] = [0, 1].map((k) => limit(([d.x, d.y][k] - d.before[k]) / s, -300, 300) * 0.96);
  }
  /** Ice: the whole block slides to the lowest place it can get to. */
  function slide(s) {
    const t = turn(), room = [HALF - 54, TALL - 45], pull = [Math.sin(t), Math.cos(t)];
    ice = ice.map((p, k) => limit(p + (Math.abs(pull[k]) > 0.2 ? pull[k] : 0) * s * 190, -room[k], room[k]));
  }
  /** With the animations off: to where everything comes to rest, at once. */
  function calmly() {
    if (kind === 0) slide(5);
    else if (kind === 1) for (let k = 0; k < 400; k++) flow(1 / 40, k < 340 ? 2 : 0); // shaken a little, so that the surface gets level
    else if (open) dots.forEach((d, i) => { [d.x, d.y, d.inside] = [14 + (i * 0.56984 + 0.1) % 1 * (W - 28), 14 + (i + 0.5) / N * (FLOOR - 28), false]; const [u, v] = toJar([d.x, d.y]); d.inside = Math.abs(u) < HALF && Math.abs(v) < TALL; walls(d); });
    else for (const d of dots) walls(d);
  }

  const svg = stage.svg(W, H, 'A jar with 30 particles in it, and a point above its lid to tip it over');
  svg.add('line', { x1: 0, x2: W, y1: FLOOR, y2: FLOOR, class: 'axis' });
  const jar = svg.group(), inIt = svg.group();
  jar.add('path', { d: `M${-HALF - 2} ${-TALL - 2}V${TALL - 8}q0 10 10 10H${HALF - 8}q10 0 10 -10V${-TALL - 2}`, class: 'heavy', style: 'stroke:var(--text);stroke-opacity:.7' });
  const lid = jar.add('rect', { x: -HALF - 7, y: -TALL - 12, width: HALF * 2 + 14, height: 11, rx: 4, class: 'b solid plain' });
  // A handle from rim to rim, as a bucket has, so that it stays when the lid is off.
  jar.add('path', { d: `M${-HALF - 2} ${-TALL}Q${-HALF} ${-ARM} 0 ${-ARM}T${HALF + 2} ${-TALL}`, class: 'e bold' });
  const bonds = inIt.add('path', { class: 'a heavy', style: 'stroke-opacity:.45' });
  const balls = Array.from({ length: N }, () => inIt.add('circle', { r: R, class: 'a dot', style: 'stroke-width:1' }));
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const at = () => toPage([0, -ARM]);
  function draw() {
    svg.set(jar.root, { transform: `translate(${X} ${Y}) rotate(${round(tilt, 1)})` });
    svg.show(lid, !open);
    if (kind === 0) dots.forEach((d, i) => { [d.x, d.y] = toPage(inIce(i)); });
    dots.forEach((d, i) => {
      // In ice each one trembles, but stays in its place.
      const by = kind === 0 && !stage.calm ? 1.1 : 0, now = performance.now() / 90;
      svg.set(balls[i], { cx: d.x + Math.sin(now + i * 1.7) * by, cy: d.y + Math.cos(now * 1.2 + i * 2.9) * by });
    });
    svg.show(bonds, kind === 0);
    if (kind === 0) svg.set(bonds, { d: dots.map((d, i) => [i % 6 < 5 && i + 1, i < 24 && i + 6].filter(Boolean).map((j) => `M${round(d.x, 1)} ${round(d.y, 1)}L${round(dots[j].x, 1)} ${round(dots[j].y, 1)}`).join('')).join('') });
    const [x, y] = at();
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
  }
  const tip = (t) => { tilt = ((t + 180) % 360 + 360) % 360 - 180; if (stage.calm) calmly(); };
  reset();
  stage.drawn(draw);
  let told = false;
  stage.motion((s) => {
    if (kind === 0) slide(s); else if (kind === 1) flow(Math.max(s, 1 / 120), 0.8); else fly(s);
    draw();
    // What a task waits for can come true while no finger is there.
    const now = JSON.stringify(Object.values(checks).map((c) => c()));
    if (now !== told) { told = now; stage.update(); }
  }, { held: false });
  stage.handle({ at, to: (x, y) => tip(Math.atan2(x - X, Y - y) * 360 / TAU), axes: [{ label: 'Tip the jar', min: -180, max: 180, step: 5, get: () => Math.round(tilt), set: tip, say: (v) => `${say(v)} degrees` }] });
  stage.choice({ label: 'What is in the jar', options: KINDS, get: () => kind, set: (v) => { kind = v; reset(); } });
  const off = stage.buttons([[() => (open ? 'Start again' : 'Take the lid off'), () => { if (open) reset(); else { open = true; if (stage.calm) calmly(); } }]]);
  stage.again.push(() => off.show(kind > 0));
  off.show(false);
  const touching = () => dots.filter((d) => toJar([d.x, d.y])[1] < R * 2 + 3 - TALL).length;
  const checks = {
    ice: () => kind === 0 && !stage.held && Math.abs(tilt) >= 75 && Math.abs(tilt) <= 120,
    water: () => kind === 1 && !open && !stage.held && touching() >= 2,
    steam: () => kind === 2 && open && dots.filter((d) => !d.inside).length >= 10,
  };
  const go = (k, t, off2) => () => { if (kind !== k || open) { kind = k; reset(); } tip(t); if (off2) { open = true; if (stage.calm) calmly(); } stage.update(); };
  return {
    checks, solve: { ice: go(0, 90), water: go(1, 100), steam: go(2, 0, true) },
    film: { steam: async (film) => { await film.set(1, 2); await film.wait(0.6); await film.press('Take the lid off', 2.5); } },
  };
});
