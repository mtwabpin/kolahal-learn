// A cup of tea from above and cut open. Calcium and hydrogen carbonate from hard water make the skin; acid from a lemon takes the hydrogen carbonate away,
// one for one. The bookkeeping is real (2 hydrogen carbonate for each calcium), how the skin grows with both is a chosen rule.
visual('things-coffee-tea-skin', (stage) => {
  let hard = 1, lemon = 0, spoon = 52, trail = []; // mmol/l of calcium, mmol/l of acid, and where the spoon went
  const base = () => Math.max(0, 2 * hard - lemon), skin = () => limit(hard * base() / 18, 0, 1), skinned = () => skin() >= 0.08;
  const W = 360, H = 316, CX = 180, CY = 70, RX = 148, RY = 46, TONE = 'color-mix(in srgb, var(--warn) 60%, var(--bad))', id = `tea${Stage.count = (Stage.count ?? 0) + 1}`;
  const svg = stage.svg(W, H, 'A cup of tea, cut open, with a skin on top, a spoon in it, and the calcium and hydrogen carbonate of its water');
  svg.add('path', { d: `M${CX - RX} ${CY}C${CX - RX} 190 ${CX - 80} 232 ${CX - 60} 232H${CX + 60}C${CX + 80} 232 ${CX + RX} 190 ${CX + RX} ${CY}`, style: `fill:${TONE};fill-opacity:.2;stroke:none` });
  svg.add('path', { d: `M${CX - RX} ${CY}C${CX - RX} 190 ${CX - 80} 232 ${CX - 60} 232H${CX + 60}C${CX + 80} 232 ${CX + RX} 190 ${CX + RX} ${CY}`, class: 'f heavy' });
  svg.add('ellipse', { cx: CX, cy: CY, rx: RX, ry: RY, style: 'fill:var(--card);stroke:none' });
  svg.add('ellipse', { cx: CX, cy: CY, rx: RX, ry: RY, style: `fill:${TONE};fill-opacity:.5;stroke:none` });
  svg.add('clipPath', { id }).append(svg.add('ellipse', { cx: CX, cy: CY, rx: RX - 3, ry: RY - 2 }));
  const film = svg.group({ 'clip-path': `url(#${id})` }), hash = (i) => Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1;
  // Plates that fit together: a net of six-cornered pieces with their corners moved a little.
  const S = 15, corner = (x, y) => { const k = Math.round(x * 3) * 31 + Math.round(y * 3) * 17; return [CX + x + (hash(k) - 0.5) * 9, CY + (y + (hash(k + 7) - 0.5) * 9) * RY / RX * 1.15]; };
  const plates = []; for (let r = -6; r <= 6; r++) for (let q = -7; q <= 7; q++) { const x = (q + (r & 1) / 2) * S * 1.732, y = r * S * 1.5; if (Math.hypot(x, y * 1.15) > RX + 12) continue; plates.push({ x: CX + x, y: CY + y * RY / RX * 1.15, i: plates.length, pts: [0, 1, 2, 3, 4, 5].map((k) => { const a = (k + 0.5) * Math.PI / 3; return corner(x + S * Math.cos(a), y + S * Math.sin(a)); }), e: film.add('path', { style: 'stroke-linejoin:round' }) }); }
  svg.add('ellipse', { cx: CX, cy: CY, rx: RX, ry: RY, class: 'f heavy' });
  // What the water brought.
  const spots = []; for (let i = 0; spots.length < 27 && i < 2000; i++) { const x = CX - 124 + hash(i) * 248, y = 132 + hash(i + 999) * 82, half = 126 - Math.max(0, y - 120) * 0.72; if (Math.abs(x - CX) < half && spots.every((s) => Math.hypot(s[0] - x, s[1] - y) > 19)) spots.push([x, y]); }
  const ions = spots.map(([x, y], i) => ({ kind: i % 3 === 0 ? 'a' : 'b', e: svg.add('circle', { cx: x, cy: y, r: i % 3 === 0 ? 7 : 6 }) }));
  const gas = Array.from({ length: 5 }, (_, i) => svg.add('circle', { cx: CX - 90 + i * 45, r: 4, class: 'f' }));
  // The spoon.
  const sp = svg.group(); sp.add('path', { d: 'M4 -6L26 -62', class: 'd', style: 'stroke-width:5' }); sp.add('ellipse', { rx: 13, ry: 8, class: 'd solid', style: 'stroke:var(--card)' }); const halo = sp.add('circle', { cx: 21, cy: -48, r: 15, class: 'd halo' }); sp.add('circle', { cx: 21, cy: -48, r: 9, class: 'd grip' });
  svg.add('circle', { cx: 44, cy: 272, r: 7, class: 'a solid plain' }); svg.add('text', { x: 56, y: 277 }, 'calcium'); svg.add('circle', { cx: 144, cy: 272, r: 6, class: 'b solid plain' }); svg.add('text', { x: 156, y: 277 }, 'hydrogen carbonate');
  const state = svg.add('text', { x: CX, y: 306, class: 'middle strong' });
  function draw() {
    const k = skin(), on = skinned();
    for (const p of plates) {
      let dx = 0, dy = 0, tilt = 0;
      for (const s of trail) { const d = Math.hypot(p.x - s, (p.y - CY - 4) * 2.2); if (d < 30) { const f = (1 - d / 30); dy += Math.sign(p.y - CY - 4 || 1) * f * 2.2; dx += (hash(p.i) - 0.5) * f * 3; tilt += (hash(p.i + 60) - 0.5) * f * 10; } }
      svg.show(p.e, on);
      svg.set(p.e, { d: `M${p.pts.map((q) => q.map((v) => round(v, 1)).join(' ')).join('L')}Z`, transform: trail.length ? `translate(${round(dx, 1)} ${round(limit(dy, -11, 11), 1)}) rotate(${round(limit(tilt, -24, 24))} ${round(p.x)} ${round(p.y)})` : null, style: `fill:var(--muted);fill-opacity:${round(0.2 + 0.5 * k, 2)};stroke:${trail.length ? 'var(--card)' : 'none'};stroke-width:${trail.length ? 1 : 0}` });
    }
    const nA = Math.round(hard * 9 / 4), nB = Math.round(base() * 9 / 4); let a = 0, b = 0;
    for (const o of ions) { const show = o.kind === 'a' ? a++ < nA : b++ < nB; svg.show(o.e, show); svg.set(o.e, { class: `${o.kind} solid plain` }); }
    const used = Math.min(lemon, 2 * hard); gas.forEach((e, i) => { svg.show(e, used > i * 1.6 + 0.3); svg.set(e, { cy: 120 + (i % 2) * 6 }); });
    svg.set(sp.root, { transform: `translate(${round(spoon)} ${CY + 4})` });
    svg.set(state, {}, !on ? 'no skin to be seen' : k < 0.3 ? 'a thin skin' : trail.length > 3 ? 'the skin is broken' : 'a thick skin');
  }
  stage.drawn(draw);
  const fresh = () => { trail = []; }, setH = (v) => { hard = v; fresh(); }, setL = (v) => { lemon = v; fresh(); };
  const stir = (x) => { const to = limit(x, 52, 300), from = spoon; spoon = to; for (let s = Math.min(from, to); s <= Math.max(from, to); s++) if (Math.round(s) % 10 === 0 && !trail.includes(Math.round(s))) trail.push(Math.round(s)); };
  stage.handle({ at: () => [spoon + 21, CY - 44], way: 'sideways', to: (x) => stir(x - 21), axes: [{ label: 'Pull the spoon through', min: 52, max: 300, step: 8, get: () => spoon, set: stir, say: () => (trail.length > 3 && skinned() ? 'the skin is broken' : 'the spoon is in the tea') }] });
  stage.slider({ label: 'Hardness of the water', color: 'a', min: 0, max: 3, step: 0.5, get: () => hard, set: setH, say: (v) => (v ? `${say(v, 1)} mmol/l${v < 2 ? '' : ', hard'}` : 'none') });
  stage.slider({ label: 'Lemon juice', color: 'c', min: 0, max: 8, step: 1, get: () => lemon, set: setL, say: (v) => `${say(v, 0)} mmol/l of acid` });
  const go = (h, l) => { setH(h); setL(l); };
  return {
    checks: { crack: () => !stage.held && hard >= 2.5 && skin() > 0.3 && trail.length >= 12, lemon: () => !stage.held && hard >= 2.5 && !skinned(), soft: () => !stage.held && lemon === 0 && !skinned() },
    solve: { crack() { go(3, 0); stage.update(); stir(spoon > 170 ? 60 : 290); stage.update(); }, lemon() { go(3, 6); stage.update(); }, soft() { go(0.5, 0); stage.update(); } },
    film: { crack: async (f) => { await f.set(1, 3); await f.set(0, 290); await f.wait(0.5); }, lemon: async (f) => { await f.set(2, 6); await f.wait(0.5); }, soft: async (f) => { await f.set(2, 0); await f.set(1, 0.5); await f.wait(0.4); } },
  };
});
