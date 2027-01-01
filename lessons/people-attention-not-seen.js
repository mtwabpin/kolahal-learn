// What one doesn't see when one looks: two pictures of a place by a lake take turns, with an empty moment between them or without. One large thing is
// different in the second. With the gap it is hard to find; without it, it jumps, and the eye goes there.
visual('people-attention-not-seen', (stage) => {
  // A picture stays 0.6 s and the gap is 0.25 s, so the picture goes away about once a second: slow enough to look at without harm.
  const W = 360, H = 262, STAY = 0.6, GAP = 0.25;
  const CHANGES = [
    { name: 'the rail of the fence', box: [4, 196, 352, 54] }, { name: 'the mountain on the right', box: [214, 48, 142, 74] },
    { name: 'the chimney', box: [120, 62, 110, 44] }, { name: 'the cloud', box: [18, 8, 186, 46] },
  ];
  let which = 0, gap = true, second = false, hidden = false, time = 0, turns = 0, found = false, known = [], missed = null; // turns: how often the picture has changed since the last setting
  const svg = stage.svg(W, H, 'A house by a lake with mountains, a boat, a tree and a fence');
  const scene = svg.group(), ring = svg.add('rect', { rx: 14, class: 'e bold' }), other = svg.add('circle', { r: 16, class: 'f dashed bold' });
  const fill = (c, part) => `fill:color-mix(in srgb, var(--${c}) ${part}%, var(--card));stroke:var(--muted);stroke-width:1.5`;
  function picture(b) {
    scene.clear();
    const is = (k) => b && which === k, p = (d, c, part) => scene.add('path', { d, style: fill(c, part) });
    scene.add('rect', { x: 2, y: 2, width: 356, height: 258, rx: 14, style: fill('info', 14) });
    scene.add('circle', { cx: 312, cy: 30, r: 15, style: fill('warn', 70) });
    const cx = is(3) ? 148 : 58;
    p(`M${cx - 30} 40C${cx - 38} 26 ${cx - 18} 20 ${cx - 12} 26C${cx - 6} 10 ${cx + 16} 12 ${cx + 16} 24C${cx + 34} 20 ${cx + 40} 40 ${cx + 24} 40Z`, 'text', 12);
    p('M2 124L48 70L82 104L112 82L160 124Z', 'muted', 42);
    p(is(1) ? 'M196 124L288 54L356 118V124Z' : 'M196 124L240 96L286 102L330 84L356 100V124Z', 'muted', 42);
    scene.add('rect', { x: 2, y: 124, width: 356, height: 62, style: fill('info', 46) });
    p('M2 178C60 164 120 186 190 174C250 164 310 182 358 172V246A14 14 0 0 1 344 260H16A14 14 0 0 1 2 246Z', 'good', 46);
    // The boat, the house and the tree.
    p('M34 146H88L78 160H44Z', 'bad', 55);
    p('M60 143V104L84 138H60Z', 'text', 14);
    const chimney = is(2) ? 196 : 138;
    scene.add('rect', { x: chimney, y: 68, width: 16, height: 34, style: fill('bad', 62) });
    scene.add('rect', { x: 128, y: 114, width: 94, height: 74, style: fill('warn', 34) });
    p('M116 116L175 76L234 116Z', 'bad', 46);
    scene.add('rect', { x: 142, y: 128, width: 22, height: 22, style: fill('info', 60) });
    scene.add('rect', { x: 182, y: 140, width: 24, height: 48, style: fill('muted', 55) });
    scene.add('rect', { x: 284, y: 138, width: 12, height: 54, style: fill('warn', 50) });
    p('M290 84C318 84 330 108 316 122C330 142 306 156 290 150C272 156 250 142 264 122C250 106 264 84 290 84Z', 'good', 72);
    // The fence in front: posts, and one rail that is high or low.
    const rail = is(0) ? 234 : 212;
    for (let x = 22; x < 350; x += 52) scene.add('rect', { x, y: 200, width: 9, height: 50, style: fill('warn', 52) });
    scene.add('rect', { x: 8, y: rail - 5, width: 344, height: 10, style: fill('warn', 52) });
  }
  function draw() {
    picture(second);
    svg.show(scene, !hidden);
    const [x, y, width, height] = CHANGES[which].box;
    svg.set(ring, { x, y, width, height });
    svg.show(ring, found && !run?.on);
    svg.show(other, !!missed);
    if (missed) svg.set(other, { cx: missed[0], cy: missed[1] });
  }
  let run = null;
  stage.drawn(draw);
  run = stage.motion((seconds) => {
    time += seconds;
    if (hidden ? time >= GAP : time >= (gap ? STAY : STAY + GAP)) {
      time = 0;
      if (gap && !hidden) hidden = true; else { hidden = false; second = !second; turns++; missed = null; }
      stage.update();
    }
  }, { go: false, held: false });
  const stop = () => { run.rest(); hidden = false; time = 0; };
  const anew = () => { stop(); second = false; turns = 0; missed = null; };
  const find = () => { stop(); found = true; missed = null; if (!known.includes(which)) known.push(which); };
  stage.tap((x, y) => {
    const [a, b, w, h] = CHANGES[which].box;
    if (!turns) return;
    if (x >= a - 6 && x <= a + w + 6 && y >= b - 6 && y <= b + h + 6) find(); else missed = [x, y];
    stage.update();
  });
  stage.numbers(() => (found && !run.on ? `It is [e:${CHANGES[which].name}]` : missed ? 'That part stays the same' : turns || run.on ? `The picture has changed ${turns} ${turns === 1 ? 'time' : 'times'}` : 'Two pictures take turns'));
  stage.choice({ label: 'Between the two pictures', options: ['With a gap', 'Without a gap'], get: () => (gap ? 0 : 1), set: (v) => { if (gap === !v) return; gap = !v; anew(); found = false; } });
  stage.buttons([
    [() => (run.on ? 'Stop' : 'Start'), () => { if (run.on) stop(); else { found = false; missed = null; turns = 0; run.go(); } }],
    ['Show it', find],
    ['Next picture', () => { anew(); which = (which + 1) % CHANGES.length; found = false; }],
  ]);
  return {
    // Somebody who finds it before the third change is done too.
    checks: { gap: () => gap && (turns >= 3 || (found && turns > 0)), plain: () => !gap && found, back: () => gap && (turns >= 3 || (found && turns > 0)) && known.includes(which) },
    solve: {
      gap: () => { gap = true; turns = 3; second = false; stage.update(); },
      plain: () => { gap = false; turns = 2; find(); stage.update(); },
      back: () => { gap = true; anew(); found = false; if (!known.includes(which)) known.push(which); turns = 3; stage.update(); },
    },
    film: {
      gap: async (film) => { await film.press('Start', 3); },
      plain: async (film) => { if (gap) await film.press('Without a gap', 0.2); if (run.on) await film.press('Stop', 0.2); await film.press('Start', 2.1); await film.tap(180, 223); await film.wait(0.5); },
      back: async (film) => { if (run.on) await film.press('Stop', 0.2); if (!gap) await film.press('With a gap', 0.2); await film.press('Start', 3); },
    },
  };
});
