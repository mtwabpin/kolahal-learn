// Each throw moves it: 11 kinds of caps, and a bar for how believable each is. In a bar the lower part is how often this cap would land open, the upper one
// how often closed. What happens keeps one color and throws the other away, and the rest is stretched until it is 100% again. That is Bayes' theorem.
visual('statistics-evidence-keep', (stage) => {
  const KINDS = 11, FLOOR = 262, ROOM = 218, SCALE = 900, MOST = 12, X = (i) => 20 + i * 32, WIDE = 24, LAST = 1;
  const share = (i) => i / (KINDS - 1);
  let throws = [], moving = null; // moving: { from, open, t } while what doesn't fit falls away and the rest is stretched
  /** How believable each kind is after the throws, all together 1. */
  function belief(list) {
    const w = Array.from({ length: KINDS }, (_, i) => list.reduce((p, open) => p * (open ? share(i) : 1 - share(i)), 1)), sum = w.reduce((s, v) => s + v, 0);
    return w.map((v) => v / sum);
  }
  const tall = (list) => Math.min(SCALE, ROOM / Math.max(...list));
  const open = () => throws.filter(Boolean).length, closed = () => throws.length - open();
  const next = () => belief(throws).reduce((s, v, i) => s + v * share(i), 0);

  const svg = stage.svg(360, 306, 'Eleven bars, one for each share from 0% to 100%, each with a part for open and a part for closed');
  const row = svg.group(), rest = svg.add('text', { x: 8, y: 20 }, 'No throws so far: all are equally believable');
  const shut = belief([]).map((_, i) => svg.add('rect', { x: X(i) - WIDE / 2, width: WIDE, class: 'b area plain', style: 'fill-opacity:.5' }));
  const bars = shut.map((_, i) => svg.add('rect', { x: X(i) - WIDE / 2, width: WIDE, class: 'a solid plain' }));
  svg.add('line', { x1: 4, x2: 356, y1: FLOOR, y2: FLOOR, class: 'axis' });
  bars.forEach((_, i) => svg.add('text', { x: X(i), y: FLOOR + 18, class: 'middle' }, i * 10));
  svg.add('text', { x: 180, y: 302, class: 'middle' }, 'kind of cap: lands open in … % of throws');
  /** A cap seen from the side: open like a bowl, or closed like a roof. */
  const cap = (x, up) => (up ? `M${x - 8} 9l2 13h12l2 -13` : `M${x - 8} 22l2 -13h12l2 13`);

  function draw() {
    row.clear();
    throws.forEach((up, i) => row.add('path', { d: cap(20 + i * 28, up), class: `${up ? 'a' : 'b'} bold` }));
    svg.show(rest, !throws.length);
    const put = (e, y, h) => { svg.show(e, h > 0.05); svg.set(e, { y, height: Math.max(h, 0) }); };
    if (moving) {
      // First half: the color that didn't happen sinks away. Second half: what is left grows, and then it is split anew.
      const { from, up, t } = moving, k0 = tall(from), to = belief(throws), k1 = tall(to), a = limit(t / 0.45, 0, 1), b = limit((t - 0.5) / 0.5, 0, 1), soft = b * b * (3 - 2 * b);
      from.forEach((v, i) => {
        const kept = v * k0 * (up ? share(i) : 1 - share(i)), lost = v * k0 - kept, h = kept + (to[i] * k1 - kept) * soft;
        if (up) { put(bars[i], FLOOR - h, h); put(shut[i], FLOOR - h - lost * (1 - a), lost * (1 - a)); } else { put(bars[i], FLOOR - lost * (1 - a), lost * (1 - a)); put(shut[i], FLOOR - lost * (1 - a) - h, h); }
      });
      return;
    }
    const now = belief(throws), k = tall(now);
    now.forEach((v, i) => { const h = v * k, low = h * share(i); put(bars[i], FLOOR - low, low); put(shut[i], FLOOR - h, h - low); });
  }
  stage.drawn(draw);
  const motion = stage.motion((s) => { if (!moving) return; moving.t += s / LAST; if (moving.t >= 1) { moving = null; motion.rest(); } stage.update(); }, { go: false });
  stage.numbers(() => `[a:${open()} open], [b:${closed()} closed] | chance that the next one lands open: [a:${say(next() * 100, 0)}%]`);
  function happen(up) {
    if (throws.length >= MOST) return;
    const from = belief(throws);
    throws = [...throws, up];
    moving = stage.calm ? null : { from, up, t: 0 };
    if (moving) motion.go();
  }
  // A tap on a color says the same as its button.
  stage.tap((x, y) => {
    const i = Math.round((x - 20) / 32), now = belief(throws), k = tall(now), h = FLOOR - y;
    if (moving || i < 0 || i >= KINDS || h < 0 || h > now[i] * k + 6) return;
    happen(h < now[i] * k * share(i));
    stage.update();
  });
  stage.buttons([['It lands open', () => happen(true)], ['It lands closed', () => happen(false)]]);
  stage.buttons([['Take one back', () => { throws = throws.slice(0, -1); moving = null; }], ['Start again', () => { throws = []; moving = null; }]]);
  const all = (list) => () => { throws = list; moving = null; stage.update(); };
  return {
    checks: { first: () => open() === 1 && !closed(), second: () => open() === 1 && closed() === 1, five: () => open() === 4 && closed() === 1 },
    solve: { first: all([true]), second: all([true, false]), five: all([true, false, true, true, true]) },
    film: {
      first: async (film) => { await film.press('It lands open', 1.2); },
      second: async (film) => { await film.press('It lands closed', 1.2); },
      // The film may have left out the second task.
      five: async (film) => { if (!closed()) await film.press('It lands closed', 1); while (open() < 4) await film.press('It lands open', 0.8); },
    },
  };
});
