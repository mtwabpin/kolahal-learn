// A request rolls along a pipe with five gates, and drops out at the first one that is closed: that gives the number of the answer. A finger pulls the gates up and down.
visual('computers-http-status', (stage) => {
  const GATES = [
    { code: 400, name: 'readable', words: 'Bad Request', say: 'This isn\'t a request I can read.' },
    { code: 401, name: 'who?', words: 'Unauthorized', say: 'I don\'t know who you are.' },
    { code: 403, name: 'allowed', words: 'Forbidden', say: 'I know you, and you may not.' },
    { code: 404, name: 'there', words: 'Not Found', say: 'I have nothing under that name.' },
    { code: 500, name: 'works', words: 'Internal Server Error', say: 'Something broke here, on my side.' },
  ];
  const WELL = { code: 200, words: 'OK', say: 'Here is what you asked for.' };
  const open = [true, false, true, false, false];
  let fog = true, way = 1; // fog: the gates behind the first closed one aren't shown yet; way: how far the request has rolled, from 0 to 1
  const stop = () => { const i = open.indexOf(false); return i < 0 ? 5 : i; }, answer = () => GATES[stop()] ?? WELL;

  const W = 360, H = 304, X = (i) => 52 + i * 60, PIPE = 112, UP = 38, DOWN = 86, OUT = 190, END = 340;
  const svg = stage.svg(W, H, 'A request in a pipe with five gates: below each closed gate it falls out at the number of the answer');
  svg.add('path', { d: `M4 ${PIPE - 15}H356M4 ${PIPE + 15}H356`, class: 'f bold' });
  const side = (a, b, c, t) => { svg.add('path', { d: `M${a} 226v6H${b}v-6`, class: `${c} bold` }); svg.add('text', { x: (a + b) / 2, y: 250, class: `middle ${c} strong` }, t); };
  side(28, 256, 'b', '4: the request'); side(270, 314, 'c', '5: the server');
  const shafts = GATES.map((g, i) => {
    const s = svg.group(), c = i < 4 ? 'b' : 'c';
    svg.add('path', { d: `M${X(i) - 30} ${PIPE + 15}h26`, style: 'stroke:none' });
    const pipe = s.add('path', { d: `M${X(i) - 28} ${PIPE + 15}V${OUT - 8}M${X(i) - 4} ${PIPE + 15}V${OUT - 8}`, class: `${c}` });
    const gap = s.add('path', { d: `M${X(i) - 26} ${PIPE + 15}H${X(i) - 6}`, style: 'stroke:var(--card);stroke-width:5;stroke-linecap:butt' });
    const plate = svg.add('path', { class: `${c} heavy`, style: 'stroke-width:6' });
    const halo = svg.add('circle', { r: 14, class: `${c} halo` }), grip = svg.add('circle', { r: 8, class: `${c} grip` });
    return { pipe, gap, plate, halo, grip, name: svg.add('text', { x: X(i), y: 15, class: 'middle', style: 'fill:var(--text)' }, g.name), code: svg.add('text', { x: X(i) - 16, y: OUT + 12, class: `middle ${c} strong` }, g.code) };
  });
  const well = svg.add('text', { x: END, y: OUT + 12, class: 'middle d strong' }, '200');
  svg.add('path', { d: `M${END} ${PIPE + 18}V${OUT - 10}`, class: 'd dashed' });
  const track = svg.add('path', { class: 'a dashed bold' }), ball = svg.add('circle', { r: 9, class: 'a solid', style: 'stroke:var(--card);stroke-width:2' });
  const big = svg.add('text', { x: 180, y: 278, class: 'middle strong', style: 'font-size:17px' }), small = svg.add('text', { x: 180, y: 299, class: 'middle', style: 'fill:var(--text)' });
  /** Where the request is when it has gone the part p of its way: along the pipe to the gate, then down. */
  function place(p) {
    const i = stop(), x = i < 5 ? X(i) - 16 : END, along = x - 12, all = along + OUT - 16 - PIPE, s = p * all;
    return s < along ? [12 + s, PIPE] : [x, PIPE + s - along];
  }
  function draw() {
    const s = stop();
    GATES.forEach((g, i) => {
      const e = shafts[i], hid = fog && i > s, y = open[i] || hid ? UP : DOWN;
      svg.show(e.gap, i === s); svg.set(e.pipe, { style: i === s ? '' : 'stroke-opacity:.3' });
      svg.set(e.plate, { d: `M${X(i)} ${y}V${open[i] || hid ? PIPE - 24 : PIPE + 12}`, style: `stroke-width:6${hid ? ';stroke-opacity:.25' : ''}` });
      for (const c of [e.halo, e.grip]) { svg.set(c, { cx: X(i), cy: y }); svg.show(c, !hid); }
      svg.set(e.name, { style: hid ? 'fill:var(--muted)' : 'fill:var(--text)' }, hid ? '?' : g.name);
      svg.set(e.code, { class: `middle ${i < 4 ? 'b' : 'c'} ${i === s ? 'strong' : ''}`, style: i === s ? 'font-size:17px' : '' });
    });
    svg.set(well, { style: s === 5 ? 'font-size:17px' : 'font-size:13px;font-weight:400' });
    const [x, y] = place(way), [tx, ty] = place(1);
    svg.set(track, { d: `M12 ${PIPE}H${tx}V${ty}` }); svg.set(ball, { cx: x, cy: y });
    const a = answer();
    svg.set(big, { class: `middle strong ${s === 5 ? 'd' : s === 4 ? 'c' : 'b'}` }, `${a.code} ${a.words}`); svg.set(small, {}, a.say);
  }
  const roll = stage.motion((s) => { way = Math.min(1, way + s * 1.3); draw(); if (way >= 1) roll.rest(); }, { go: false });
  stage.drawn(draw);
  const set = (i, up) => {
    if (open[i] === up) return;
    if (fog && i > stop()) return;
    open[i] = up;
    if (stop() === 5) fog = false; // all has been seen
    if (!stage.calm) { way = 0; roll.go(); }
  };
  GATES.forEach((g, i) => stage.handle({ at: () => [X(i), open[i] || (fog && i > stop()) ? UP : DOWN], way: 'upright', to: (x, y) => set(i, y < (UP + DOWN) / 2),
    axes: [{ label: `Gate: ${g.name}`, min: 0, max: 1, step: 1, get: () => Number(open[i]), set: (v) => set(i, v > 0.5), say: () => (fog && i > stop() ? 'not reached yet' : open[i] ? 'open' : 'closed') }] }));
  const put = (...list) => () => { list.forEach((v, i) => { open[i] = !!v; }); fog = false; way = 1; stage.update(); };
  return {
    checks: { through: () => !stage.held && stop() === 5, first: () => !stage.held && !fog && stop() === 1 && open.filter((o) => !o).length > 1, server: () => !stage.held && !fog && stop() === 4 },
    solve: { through: put(1, 1, 1, 1, 1), first: put(1, 0, 1, 0, 1), server: put(1, 1, 1, 1, 0) },
    film: {
      through: async (f) => { for (const i of [1, 3, 4]) { await f.set(i, 1); await f.wait(1); } },
      first: async (f) => { await f.set(3, 0); await f.wait(1); await f.set(1, 0); await f.wait(1); },
      server: async (f) => { await f.set(1, 1); await f.wait(0.6); await f.set(3, 1); await f.wait(0.6); await f.set(4, 0); await f.wait(1); },
    },
  };
});
