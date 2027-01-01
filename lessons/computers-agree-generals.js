// Two friends agree by messages that can get lost: time runs down. A storm is pulled up and down, and below it nothing arrives. Who gets all the messages that the plan has for them goes to the hut.
visual('computers-agree-generals', (stage) => {
  const INK = 'stroke:none;fill:var(--text)', ANA = 84, BEN = 268, GRIP = 332, TOP = 44, STEP = 30, FALL = 22;
  let plan = 2, here = 2; // messages in the plan, and how many of them arrive before the storm
  /** The last message of the plan that one of them waits for: an even one for Ana (0: none), an odd one for Ben. Each message answers the one before, so this one says that all before it arrived. */
  const needs = (who) => (plan % 2 === who ? plan : plan - 1);
  const goes = (who) => here >= needs(who), alone = () => goes(0) !== goes(1);
  const Y = (i) => TOP + STEP * i, storm = (k) => Y(k) + FALL * 0.55;
  const svg = stage.svg(360, 326, 'Messages between Ana and Ben, one under the other, a storm that stops them, and a hut where the two want to meet'), g = svg.group();
  const arrows = Array.from({ length: 6 }, (_, i) => svg.arrow(`${i % 2 ? 'b' : 'a'} bold`)), over = svg.group();
  const text = (x, y, words, c = 'middle', style = null) => g.add('text', { x, y, class: c, style }, words);
  const person = (x, y, c) => { g.add('circle', { cx: x, cy: y - 27, r: 6, class: `${c} solid plain` }); g.add('path', { d: `M${x - 9} ${y}v-9a9 9 0 0 1 18 0v9z`, class: `${c} solid` }); };
  stage.drawn(() => {
    g.clear();
    over.clear();
    const end = Y(plan) + 4, cut = storm(here);
    text(ANA, 24, 'Ana', 'a middle strong');
    text(BEN, 24, 'Ben', 'b middle strong');
    g.add('rect', { x: 12, y: cut, width: 320, height: storm(6) + 10 - cut, rx: 6, class: 'c area plain', style: 'fill-opacity:.1' });
    g.add('line', { x1: ANA, x2: ANA, y1: 34, y2: end, class: 'a bold' });
    g.add('line', { x1: BEN, x2: BEN, y1: 34, y2: end, class: 'b bold' });
    for (let i = 0; i < 6; i++) {
      const [from, to] = i % 2 ? [BEN - 5, ANA + 5] : [ANA + 5, BEN - 5];
      arrows[i].show(false);
      if (i >= plan) continue;
      const tail = i % 2 ? BEN + 15 : ANA - 15;
      if (i < here) arrows[i].to(from, Y(i), to, Y(i) + FALL);
      else if (i === here) {
        // It is under way when the storm comes.
        const x = from + (to - from) * 0.55;
        g.add('line', { x1: from, y1: Y(i), x2: x, y2: cut, class: 'c bold' });
        g.add('path', { d: `M${x - 6} ${cut - 6}l12 12m0 -12l-12 12`, class: 'c bold' });
      } else g.add('line', { x1: from, y1: Y(i), x2: to, y2: Y(i) + FALL, class: 'f dashed', style: 'stroke-opacity:.6' });
      text(tail, Y(i) + 5, i + 1, `${i <= here ? (i % 2 ? 'b' : 'a') : 'f'} middle strong`);
    }
    over.add('line', { x1: 12, x2: GRIP, y1: cut, y2: cut, class: 'c bold' });
    over.add('circle', { cx: GRIP, cy: cut, r: 14, class: 'c halo' });
    over.add('circle', { cx: GRIP, cy: cut, r: 8, class: 'c grip' });
    // The hut, and who stands there.
    g.add('path', { d: 'M150 284L176 262L202 284M156 281V306H196V281M170 306V290H182V306', class: 'f bold' });
    g.add('line', { x1: 20, x2: 340, y1: 306, y2: 306, class: 'grid' });
    person(goes(0) ? 132 : 44, 304, 'a');
    person(goes(1) ? 220 : 308, 304, 'b');
    text(44, 322, goes(0) ? 'Ana goes' : 'Ana stays', 'middle', INK);
    text(308, 322, goes(1) ? 'Ben goes' : 'Ben stays', 'middle', INK);
    text(176, 322, alone() ? `${goes(0) ? 'Ana' : 'Ben'} is alone` : goes(0) ? 'They meet' : 'Nobody there', `${alone() ? 'c' : goes(0) ? 'd' : 'f'} middle strong`);
  });
  stage.handle({
    at: () => [GRIP, storm(here)], way: 'upright', to: (x, y) => { here = limit(Math.round((y - storm(0)) / STEP), 0, plan); },
    axes: [{ label: 'Messages that arrive before the storm', min: 0, max: 6, step: 1, get: () => here, set: (v) => { here = Math.min(v, plan); } }],
  });
  stage.stepper({ label: 'Messages in the plan', min: 1, max: 6, get: () => plan, set: (v) => { plan = v; here = Math.min(here, plan); } });
  const go = (p, h) => () => { [plan, here] = [p, h]; stage.update(); };
  return {
    checks: { alone: () => !stage.held && alone(), five: () => !stage.held && plan === 5 && alone(), home: () => !stage.held && here >= 3 && !goes(0) && !goes(1) },
    solve: { alone: go(2, 1), five: go(5, 4), home: go(5, 3) },
  };
});
