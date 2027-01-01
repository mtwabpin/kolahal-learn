// A wall of 10 m that runs away from us. Pull a post to its middle, turn the wall, and then set up a row of posts that are equally far apart.
visual('pictures-draw-halfway', (stage) => {
  const W = 360, H = 250, VIEW = 240, NEAR = 4, MID = 180, SKY = 150, EYE = 1.2, HIGH = 3, LONG = 10; // the near edge is 4 m away and 60 units for each meter
  let show = 0, turn = 40, post = 2.6, third = 6.6, found = false, row = false;
  const rad = () => turn * TAU / 360;
  const on = (along, y) => { const d = NEAR + along * Math.sin(rad()); return [MID + VIEW * (along * Math.cos(rad()) - 2.7) / d, SKY + VIEW * (EYE - y) / d].map((v) => round(v, 1)); };
  /** Which place on the wall's foot is seen at x. */
  const along = (x) => { const u = x - MID, d = VIEW * Math.cos(rad()) - u * Math.sin(rad()); return d <= 1 ? LONG : (u * NEAR + VIEW * 2.7) / d; };
  const upright = (t) => `M${on(t, 0)}L${on(t, HIGH)}`;
  const svg = stage.svg(W, H, 'A wall that runs away from us, with a post to pull along it');
  svg.add('line', { x1: 4, x2: W - 4, y1: SKY, y2: SKY, class: 'grid' });
  const wall = svg.add('path', { style: 'fill:color-mix(in srgb, var(--info) 24%, var(--card));stroke:var(--text)' });
  const rows = svg.add('path', { style: 'stroke:var(--text);stroke-width:1;stroke-opacity:.35' });
  const rails = svg.add('path', { style: 'stroke:var(--text);stroke-width:2' }), more = svg.add('path', { style: 'stroke:var(--muted);stroke-width:4' }), fixed = svg.add('path', { style: 'stroke:var(--text);stroke-width:5' });
  const cross = svg.add('path', { class: 'c bold' }), pole = svg.add('path', { class: 'b', style: 'stroke-width:5' }), dot = svg.add('circle', { r: 6, class: 'a dot' });
  const halo = svg.add('circle', { r: 14, class: 'b halo' }), grip = svg.add('circle', { r: 8, class: 'b grip' }), haloE = svg.add('circle', { r: 14, class: 'e halo' }), gripE = svg.add('circle', { r: 8, class: 'e grip' });
  const near = () => Math.abs(third - 4) < 0.16;
  function draw() {
    if (!stage.held) { if (!show && Math.abs(post - 5) < 0.21) found = true; if (show) row = near(); }
    svg.set(wall, { d: `M${[on(0, 0), on(0, HIGH), on(LONG, HIGH), on(LONG, 0)].join('L')}Z` });
    svg.set(rows, { d: [0.5, 1, 1.5, 2, 2.5].map((y) => `M${on(0, y)}L${on(LONG, y)}`).join('') });
    for (const e of [wall, rows]) svg.show(e, !show);
    svg.set(rails, { d: [0.15, HIGH].map((y) => `M${on(0, y)}L${on(LONG, y)}`).join('') });
    svg.show(rails, show === 1);
    svg.set(fixed, { d: [0, 2].map(upright).join('') });
    svg.show(fixed, show === 1);
    svg.set(more, { d: [6, 8, 10].map(upright).join('') });
    svg.show(more, show === 1 && row);
    const t = show ? third : post;
    svg.set(pole, { d: upright(t) });
    svg.set(cross, { d: show ? `M${on(0, HIGH)}L${on(third, 0)}` : `M${on(0, 0)}L${on(LONG, HIGH)}M${on(0, HIGH)}L${on(LONG, 0)}` });
    svg.show(cross, show === 1 || found);
    const [dx, dy] = on(2, HIGH / 2);
    svg.set(dot, { cx: dx, cy: dy });
    svg.show(dot, show === 1);
    const [x, y] = on(t, 0), [ex, ey] = on(LONG, HIGH);
    for (const e of [halo, grip]) svg.set(e, { cx: x, cy: y });
    for (const e of [haloE, gripE]) { svg.set(e, { cx: ex, cy: ey }); svg.show(e, !show); }
  }
  stage.drawn(draw);
  const put = (v) => { if (show) third = limit(snap(v, 0.1), 2.6, 9); else post = limit(snap(v, 0.1), 0.6, 9); };
  const swing = (v) => { turn = limit(snap(v, 1), 32, 68); };
  stage.handle({ at: () => on(show ? third : post, 0), way: 'sideways', to: (x) => put(along(x)), axes: [{ label: 'Where the post stands', min: 0.6, max: 9, step: 0.1, get: () => (show ? third : post), set: put, say: (v) => `${say(v)} meters along` }] });
  const end = stage.handle({
    at: () => on(LONG, HIGH), way: 'sideways',
    to: (x) => { let best = turn, off = 1e9; const was = turn; for (let a = 32; a <= 68; a++) { turn = a; const e = Math.abs(on(LONG, 0)[0] - x); if (e < off) [best, off] = [a, e]; } turn = was; swing(best); },
    axes: [{ label: 'How far the wall is turned away', min: 32, max: 68, step: 1, get: () => turn, set: swing, say: (v) => `${say(v)} degrees` }],
  });
  stage.numbers(() => (show ? `From post 1 to 2: 2 m | [b:From post 2 to 3: ${say(round(third - 2, 1))} m]` : `[b:In front of the post: ${say(post)} m] | Behind it: ${say(round(LONG - post, 1))} m`));
  stage.choice({ label: 'What is drawn', options: ['A wall', 'A row of posts'], get: () => show, set: (v) => { show = v; if (v) turn = 40; end.show(!v); } });
  const go = (act) => () => { act(); stage.update(); };
  return {
    checks: { half: () => !stage.held && !show && Math.abs(post - 5) < 0.21, turned: () => !stage.held && !show && found && turn >= 60, third: () => !stage.held && show === 1 && near() },
    solve: { half: go(() => { show = 0; post = 5; }), turned: go(() => { show = 0; post = 5; found = true; turn = 66; }), third: go(() => { show = 1; turn = 40; end.show(false); third = 4; }) },
  };
});
