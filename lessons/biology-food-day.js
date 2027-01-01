// What a day takes: the hours side by side, each as tall as the body's power in it, so an area is an energy. A finger pulls the borders
// between lying, sitting, walking and running. The band at the foot, for staying alive, is there in every hour.
visual('biology-food-day', (stage) => {
  const W = 360, H = 296, LEFT = 12, RIGHT = 348, FLOOR = 262, TALL = 30;
  const WATTS = 65, KINDS = [['lying', 1], ['sitting', 1.5], ['walking', 3], ['running', 7]], LANE = [184, 122, 60];
  let ends = [10, 22.5, 24]; // the hour at which lying, sitting and walking end

  // ---- The sums ----

  const borders = () => [0, ...ends, 24], hours = (i) => borders()[i + 1] - borders()[i];
  const MJ = (times) => times * WATTS * 3600 / 1e6;
  const whole = () => MJ(KINDS.reduce((sum, [, times], i) => sum + times * hours(i), 0)), rest = MJ(24);
  /** Moves one border, and takes the others along where it meets them. */
  function set(i, v) {
    v = limit(snap(v, 0.5), 0, 24);
    ends = ends.map((e, k) => (k < i ? Math.min(e, v) : k > i ? Math.max(e, v) : v));
  }

  // ---- The picture ----

  const svg = stage.svg(W, H, 'The 24 hours of a day side by side, each as tall as the power that the body needs in it');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  const X = (h) => LEFT + h / 24 * (RIGHT - LEFT), Y = (times) => FLOOR - times * TALL;
  const more = KINDS.map(() => svg.add('rect', { class: 'b', style: `${mix(45)};stroke-width:1.5` }));
  svg.add('rect', { x: LEFT, y: Y(1), width: RIGHT - LEFT, height: TALL, class: 'a', style: `${mix(40)};stroke-width:1.5` });
  svg.add('text', { x: X(12), y: Y(0.5) + 5, class: 'middle', style: 'stroke:none;fill:var(--text);font-weight:600' }, 'to stay alive');
  for (let h = 0; h <= 24; h += 6) svg.add('text', { x: X(h), y: FLOOR + 18, class: h === 0 ? '' : h === 24 ? 'end' : 'middle' }, h === 24 ? '24 h' : h);
  const names = KINDS.map(([name]) => svg.add('text', { class: 'b', style: 'fill:var(--text)' }, name));
  const lines = LANE.map(() => svg.add('path', { class: 'e dashed' }));
  const grips = LANE.map((y) => [svg.add('circle', { cy: y, r: 14, class: 'e halo' }), svg.add('circle', { cy: y, r: 8, class: 'e grip' })]);
  stage.drawn(() => {
    KINDS.forEach(([, times], i) => {
      const [from, to] = [borders()[i], borders()[i + 1]];
      svg.show(more[i], i > 0 && to > from);
      svg.set(more[i], { x: X(from), width: X(to) - X(from), y: Y(times), height: Y(1) - Y(times) });
      // A name goes over its block. That of a narrow one goes beside it, or ends where the block does.
      const narrow = i > 1 && X(to) - X(from) < 60;
      svg.show(names[i], to > from && (i > 1 || X(to) - X(from) > 50));
      const beside = narrow && i === 2, room = X(from) > 66;
      svg.set(names[i], beside ? { x: room ? X(from) - 5 : X(to) + 5, y: Y(times) + 13, class: room ? 'end' : '' } : { x: narrow ? X(to) : (X(from) + X(to)) / 2, y: Y(times) - 7, class: narrow ? 'end' : 'middle' });
    });
    ends.forEach((h, i) => { svg.set(lines[i], { d: `M${X(h)} ${LANE[i] + 8}V${Y(1)}` }); for (const e of grips[i]) svg.set(e, { cx: X(h) }); });
  });
  stage.numbers(() => `the whole day ${is(whole(), 1).replace('= ', '')} MJ | [a:to stay alive] ≈ ${say(rest, 1)} MJ | ${KINDS.map(([name], i) => `${name} ${say(hours(i), 1)} h`).filter((_, i) => hours(i)).join(', ')}`);
  ['lying', 'sitting', 'walking'].forEach((name, i) => stage.handle({
    at: () => [X(ends[i]), LANE[i]], way: 'sideways', to: (x) => set(i, (x - LEFT) / (RIGHT - LEFT) * 24),
    axes: [{ label: `The hour at which ${name} ends`, min: 0, max: 24, step: 0.5, get: () => ends[i], set: (v) => set(i, v), say: (v) => `${say(v, 1)} h` }],
  }));
  const go = (...to) => () => { ends = to; stage.update(); };
  const pull = (film, i, to) => film.move([X(ends[i]), LANE[i]], [X(to), LANE[i]], 0.8);
  return {
    checks: { lying: () => hours(0) === 24, run: () => hours(3) === 2, nine: () => hours(0) >= 9 && hours(0) <= 11 && Math.abs(whole() - 9) <= 0.25 },
    solve: { lying: go(24, 24, 24), run: go(22, 22, 22), nine: go(10, 22, 23) },
    film: {
      lying: (film) => pull(film, 0, 24), run: (film) => pull(film, 2, 22),
      nine: async (film) => { await pull(film, 2, 23); await pull(film, 0, 10); },
    },
  };
});
