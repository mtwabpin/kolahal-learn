// A ticket that says itself whose it is and how long it counts, with a seal under it. A finger changes the hour in the ticket, and moves the clock.
visual('computers-signin-seal', (stage) => {
  // Real ones: the first 8 of 64 hex digits of HMAC-SHA-256 over "name: ada\nuntil: 14:00" and so on, with the secret key "only the site knows this".
  const SEALS = { 9: '6cd8a17e', 10: 'c0f729eb', 11: 'cc532ea6', 12: '8d6b9118', 13: '1eafcea7', 14: 'ed944370', 15: 'cc834d91', 16: '2cf882a3', 17: '0d11ba0c', 18: '99caa815', 19: '94b2da96', 20: 'c6b006fa' };
  const GIVEN = 14, CLOSED = 12;
  let until = GIVEN, now = 10;
  const time = (h) => `${Math.floor(h)}:${h % 1 ? '30' : '00'}`, fits = () => SEALS[until] === SEALS[GIVEN], inTime = () => now < until, enters = () => fits() && inTime();
  const svg = stage.svg(360, 300, 'On the left a ticket with a name, an hour and a seal. On the right, what the site checks. Below, the hour of the ticket and the clock'), MONO = 'font-family:var(--mono);stroke:none';
  svg.add('path', { d: 'M8 20q0 -12 12 -12h132q12 0 12 12v26a8 8 0 0 0 0 16v46q0 12 -12 12h-132q-12 0 -12 -12v-46a8 8 0 0 0 0 -16z', class: 'b area bold' });
  const text = (x, y, c, s = '') => svg.add('text', { x, y, class: c, style: s });
  svg.set(text(20, 30, '', 'stroke:none'), {}, 'the ticket');
  svg.set(text(20, 54, 'strong', MONO), {}, 'name: ada');
  const hour = text(20, 78, 'strong', MONO), seal = text(20, 106, 'strong', MONO);
  svg.set(seal, {}, SEALS[GIVEN]);
  svg.add('circle', { cx: 138, cy: 100, r: 12, class: 'a area bold' });
  svg.add('path', { d: 'M132 100l4 5l8 -10', class: 'a bold' });
  svg.set(text(184, 30, ''), {}, 'the site works out the seal');
  const again = text(184, 54, 'strong', MONO), same = text(270, 54, 'strong'), late = text(184, 78, 'strong');
  const gate = svg.add('rect', { x: 180, y: 90, width: 172, height: 30, rx: 15 }), verdict = svg.add('text', { x: 266, y: 110, class: 'middle on' });
  const X = (h) => 24 + (h - 9) * 28, ROW = 172, CLOCK = 246;
  svg.set(text(16, 148, 'b'), {}, 'the hour in the ticket');
  const line = svg.add('path', { class: 'b heavy' });
  svg.add('path', { d: `M${X(9)} ${ROW}H${X(20)}`, class: 'grid' });
  svg.set(text(16, 220, 'e'), {}, 'the clock');
  svg.add('path', { d: `M${X(9)} ${CLOCK}H${X(20)}${Array.from({ length: 12 }, (_, i) => `M${X(9 + i)} ${CLOCK - 4}v8`).join('')}`, class: 'axis' });
  for (const h of [9, 12, 14, 16, 18, 20]) svg.add('text', { x: X(h), y: 284, class: 'middle' }, `${h}:00`);
  svg.add('path', { d: `M${X(CLOSED)} ${CLOCK - 20}v32`, class: 'c bold' });
  svg.add('text', { x: X(CLOSED) + 6, y: 220, class: 'c' }, 'account closed');
  const rings = ['b', 'e'].map((c) => [svg.add('circle', { r: 14, class: `${c} halo` }), svg.add('circle', { r: 8, class: `${c} grip` })]);
  stage.drawn(() => {
    svg.set(hour, {}, `until: ${time(until)}`);
    svg.set(again, { class: `strong ${fits() ? 'd' : 'c'}` }, SEALS[until]);
    svg.set(same, { class: `strong ${fits() ? 'd' : 'c'}`, style: 'stroke:none' }, fits() ? 'the same' : 'different');
    svg.set(late, { class: `strong ${inTime() ? 'd' : 'c'}`, style: 'stroke:none' }, `${time(now)}: ${inTime() ? 'in time' : 'too late'}`);
    svg.set(gate, { class: `${enters() ? 'd' : 'c'} solid plain` });
    svg.set(verdict, {}, enters() ? 'comes in' : 'turned away');
    svg.set(line, { d: `M${X(9)} ${ROW}H${X(until)}` });
    for (const c of rings[0]) svg.set(c, { cx: X(until), cy: ROW });
    for (const c of rings[1]) svg.set(c, { cx: X(now), cy: CLOCK });
  });
  const setUntil = (v) => { until = limit(Math.round(v), 9, 20); }, setNow = (v) => { now = limit(Math.round(v * 2) / 2, 9, 19.5); }; // up to 19:30, so that an hour in the ticket can always be later
  stage.handle({ at: () => [X(until), ROW], way: 'sideways', to: (x) => setUntil(9 + (x - 24) / 28), axes: [{ label: 'The hour in the ticket', min: 9, max: 20, step: 1, get: () => until, set: setUntil, say: time }] });
  stage.handle({ at: () => [X(now), CLOCK], way: 'sideways', to: (x) => setNow(9 + (x - 24) / 28), axes: [{ label: 'The clock', min: 9, max: 19.5, step: 0.5, get: () => now, set: setNow, say: time }] });
  const put = (u, n) => () => { until = u; now = n; stage.update(); }, free = () => !stage.held;
  return {
    checks: { over: () => free() && until === GIVEN && now >= GIVEN, longer: () => free() && until !== GIVEN && until > now && now >= GIVEN, closed: () => free() && until === GIVEN && now >= CLOSED && now < GIVEN },
    solve: { over: put(GIVEN, 15.5), longer: put(18, 15.5), closed: put(GIVEN, 13) },
    test: { SEALS },
  };
});
