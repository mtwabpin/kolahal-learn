// What holds an elevator when its ropes don't: a wheel with two weights that swing out with speed, and wedges that the falling cabin pulls into their place by itself.
visual('things-elevator-catch', (stage) => {
  const USUAL = 1, CATCH = 1.4, G = 10, SLOWER = 14; // meters a second, and how much slower a fall is shown
  const HOOKED = 0.12; // where a weight that is out touches the hook
  let speed = 0, cut = false, caught = false, deep = 0, wedge = 0, fell = 0, spin = 0, scroll = 0, usual = false, freed = false;
  /** How far the two weights are out, from 0 to 1, where they reach the hook: the force outward grows with the square of the speed. */
  const out = () => caught ? 1 : Math.min(1, (speed / CATCH) ** 2);

  const W = 360, H = 328, M = 42, GX = 58, GY = 54, GR = 34, RAIL = 158, CX = 262, CW = 156, TOP = 128, CH = 112, U = 26, BOT = 318;
  const svg = stage.svg(W, H, 'A cabin on a rail with wedges beside it, and a wheel with two weights whose rope goes along with the cabin');
  const back = svg.add('path', { class: 'f', style: 'stroke-opacity:.35' });
  // The loop of thin rope around the wheel of the governor, and a hook that its weights can reach.
  const loop = svg.add('path', { class: 'd bold', d: `M${GX - GR} ${GY}V${BOT - 30}A${GR} ${GR} 0 0 0 ${GX + GR} ${BOT - 30}V${GY}` }), knots = svg.add('path', { class: 'd heavy' });
  svg.add('circle', { cx: GX, cy: BOT - 30, r: 4, class: 'd' });
  const gov = svg.group();
  gov.add('circle', { r: GR, class: 'd area bold' });
  const flies = [0, 1].map(() => gov.add('path', { class: 'b solid', d: 'M0 0Q8 -14 24 -12Q28 -4 22 2Q10 0 0 0Z' })), pins = [0, 1].map((k) => gov.add('circle', { cx: k ? 16 : -16, cy: k ? 10 : -10, r: 3, class: 'b solid' }));
  svg.add('circle', { cx: GX, cy: GY, r: 4, class: 'd solid' });
  const hook = svg.add('path', { class: 'c heavy', d: `M${GX + GR + 20} ${GY - 32}H${GX + GR + 4}L${GX + GR - 1} ${GY - 24}` });
  svg.add('path', { d: `M${RAIL - 5} 4H${RAIL + 5}V${BOT + 4}H${RAIL - 5}Z`, class: 'f area' });
  const ropes = svg.add('path', { class: 'f bold' }), cabin = svg.group(), moving = svg.group();
  cabin.add('rect', { x: -CW / 2, y: 0, width: CW, height: CH, rx: 7, class: 'a area bold' });
  cabin.add('path', { d: `M-16 0V-9H16V0`, class: 'a heavy' });
  const person = (x, y) => { cabin.add('circle', { cx: x, cy: y - 69, r: 8, class: 'a solid plain' }); cabin.add('path', { d: `M${x - 9} ${y - 26}V${y - 46}Q${x - 9} ${y - 58} ${x} ${y - 58}Q${x + 9} ${y - 58} ${x + 9} ${y - 46}V${y - 26}H${x + 6.5}V${y - 2}H${x - 6.5}V${y - 26}Z`, class: 'a solid plain' }); };
  person(18, CH - 3);
  person(52, CH - 3);
  // The block under the cabin holds the rail from both sides. Its inner sides come closer toward the top.
  const block = (s) => `M${s * 13} ${CH - 20}L${s * 28} ${CH + 50}H${s * 42}V${CH - 20}Z`;
  for (const s of [-1, 1]) cabin.add('path', { transform: `translate(${RAIL - CX} 0)`, d: block(s), class: 'a area bold' });
  cabin.add('path', { transform: `translate(${RAIL - CX} 0)`, d: `M-42 ${CH - 20}H42`, class: 'a heavy' });
  const wedges = [-1, 1].map((s) => moving.add('path', { d: `M${s * 1.5} -42H${s * 8}L${s * 17} 0H${s * 1.5}Z`, class: 'c solid plain' }));
  const rod = moving.add('path', { class: 'c heavy' });
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const arrow = svg.arrow('e heavy'), fast = svg.add('text', { class: 'e strong' });

  const y = () => TOP - 12 + deep * U;
  function draw() {
    const o = out(), at = y();
    svg.set(back, { d: Array.from({ length: 4 }, (_, k) => ((k * 120 - scroll * M) % 480 + 480) % 480 - 60).filter((v) => v > 2 && v < BOT).map((v) => `M${RAIL + 14} ${round(v)}H${W - 4}`).join('') });
    svg.set(knots, { d: Array.from({ length: 11 }, (_, k) => { const a = (((k * 24 - scroll * M) % 264) + 264) % 264 + GY - 6, b = (((k * 24 + scroll * M) % 264) + 264) % 264 + GY - 6; return [a < BOT - 30 && a > GY ? `M${GX + GR - 3} ${round(a)}h6` : '', b < BOT - 30 && b > GY ? `M${GX - GR - 3} ${round(b)}h6` : '']; }).flat().join('') });
    svg.set(gov.root, { transform: `translate(${GX} ${GY}) rotate(${round(spin * 360 + 20)})` });
    flies.forEach((f, k) => svg.set(f, { transform: `rotate(${k * 180}) translate(-16 -10) rotate(${round(8 - o * 62)})` }));
    hook.style.strokeOpacity = caught ? 1 : 0.5;
    svg.set(ropes, { d: cut ? `M${CX - 9} 0V22l3 7M${CX} 0V30l-3 6M${CX + 9} 0V18l2 8M${CX - 9} ${at - 10}q-6 -12 -12 -14M${CX} ${at - 10}q2 -12 -3 -18M${CX + 9} ${at - 10}q5 -10 12 -11` : `M${CX - 9} 0V${at - 9}M${CX} 0V${at - 9}M${CX + 9} 0V${at - 9}` });
    svg.set(cabin.root, { transform: `translate(${CX} ${round(at)})` });
    // The wedges hang on the thin rope: when that stands still, the cabin goes down past them.
    const w = at + CH + 42 - wedge * U, near = (1 - wedge) * 5.5;
    wedges.forEach((e, k) => svg.set(e, { transform: `translate(${RAIL + (k ? 1 : -1) * (5 + near)} ${round(w)})` }));
    svg.set(rod, { d: `M${GX + GR} ${w + 5}H${RAIL + 22 + near}M${RAIL - 14 - near} ${w + 5}V${w - 2}M${RAIL + 14 + near} ${w + 5}V${w - 2}` });
    const [x0, y0] = hand();
    for (const e of [halo, grip]) { svg.set(e, { cx: x0, cy: y0 }); svg.show(e, caught); }
    arrow.to(CX - 48, at + 24, CX - 48, at + 24 + speed * 46, 13);
    svg.set(fast, { x: CX - 38, y: at + 30 }, speed > 0 ? `${say(speed, 1)} m/s` : '');
  }
  const hand = () => [CX - 48, y() + CH - 30];
  const run = stage.motion((s) => {
    if (stage.held && (caught || cut)) return; // a cabin that a finger holds sinks again when it is let go
    if (caught && wedge < 1) { wedge = Math.min(1, wedge + s * 1.6); deep = wedge; }
    else if (cut && !caught) {
      const t = s / SLOWER;
      speed += G * t; fell += speed * t; scroll += speed * t; spin += speed * t / 0.9;
      if (speed >= CATCH) { fell = CATCH ** 2 / 2 / G; hold(); }
    } else if (!caught && speed > 0) { scroll += speed * s; spin += speed * s / 0.9; } else return run.rest();
    stage.update();
  }, { held: false });
  function hold() { caught = true; spin = HOOKED; freed = false; speed = 0; if (stage.calm) wedge = deep = 1; else run.go(); }
  function setSpeed(v) {
    if (caught || cut) return;
    speed = v;
    if (speed >= CATCH - 1e-9) return hold();
    if (speed > 0 && !stage.calm) run.go();
  }
  /** Up is the only way out: then the cabin no longer sits on the wedges. */
  function lift(v) {
    if (!caught) return;
    wedge = deep = limit(1 - v, 0, 1);
    if (!stage.calm) run.go();
    if (wedge < 0.06) { wedge = deep = 0; caught = false; freed = true; if (cut) { fell = 0; speed = 0; if (stage.calm) hold(); else run.go(); } }
  }
  function ropesCut() {
    if (cut) { cut = false; caught = false; wedge = deep = 0; speed = 0; fell = 0; return; }
    cut = true; caught = false; wedge = deep = 0; speed = 0; fell = 0; freed = false;
    if (stage.calm) { fell = CATCH ** 2 / 2 / G; hold(); } else run.go();
  }
  stage.drawn(draw);
  stage.numbers(() => (caught ? (cut ? `The [c:hook] caught after about ${say(fell * 100, 0)} cm` : '[c:Held by the wedges]') : cut ? `It falls: [e:${say(speed, 1)} m/s] | ${SLOWER} times slower` : `[e:Speed] ${say(speed, 1)} m/s | usual ${USUAL} m/s`));
  const pull = stage.handle({
    at: hand, way: 'upright', to: (x, v) => lift(1 - (v - (TOP - 12 + CH - 30)) / U),
    axes: [{ label: 'Cabin, lifted off the wedges', min: 0, max: 1, step: 0.25, get: () => (caught ? 1 - wedge : 0), set: lift, say: (v) => `${Math.round(v * 100)}%` }],
  });
  // The button comes first: the slider comes and goes, and so it never turns up under the finger that pressed the button.
  stage.buttons([[() => (cut ? 'Hang it on new ropes' : 'Cut the ropes'), ropesCut]]);
  const slide = stage.slider({ label: 'Cabin goes down', color: 'e', min: 0, max: 1.6, step: 0.1, get: () => speed, set: setSpeed, say: (v) => `${say(v, 1)} m/s` });
  const show = () => { pull.show(caught); slide.show(!caught && !cut); };
  stage.again.push(show);
  show();
  const reset = () => { speed = 0; cut = caught = false; wedge = deep = fell = 0; };
  return {
    checks: { usual: () => Math.abs(speed - USUAL) < 0.01 && !cut, trip: () => caught && !cut && wedge === 1, free: () => freed && !caught && !cut, cut: () => cut && caught && wedge === 1 },
    solve: {
      usual() { reset(); setSpeed(USUAL); stage.update(); },
      trip() { reset(); setSpeed(CATCH); wedge = deep = 1; stage.update(); },
      free() { reset(); caught = true; lift(1); stage.update(); },
      cut() { reset(); cut = true; fell = CATCH ** 2 / 2 / G; hold(); wedge = deep = 1; stage.update(); },
    },
    film: {
      usual: async (f) => { await f.set(2, 1); await f.wait(1.6); },
      trip: async (f) => { await f.set(2, 1.4); await f.wait(1.2); },
      free: async (f) => { if (!caught) { await f.set(2, 1.4); await f.wait(1); } await f.set(0, 1); },
      cut: async (f) => { await f.press('Cut the ropes', 3.2); },
    },
  };
});
