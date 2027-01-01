// A battery that is charged, cut open: lithium goes from the left side to the right and slips in between the layers of graphite. A finger sets the current.
visual('things-phone-battery', (stage) => {
  // Graphite as 10 places deep. Lithium comes in at the left edge and wanders inward by diffusion: HOP is how quickly, in places² an hour. The battery holds 4 Ah.
  const DEEP = 10, HOP = 148, AH = 4, DT = 0.002, START = 0.1, MOST = 8, QUICK = () => (auto ? 1 / 5 : 1 / 10); // hours that pass in a second
  let amps = 0, auto = false, inside, metal, hours, trace, drift = 0;
  const reset = () => { inside = Array(DEEP).fill(START); metal = 0; hours = 0; trace = []; };
  const charge = () => inside.reduce((s, v) => s + v, 0) / DEEP, edge = () => inside[0];
  /** How the charger sets the current: full at first, and then so that the edge never gets quite full. */
  const fitting = () => limit((1 - edge()) * 80, 0, 6);
  function step() {
    if (auto) amps = charge() < 0.995 ? amps + (fitting() - amps) * 0.08 : 0;
    const flow = inside.map((v, k) => (k ? (inside[k - 1] - v) * HOP : amps / AH * DEEP)), next = inside.map((v, k) => v + (flow[k] - (flow[k + 1] ?? 0)) * DT);
    if (next[0] > 1) { metal += (next[0] - 1) / DEEP; next[0] = 1; }
    inside = next;
    hours += DT;
    const last = trace.at(-1), c = charge();
    if (!last || Math.abs(last[0] - c * 100) > 0.6 || Math.abs(last[1] - amps) > 0.3) trace.push([c * 100, amps]);
  }
  reset();

  const W = 360, H = 322, GX = 214, GY = 52, S = 12.4, ROW = 25, OX = 14;
  const svg = stage.svg(W, H, 'A battery cut open: a charger on top, lithium in the left side, layers of graphite on the right, and a curve of current against charge');
  const wire = svg.add('path', { class: 'f bold', d: `M8 ${GY}V16H140M220 16H352V${GY}` });
  svg.add('rect', { x: 140, y: 3, width: 80, height: 26, rx: 8, class: 'e area bold' });
  svg.add('text', { x: 180, y: 21, class: 'middle', style: 'stroke:none;fill:var(--text)' }, 'charger');
  const pump = svg.arrow('a bold'), pumpText = svg.add('text', { x: 286, y: 33, class: 'middle a' }, 'electrons');
  svg.add('rect', { x: 3, y: GY - 10, width: W - 6, height: 150, rx: 10, class: 'f', style: 'fill:var(--c);fill-opacity:.1' });
  svg.add('path', { d: `M8 ${GY - 6}v142M352 ${GY - 6}v142`, class: 'f heavy' });
  const sheets = (x, w, c, ends) => svg.add('path', { d: Array.from({ length: 6 }, (_, r) => `M${x} ${GY + r * ROW}h${w}`).join(''), class: c, style: `stroke-width:${ends}` });
  sheets(OX, 112, 'e', 7); sheets(GX + 4, 130, 'f', 3.5);
  svg.add('path', { d: `M172 ${GY - 8}v146`, class: 'f dashed bold' });
  const P = (k, r) => [GX + 11 + k * S, GY + 12.5 + r * ROW], order = (k, r) => ((r * 3 + k * 2) % 5 + 0.5) / 5;
  const atom = (x, y) => svg.add('circle', { cx: x, cy: y, r: 5.4, class: 'b solid plain' });
  const gives = Array.from({ length: 50 }, (_, n) => { const k = n % 10, r = Math.floor(n / 10); return { e: atom(OX + 6 + k * 11, GY + 12.5 + r * ROW), rank: ((n * 17) % 50 + 0.5) / 50 }; });
  const takes = Array.from({ length: 50 }, (_, n) => { const k = n % 10, r = Math.floor(n / 10), [x, y] = P(k, r); return { e: atom(x, y), k, need: order(k, r) }; });
  const going = Array.from({ length: 10 }, () => atom(0, 0));
  const lumps = svg.add('path', { class: 'c solid plain' });
  const chart = stage.plot({ svg, x: [0, 100], y: [0, 8], box: [34, 222, 348, 296], xStep: 20, yStep: 4, xSay: (v) => (v ? `${v}%` : ''), ySay: (v) => `${v} A` });
  const curve = chart.points([], 'a bold'), now = svg.add('circle', { r: 6, class: 'a dot' }), red = svg.add('text', { x: GX - 4, y: 206, class: 'c strong middle' });
  svg.add('text', { x: 12, y: 206, class: '' }, 'gives lithium');
  svg.add('text', { x: 348, y: 206, class: 'end' }, 'graphite');
  const soft = (v, need) => limit((v - need) * 8 + 0.5, 0, 1);

  function draw() {
    const c = charge() + metal;
    gives.forEach(({ e, rank }) => { e.style.opacity = soft(1 - c + 0.02, rank); });
    takes.forEach(({ e, k, need }) => { e.style.opacity = soft(inside[k] + 0.02, need); });
    going.forEach((e, n) => { const p = (n / 10 + drift) % 1; svg.set(e, { cx: 130 + p * 76, cy: GY + 12 + (n * 37) % 110 }); svg.show(e, n < Math.ceil(amps * 1.25)); });
    const m = Math.min(1, metal * 14);
    svg.set(lumps, { d: metal > 0.002 ? [0, 1, 2, 3, 4, 5].map((r) => { const h = 4 + m * (8 + (r * 7) % 9), y = GY + r * ROW; return `M${GX + 4} ${y - 9}C${GX + 4 - h} ${y - 9} ${GX + 2 - h * 1.5} ${y + 2} ${GX + 2 - h} ${y + 4}C${GX - h * 0.7} ${y + 12} ${GX} ${y + 11} ${GX + 4} ${y + 9}Z`; }).join('') : '' });
    svg.set(red, {}, metal > 0.002 ? 'metal' : '');
    pump.to(228, 16, 228 + 12 + amps * 9, 16);
    pump.show(amps > 0.05);
    svg.show(pumpText, amps > 0.05);
    curve.redo(trace.length ? [...trace, [charge() * 100, amps]] : []);
    svg.set(now, { cx: chart.X(charge() * 100), cy: chart.Y(amps) });
  }
  const run = stage.motion((s) => {
    if (!auto && !amps) return run.rest();
    for (let k = 0; k < s * QUICK() / DT; k++) if (charge() < 0.998) step();
    drift = (drift + s * amps * 0.12) % 1;
    if (charge() >= 0.998 || (auto && charge() > 0.99 && amps < 0.06)) { amps = 0; if (auto) return run.rest(), stage.update(); }
    stage.update();
  }, { go: false, held: false });
  const go = () => { if (stage.calm) return; run.go(); };
  const later = (h) => { for (let k = 0; k < h / DT; k++) if (charge() < 0.998) step(); };
  stage.drawn(draw);
  const clock = () => { const m = Math.round(hours * 60); return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`; };
  stage.numbers(() => `Full to ${say(charge() * 100, 0)}% | after ${clock()} | edge of the graphite ${say(edge() * 100, 0)}%`);
  stage.slider({ label: 'Current', color: 'a', min: 0, max: MOST, step: 0.5, get: () => amps, set: (v) => { if (auto) { auto = false; } amps = v; go(); }, say: (v) => (v < 0.05 ? 'off' : `${say(v, 1)} A`) });
  const rows = [['Start again', () => { reset(); amps = 0; auto = false; }], ['Leave it to the charger', () => { reset(); auto = true; amps = stage.calm ? 6 : 0; if (stage.calm) later(0.5); else go(); }]];
  if (stage.calm) rows.push(['10 minutes more', () => later(1 / 6)]);
  stage.buttons(rows);
  const clean = () => metal < 0.002;
  /** Charges with the given currents, each up to its charge. */
  const drive = (...parts) => { reset(); auto = false; for (const [a, to] of parts) { amps = a; while (charge() < to && hours < 9) step(); } };
  return {
    checks: { metal: () => !clean(), full: () => !auto && clean() && charge() >= 0.95, charger: () => auto && charge() >= 0.95 },
    solve: {
      metal() { drive([8, 0.7]); stage.update(); },
      full() { drive([8, 0.45], [4, 0.72], [2, 0.86], [1, 0.92], [0.5, 0.955]); amps = 0; stage.update(); },
      charger() { reset(); auto = true; amps = 0; while (charge() < 0.96) step(); stage.update(); if (!stage.calm) run.go(); },
    },
    film: {
      metal: async (f) => { await f.set(0, 8); await f.wait(3.2); },
      full: async (f) => { await f.press('Start again', 0.2); await f.set(0, 6); await f.wait(1.6); await f.set(0, 3); await f.wait(1.8); await f.set(0, 1); await f.wait(3.5); await f.set(0, 0.5); await f.wait(3.5); },
      charger: async (f) => { await f.press('Leave it to the charger', 5.4); },
    },
  };
});
