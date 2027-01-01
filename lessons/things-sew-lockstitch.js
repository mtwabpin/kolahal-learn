// A sewing machine seen from its needle end, cut open below the cloth: a handwheel moves needle, hook, lever and teeth in the order of a real one.
// The hook turns twice for each stitch. In its first turn it leads a loop of the upper thread around the whole bobbin, and the lever pulls it up again.
visual('things-sew-lockstitch', (stage) => {
  // Angles of the handwheel, 0 with the needle at the top. A stitch is counted from TIGHT to TIGHT + 360.
  const TIGHT = 60, LOWEST = 180, CATCH = 205, SLIP = 312, AROUND = 340, FEED = [318, 412], PITCH = 34;
  let turn = TIGHT, made = [true, true, true], filled = true, todo = 0;
  const soft = (p) => { const q = limit(p, 0, 1); return q * q * (3 - 2 * q); };
  function go(by) {
    let to = turn + by;
    // A machine isn't turned backward: a stitch that is made stays.
    if (to < TIGHT) to = TIGHT;
    turn = to;
    while (turn >= TIGHT + 360 - 1e-6) { turn = Math.max(TIGHT, turn - 360); made.push(filled); }
  }
  const fed = () => soft((turn - FEED[0]) / (FEED[1] - FEED[0]));

  const W = 360, H = 326, NX = 146, TOP = 126, LOW = 149, HX = NX, HY = 244, R = 72, CASE = 51, WX = 300, WY = 76, WR = 42;
  const svg = stage.svg(W, H, 'A sewing machine seen from the end with the needle: needle, cloth, and below it a turning hook around a bobbin');
  const rad = (d) => d * Math.PI / 180, ring = (r, a) => [HX - r * Math.sin(rad(a)), HY - r * Math.cos(rad(a))]; // a: from the top, to the left
  const p2 = ([x, y]) => `${round(x, 1)} ${round(y, 1)}`;
  const tip = () => 139 - 46 * Math.cos(rad(turn)), eye = () => tip() - 7;
  /** How high the lever holds the thread: lowest when the loop is widest, highest when the stitch is tight. */
  const lever = () => { const a = turn % 360, up = a < 60 ? (a + 60) / 120 : a > 300 ? (a - 300) / 120 : 1 - (a - 60) / 240; return 66 - 46 * soft(up); };

  svg.add('rect', { x: 100, y: 3, width: 140, height: 62, rx: 14, class: 'f area', style: 'fill-opacity:.14' });
  // The handwheel, which sits at the far end of the machine.
  svg.add('circle', { cx: WX, cy: WY, r: WR, class: 'e area bold' });
  const spokes = svg.add('path', { class: 'e bold' });
  svg.add('circle', { cx: WX, cy: WY, r: 6, class: 'e solid' });
  svg.add('text', { x: WX, y: 17, class: 'e middle' }, 'handwheel');
  const way = svg.add('path', { d: `M${WX + 20} ${WY - 21}A29 29 0 0 1 ${WX + 29} ${WY + 3}`, class: 'e bold' }), head = svg.add('path', { d: `M${WX + 29} ${WY + 12}l-7 -11h14Z`, class: 'e solid' });
  // The bed of the machine, and the teeth that move the cloth.
  svg.add('path', { d: `M8 ${LOW + 4}H${NX - 50}M${NX - 12} ${LOW + 4}H${NX - 6}M${NX + 6} ${LOW + 4}H352`, class: 'f heavy' });
  const teeth = svg.add('path', { class: 'f solid' });
  // Behind the bobbin: the far side of the loop.
  const hook = svg.group(), far = svg.add('path', { class: 'a bold', style: 'stroke-opacity:.6' });
  const arc = (r, a, b) => { const big = Math.abs(b - a) > 180 ? 1 : 0; return `A${r} ${r} 0 ${big} ${b > a ? 0 : 1} ${p2([-r * Math.sin(rad(b)), -r * Math.cos(rad(b))])}`; }, pt = (r, a) => p2([-r * Math.sin(rad(a)), -r * Math.cos(rad(a))]);
  hook.add('path', { d: `M${pt(R, 6)}${arc(R, 6, -262)}L${pt(R - 12, -262)}${arc(R - 12, -262, -26)}Q${pt(R - 9, -12)} ${pt(R, 6)}Z`, class: 'd area bold' });
  svg.add('circle', { cx: HX, cy: HY, r: CASE, style: 'fill:var(--card);stroke:none' });
  svg.add('circle', { cx: HX, cy: HY, r: CASE, class: 'f area bold' });
  const wound = [17, 23, 29, 35].map((r) => svg.add('circle', { cx: HX, cy: HY, r, class: 'b bold' }));
  svg.add('circle', { cx: HX, cy: HY, r: 9, class: 'f solid' });
  // The lower thread comes out at the front of the bobbin. Where the loop has caught it, one part goes over the loop's near side and one under it.
  const BX = NX + 7, BY = HY - 36;
  const behind = svg.add('path', { class: 'b bold' }), near = svg.add('path', { class: 'a bold' }), lower = svg.add('path', { class: 'b bold' });
  // Two layers of cloth, cut through, with the stitches in them.
  const cloth = svg.add('rect', { x: 8, y: TOP, width: 344, height: LOW - TOP, class: 'f area plain' });
  svg.add('path', { d: `M8 ${(TOP + LOW) / 2}H352`, class: 'f dashed' });
  const under = svg.add('path', { class: 'b bold' }), upper = svg.add('path', { class: 'a bold' });
  // Needle and thread.
  const arm = svg.add('path', { class: 'f heavy' }), bar = svg.add('path', { class: 'f', style: 'stroke-width:9' }), needle = svg.add('path', { class: 'f solid', style: 'stroke-width:1' }), hole = svg.add('ellipse', { rx: 1.4, ry: 3, style: 'fill:var(--card);stroke:none' });
  const thread = svg.add('path', { class: 'a bold' });
  for (const s of [-5, 5]) svg.add('path', { d: `M${214 + s} 46v16`, class: 'f heavy' });
  svg.add('text', { x: HX - R - 6, y: HY + 62, class: 'd end' }, 'hook');
  const bob = svg.add('text', { x: HX + R + 6, y: HY + 62, class: 'b' });
  svg.add('text', { x: 12, y: 116, class: 'f' }, 'cloth');
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const at = () => [WX + WR * Math.sin(rad(turn)), WY - WR * Math.cos(rad(turn))];

  function draw() {
    const a = turn, [gx, gy] = at(), t = tip(), e = eye(), f = fed(), x = NX - PITCH * f, n = made.length, lv = lever();
    for (const c of [halo, grip]) svg.set(c, { cx: gx, cy: gy });
    svg.set(spokes, { d: [0, 1, 2].map((k) => `M${WX} ${WY}L${round(WX + (WR - 3) * Math.sin(rad(a + 60 + 120 * k)), 1)} ${round(WY - (WR - 3) * Math.cos(rad(a + 60 + 120 * k)), 1)}`).join('') });
    for (const w of [way, head]) svg.show(w, n === 3 && a < 110);
    svg.set(hook.root, { transform: `translate(${HX} ${HY}) rotate(${round(-2 * (a - CATCH))})` });
    // The teeth come up, push the cloth to the left, go down and come back below the plate.
    const up = a > FEED[0] - 12 && a < FEED[1] + 6, back = up ? f : 1 - soft((a - TIGHT) / 200), tx = NX - 18 - 24 * back, ty = up ? LOW : LOW + 9;
    svg.set(teeth, { d: `M${round(tx - 16, 1)} ${ty + 9}v-7l4 -3v3l4 -3v3l4 -3v3l4 -3v3v4Z` });
    // Needle, lever and the thread from the spool to the eye.
    svg.set(bar, { d: `M${NX} ${round(Math.max(8, t - 92), 1)}V${round(t - 52, 1)}` });
    svg.set(needle, { d: `M${NX - 2.6} ${round(t - 52, 1)}h5.2V${round(t - 8, 1)}L${NX} ${round(t, 1)}L${NX - 2.6} ${round(t - 8, 1)}Z` });
    svg.set(hole, { cx: NX, cy: e });
    svg.set(arm, { d: `M228 30L180 ${round(lv, 1)}` });
    svg.set(thread, { d: `M240 6L214 54L180 ${round(lv, 1)}L${NX + 9} ${round(Math.max(20, t - 46), 1)}Q${NX + 5} ${round(e - 20, 1)} ${NX} ${round(e, 1)}` });
    // The stitches: where both threads are there, they hold each other in the middle of the cloth.
    const mid = (TOP + LOW) / 2, at_ = (k) => x - PITCH * (n - k), first = made.findIndex((_, k) => at_(k) > 18), last = x - PITCH;
    let u = `M0 ${TOP - 1}`, b = '', run = false;
    for (let k = first; k < n; k++) {
      const X = at_(k), held = made[k];
      if (k === first) u = `M${round(Math.max(8, X - PITCH / 2), 1)} ${TOP - 1}`;
      u += held ? `H${round(X - 6, 1)}Q${round(X, 1)} ${TOP - 1} ${round(X, 1)} ${mid + 2}Q${round(X, 1)} ${TOP - 1} ${round(X + 6, 1)} ${TOP - 1}` : `H${round(X + 6, 1)}`;
      if (held) { b += `${run ? 'H' : 'M'}${round(X - (run ? 6 : 12), 1)}${run ? '' : ` ${LOW + 1}H${round(X - 6, 1)}`}Q${round(X, 1)} ${LOW + 1} ${round(X, 1)} ${mid - 2}Q${round(X, 1)} ${LOW + 1} ${round(X + 6, 1)} ${LOW + 1}`; }
      run = held;
    }
    // From the last stitch to the eye: over the cloth, or down through the hole.
    const wide = 13 * soft((a - LOWEST) / (CATCH - LOWEST));
    let hold = null; // where the loop holds the lower thread
    far.style.display = near.style.display = a > CATCH ? '' : 'none';
    if (a <= CATCH) {
      u += e <= TOP ? `L${NX} ${round(e, 1)}` : `H${NX - 4}Q${NX - 2} ${TOP} ${NX - 2} ${TOP + 8}${e < LOW + 8 ? `L${NX} ${round(e, 1)}` : `L${NX - 2} ${LOW + 4}C${round(NX - 2 - wide, 1)} ${LOW + 7} ${round(NX - 2 - wide, 1)} ${round(e - 1, 1)} ${NX} ${round(e, 1)}`}`;
    } else {
      // The far point of the loop. The hook carries it down the left side and below the bobbin. Then the lever draws it up on the right side, past the bobbin and through the hole.
      const on = 2 * (Math.min(a, SLIP) - CATCH), h = [x, mid + 2], gate = [NX, LOW + 4], out = soft((a - SLIP) / 34), up = limit((a - SLIP - 34) / (TIGHT + 352 - SLIP - 34), 0, 1), drawn = 1 - (1 - up) ** 2;
      const P = ring(R - 1 - 7 * out, on + 71 * out), mix = (p, q, v) => [p[0] + (q[0] - p[0]) * v, p[1] + (q[1] - p[1]) * v];
      P[0] -= 10 * limit(1 - on / 16, 0, 1);
      const Q = drawn < 0.75 ? mix(P, [NX + 1, LOW + 5], drawn / 0.75) : mix([NX + 1, LOW + 5], h, (drawn - 0.75) / 0.25), low = Q[1] > LOW + 5, bow = 13 * (1 - drawn) * limit(on / 30, 0, 1);
      const side = (from, s) => { const g = from[1] > gate[1] ? from : gate, c = mix(g, Q, 0.5); return low ? `M${p2(from)}${g === gate ? `L${p2(gate)}` : ''}Q${round(c[0] + s * bow, 1)} ${round(c[1], 1)} ${p2(Q)}` : `M${p2(h)}L${p2(Q)}`; };
      // As long as the needle is down, one side of the loop still hangs at its eye.
      svg.set(far, { d: side(h, -1) });
      svg.set(near, { d: side(e > h[1] ? [NX, e] : h, 1) });
      u += `H${round(x - 4, 1)}Q${round(x, 1)} ${TOP - 1} ${round(x, 1)} ${mid + 2}${e > h[1] ? '' : e < TOP ? `M${round(x, 1)} ${mid + 2}L${round(x, 1)} ${TOP}L${NX} ${round(e, 1)}` : `M${round(x, 1)} ${mid + 2}L${NX} ${round(e, 1)}`}`;
      // When the near side of the loop has come past the place where the lower thread leaves the bobbin, it takes that thread along.
      const level = Q[1] > BY ? (BY - gate[1]) / (Q[1] - gate[1]) : 1, c = mix(gate, Q, level);
      if (Q[1] > BY) c[0] += 2 * bow * level * (1 - level);
      if (on > 150 && (c[0] > BX || !low || Q[1] <= BY)) hold = c;
    }
    svg.set(upper, { d: u });
    svg.set(under, { d: b });
    for (const w of wound) svg.show(w, filled);
    svg.show(lower, filled);
    svg.show(behind, filled && !!hold);
    const start = `M${round(last + (run ? 6 : 0), 1)} ${LOW + 1}`, drop = `Q${NX - 8} ${LOW + 6} ${BX} ${BY}`;
    if (!hold) svg.set(lower, { d: start + drop });
    else if (hold[1] > LOW + 4) {
      svg.set(lower, { d: `${start}Q${NX - 8} ${LOW + 4} ${p2(hold)}` });
      svg.set(behind, { d: `M${p2(hold)}Q${round((hold[0] + BX) / 2 + 2, 1)} ${round(Math.max(hold[1], BY) + 5, 1)} ${BX} ${BY}` });
    } else {
      svg.set(lower, { d: `${start}H${round(Math.max(hold[0] - 6, last + 6), 1)}Q${round(hold[0], 1)} ${LOW + 1} ${p2(hold)}` });
      svg.set(behind, { d: `M${p2(hold)}Q${round(hold[0], 1)} ${LOW + 1} ${round(hold[0] + 6, 1)} ${LOW + 1}${drop}` });
    }
    svg.set(bob, {}, filled ? 'bobbin' : 'empty bobbin');
  }
  const run = stage.motion((s) => {
    const by = Math.min(todo, s * 300);
    go(by);
    todo -= by;
    if (todo <= 1e-6) { todo = 0; run.rest(); }
    stage.update();
  }, { go: false });
  const sew = (k) => { todo = 360 * k + (TIGHT - turn); if (stage.calm) { go(todo); todo = 0; } else run.go(); };
  const halt = () => { todo = 0; run.rest(); };
  const count = (v) => made.slice(3).filter((m) => m === v).length;
  stage.drawn(draw);
  stage.numbers(() => `Stitches: **${count(true)}** | The hook turns twice for each`);
  stage.handle({
    at, to: (x, y) => { halt(); const a = Math.atan2(x - WX, WY - y) * 180 / Math.PI; go(((a - turn) % 360 + 540) % 360 - 180); },
    axes: [{ label: 'The handwheel, in degrees', min: 0, max: 360, step: 5, get: () => turn - TIGHT, set: (v) => { halt(); go(v - (turn - TIGHT)); }, say: (v) => `${say(v, 0)} degrees of a stitch` }],
  });
  stage.choice({ label: 'The bobbin', options: ['With lower thread', 'Bobbin empty'], get: () => (filled ? 0 : 1), set: (i) => { filled = i === 0; } });
  stage.buttons([['Sew 3 stitches', () => sew(3)]]);
  const to = (a) => { halt(); if (turn < a) go(a - turn); else go(a + 360 - turn); };
  return {
    checks: {
      loop: () => turn >= AROUND || made.length > 3,
      tight: () => count(true) >= 1,
      four: () => count(true) >= 4,
      none: () => !filled && count(false) >= 2 && made.at(-1) === false && made.at(-2) === false,
    },
    solve: { loop() { to(350); stage.update(); }, tight() { to(TIGHT + 360); stage.update(); }, four() { while (count(true) < 4) go(360); stage.update(); }, none() { filled = false; go(720); stage.update(); } },
    film: {
      loop: async (f) => { await f.set(0, 215 - TIGHT); await f.wait(0.4); await f.set(0, 290 - TIGHT); await f.set(0, 350 - TIGHT); await f.wait(0.5); },
      tight: async (f) => { const p = (a) => [WX + WR * Math.sin(rad(a)), WY - WR * Math.cos(rad(a))]; await f.set(0, 330); await f.move(p(30), p(95)); await f.wait(0.5); },
      four: async (f) => { await f.press('Sew 3 stitches', 4); },
      none: async (f) => { await f.press('Bobbin empty', 0.3); await f.press('Sew 3 stitches', 4); },
    },
  };
});
