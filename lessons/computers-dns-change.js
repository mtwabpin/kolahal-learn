// A crowd of resolvers, each with a copy of an address that runs out at its own moment. A finger pulls the time, and the moment at which the owner made copies short-lived. The address changes at hour 0.
visual('computers-dns-change', (stage) => {
  const MANY = 24, LONG = 24, SHORT = 1, FROM = -48, TO = 26;
  // When each one fetched its first copy: spread over a day, in no order (multiples of a number that shares no factor with 24), a little off the full hours.
  const PHASE = Array.from({ length: MANY }, (_, i) => ((i * 7 + 3) % MANY) + 0.5);
  let now = 0, early = 0; // early: the hour at which answers began to say "keep for 1 hour". 0: never before the change
  /** The copy that resolver [i] has at hour [at]: when it was fetched, and for how long it may be kept. Each fetches anew as soon as its copy has run out. */
  function copy(i, at) {
    let f = FROM - LONG + PHASE[i], keep = LONG;
    while (f + keep <= at) { f += keep; keep = early < 0 && f >= early ? SHORT : LONG; }
    return { old: f < 0, left: (f + keep - at) / keep, hours: f + keep - at };
  }
  const fresh = (at = now) => PHASE.filter((_, i) => !copy(i, at).old).length;

  const X = (h) => 16 + (h - FROM) / (TO - FROM) * 328, xAt = (x) => FROM + (x - 16) / 328 * (TO - FROM), NOW = 208, EARLY = 268;
  const svg = stage.svg(360, 312, 'Twenty-four resolvers with their copies, and a line of time with the change at hour 0'), shapes = svg.group(), over = svg.group();
  function draw() {
    shapes.clear(); over.clear();
    PHASE.forEach((_, i) => {
      const x = 26 + (i % 8) * 44, y = 24 + Math.floor(i / 8) * 46, { old, left } = copy(i, now), c = old ? 'b' : 'd', a = TAU * Math.min(left, 0.9999), r = 16;
      shapes.add('circle', { cx: x, cy: y, r, class: c });
      shapes.add('path', { d: `M${x} ${y}V${y - r}A${r} ${r} 0 ${a > TAU / 2 ? 1 : 0} 1 ${round(x + r * Math.sin(a), 2)} ${round(y - r * Math.cos(a), 2)}Z`, class: `${c} area plain`, style: 'fill-opacity:.55' });
      if (!old) shapes.add('path', { d: `M${x - 5} ${y}l4 4l7 -8`, class: 'd heavy', style: 'stroke-width:3' });
    });
    // Time. What is between the early moment and the change has answers that are kept for an hour.
    shapes.add('path', { d: `M${X(0)} 166V${EARLY + 18}`, class: 'd bold' });
    shapes.add('text', { x: X(0), y: 158, class: 'middle d' }, 'address changes');
    shapes.add('path', { d: `M${X(FROM)} ${NOW}H${X(TO)}`, class: 'grid', style: 'stroke-width:4' });
    shapes.add('path', { d: `M${X(FROM)} ${EARLY}H${X(0)}`, class: 'grid', style: 'stroke-width:4' });
    if (early < 0) shapes.add('path', { d: `M${X(early)} ${EARLY}H${X(0)}`, class: 'a heavy' });
    for (const h of [-48, -24, 24]) { shapes.add('path', { d: `M${X(h)} ${NOW - 5}v10`, class: 'axis' }); shapes.add('text', { x: h === -48 ? X(h) - 10 : X(h), y: NOW + 26, class: h === -48 ? '' : 'middle' }, h < 0 ? `−${-h} h` : `+${h} h`); }
    for (const [x, y, c, text] of [[X(now), NOW, 'e', 'now'], [X(early), EARLY, 'a', early < 0 ? 'keep for 1 h' : 'keep for 1 h?']]) {
      over.add('text', { x: limit(x, c === 'a' ? 46 : 20, 340), y: c === 'a' ? y + 31 : y - 19, class: `middle strong ${c}` }, text);
      over.add('circle', { cx: x, cy: y, r: 14, class: `${c} halo` });
      over.add('circle', { cx: x, cy: y, r: 8, class: `${c} grip` });
    }
  }
  stage.drawn(draw);
  const setNow = (h) => { now = limit(Math.round(h), FROM, TO); }, setEarly = (h) => { early = limit(Math.round(h), FROM, 0); };
  const hour = (h) => (h === 0 ? 'hour 0' : `${Math.abs(h)} h ${h < 0 ? 'before' : 'after'}`);
  stage.handle({ at: () => [X(now), NOW], way: 'sideways', to: (x) => setNow(xAt(x)), axes: [{ label: 'The time now', min: FROM, max: TO, step: 1, get: () => now, set: setNow, say: (v) => (v ? `${hour(v)} the change` : 'the moment of the change') }] });
  stage.handle({ at: () => [X(early), EARLY], way: 'sideways', to: (x) => setEarly(xAt(x)), axes: [{ label: 'When answers begin to say: keep for 1 hour', min: FROM, max: 0, step: 1, get: () => early, set: setEarly, say: (v) => (v ? `${hour(v)} the change` : 'not before the change') }] });
  stage.numbers(() => `[e:now]: ${now ? `${hour(now)} the change` : 'the change'} | [b:old address]: ${MANY - fresh()} | [d:new]: ${fresh()}`);
  const put = (n, e) => () => { now = n; early = e; stage.update(); };
  return {
    checks: { half: () => !stage.held && Math.abs(fresh() - 12) <= 2, all: () => !stage.held && early === 0 && fresh() === MANY, plan: () => !stage.held && early < 0 && now >= 1 && now <= 3 && fresh(1) === MANY },
    solve: { half: put(12, 0), all: put(24, 0), plan: put(1, -30) },
  };
});
