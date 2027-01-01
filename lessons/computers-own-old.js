// How long a device gets updates: a strip of years from the day the model came out. A finger pulls the day it is bought and the day it is given up. Holes are
// found all the time, four a year here (chosen): until the last update they are closed, after that they stay open.
visual('computers-own-old', (stage) => {
  const YEARS = 10, LONG = [3, 5, 7], HOLES = Array.from({ length: YEARS * 4 }, (_, i) => i / 4 + 0.125);
  let buy = 2, end = 6, pick = 1;
  const last = () => LONG[pick], open = () => HOLES.filter((h) => h > last() && h < end), safe = () => Math.max(0, Math.min(end, last()) - buy), bare = () => end - Math.max(buy, last());

  const svg = stage.svg(360, 300, 'A strip of ten years from the day a model came out: how long it gets updates, when it is bought and given up, and the holes that are found meanwhile');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const X = (y) => 22 + y * 31.6, at = (x) => (x - 22) / 31.6, AXIS = 262, UP = 44, WALL = 112, MINE = 196;
  svg.add('text', { x: X(0) - 14, y: 20, class: 'strong' }, 'Updates for this model');
  const upd = svg.add('rect', { x: X(0), y: UP - 12, height: 24, rx: 6, class: 'd', style: `${mix(40)}` }), updText = svg.add('text', { y: UP + 4.5, class: 'middle', style: 'fill:var(--text);stroke:none;font-weight:600' });
  const edge = svg.add('path', { class: 'd bold dashed' }), none = svg.add('text', { y: UP + 4.5 });
  svg.add('text', { x: X(0) - 14, y: WALL - 22, class: 'strong' }, 'Holes that are found');
  const holes = svg.group();
  svg.add('text', { x: X(0) - 14, y: MINE - 30, class: 'strong' }, 'You use it');
  const good = svg.add('rect', { y: MINE - 15, height: 30, class: 'a', style: `${mix(40)};stroke:none` }), bad = svg.add('rect', { y: MINE - 15, height: 30, class: 'c', style: `${mix(50)};stroke:none` });
  const ends = ['bought', 'given up'].map((w) => { const g = svg.group(); g.add('path', { d: 'M0 -20V20', class: 'e bold' }); g.add('circle', { r: 14, class: 'e halo' }); g.add('circle', { r: 8, class: 'e grip' }); return { g, t: svg.add('text', { y: MINE + 36, class: 'middle', style: 'fill:var(--text)' }, w) }; });
  svg.add('path', { d: `M${X(0)} ${AXIS - 10}H${X(YEARS)}`, class: 'axis' });
  for (let y = 0; y <= YEARS; y++) { svg.add('path', { d: `M${X(y)} ${AXIS - 14}v8`, class: 'axis' }); svg.add('text', { x: X(y), y: AXIS + 10, class: 'middle' }, y); }
  svg.add('text', { x: X(YEARS / 2), y: AXIS + 30, class: 'middle' }, 'years since the model came out');
  const years = (n) => `${say(n, 1)} ${n === 1 ? 'year' : 'years'}`;
  function draw() {
    const l = last();
    svg.set(upd, { width: X(l) - X(0) });
    svg.set(updText, { x: (X(0) + X(l)) / 2 }, l > 3 ? `for ${l} years` : '3 years');
    svg.set(none, { x: X(l) + 9 }, 'no more');
    svg.set(edge, { d: `M${X(l)} ${UP - 16}V${MINE + 20}` });
    holes.clear();
    for (const h of HOLES) {
      const shut = h < l, mine = h < end, x = X(h);
      if (shut) { holes.add('circle', { cx: x, cy: WALL, r: 3, class: 'd solid', style: 'stroke:none' }); continue; }
      // From here on they stay, for as long as the device is used.
      holes.add('circle', { cx: x, cy: WALL, r: 3.6, class: mine ? 'c bold' : 'f', style: mine ? '' : 'stroke-opacity:.45' });
      if (mine && X(end) - x > 4) holes.add('path', { d: `M${x} ${WALL + 5}v${6 + (HOLES.indexOf(h) % 4) * 5}H${X(end)}`, class: 'c', style: 'stroke-width:1.2;stroke-opacity:.75' });
    }
    const mid = limit(l, buy, end);
    svg.set(good, { x: X(buy), width: X(mid) - X(buy) });
    svg.set(bad, { x: X(mid), width: X(end) - X(mid) });
    svg.set(ends[0].g.root, { transform: `translate(${X(buy)} ${MINE})` });
    svg.set(ends[1].g.root, { transform: `translate(${X(end)} ${MINE})` });
    svg.set(ends[0].t, { x: Math.max(X(buy), 26) });
    svg.set(ends[1].t, { x: Math.min(X(end), 332) });
  }
  stage.drawn(draw);
  stage.numbers(() => `With updates **${years(safe())}** | without [c:${years(Math.max(0, bare()))}] | [c:${open().length} holes stay open]`);
  const axis = (label, get, set) => [{ label, min: 0, max: YEARS, step: 0.5, get, set: (v) => set(v), say: (v) => `year ${say(v, 1)}` }], GAP = 2;
  const setBuy = (v) => { buy = limit(snap(v, 0.5), 0, end - GAP); }, setEnd = (v) => { end = limit(snap(v, 0.5), buy + GAP, YEARS); };
  stage.handle({ at: () => [X(buy), MINE], way: 'sideways', to: (x) => setBuy(at(x)), axes: axis('Bought in year', () => buy, setBuy) });
  stage.handle({ at: () => [X(end), MINE], way: 'sideways', to: (x) => setEnd(at(x)), axes: axis('Given up in year', () => end, setEnd) });
  stage.choice({ label: 'How long the maker gives updates', options: LONG.map((l) => `${l} years`), get: () => pick, set: (i) => { pick = i; } });
  const put = (b, e, p) => () => { [buy, end, pick] = [b, e, p]; stage.update(); };
  return {
    checks: { new: () => !stage.held && pick === 1 && buy === 0 && end === 5, late: () => !stage.held && pick === 1 && buy === 3 && end === 8, longer: () => !stage.held && buy === 3 && end - buy >= 4 && bare() <= 0 },
    solve: { new: put(0, 5, 1), late: put(3, 8, 1), longer: put(3, 7, 2) },
  };
});
