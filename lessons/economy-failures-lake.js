// The tragedy of the commons: a lake with fish that grow back, and boats that come as long as one more of them pays. The finger pulls the year along the
// time line, and the lake above shows it. With a limit on the boats the whole story is calculated again.
visual('economy-failures-lake', (stage) => {
  const YEARS = 40, FULL = 100, GROWTH = 0.5, SHARE = 0.05, COST = 1; // the lake holds 100 t; a boat catches a twentieth of the fish in a year and costs 1 t
  let year = 4, limited = 0, most = 7;
  /** Year by year: { fish, boats, caught } with at most [cap] boats. Every second year one more comes while it pays; one goes when it doesn't pay for its fuel. */
  const story = (cap) => {
    const out = [];
    let fish = FULL, boats = 1;
    for (let y = 0; y <= YEARS; y++) {
      const each = SHARE * fish, caught = boats * each;
      out.push({ fish, boats, caught, each });
      fish += GROWTH * fish * (1 - fish / FULL) - caught;
      if (y % 2) { if (SHARE * fish > COST * 1.05 && boats < cap) boats++; else if (SHARE * fish < COST * 0.75 && boats > 1) boats--; }
    }
    return out;
  };
  const stories = new Map(), told = (cap = limited ? most : 99) => { if (!stories.has(cap)) stories.set(cap, story(cap)); return stories.get(cap); };
  const left = (cap) => { const y = told(cap)[YEARS]; return y.caught - y.boats * COST; };

  const svg = stage.svg(360, 318, 'A lake with boats and fish, and under it how many fish there are in each of 40 years');
  const lake = svg.group(), TOP = 52, FLOOR = 158, GRIP = 186; // the grip is over the plot, so that no number lies under it
  const plot = stage.plot({ svg, x: [0, YEARS], y: [0, 110], box: [26, 198, 306, 294], xStep: 10, yStep: 200, grid: false });
  svg.add('text', { x: 330, y: 311 }, 'years');
  const areaNow = plot.area(() => 0, 0, 0, 'a area plain'), fishAll = plot.points([[0, 0]], 'a dashed'), fishNow = plot.points([[0, 0]], 'a bold');
  const caughtAll = plot.points([[0, 0]], 'b dashed'), caughtNow = plot.points([[0, 0]], 'b bold');
  const words = svg.group(), grip = svg.group();
  // Places for the fish, spread evenly; one stands for 4 t.
  const places = Array.from({ length: 25 }, (_, i) => ({ x: 22 + ((i * 0.618034) % 1) * 300, y: TOP + 22 + ((i * 0.381966 * 1.7) % 1) * 72, way: i % 3 ? 1 : -1 }));

  function draw() {
    const list = told(), now = list[year], count = Math.max(now.fish > 1 ? 1 : 0, Math.round(now.fish / 4));
    lake.clear();
    lake.add('path', { d: `M6 ${TOP}H354L330 ${FLOOR}Q180 ${FLOOR + 12} 30 ${FLOOR}Z`, class: 'a area plain', style: 'fill-opacity:.22' });
    lake.add('line', { x1: 6, x2: 354, y1: TOP, y2: TOP, class: 'a' });
    places.slice(0, count).forEach(({ x, y, way }) => {
      lake.add('path', { d: `M${x} ${y}q${9 * way} -8 ${18 * way} 0q${-9 * way} 8 ${-18 * way} 0l${-7 * way} -5v10Z`, class: 'a solid plain', style: 'fill-opacity:.85' });
    });
    for (let i = 0; i < now.boats; i++) {
      const x = 18 + i * 29;
      lake.add('path', { d: `M${x} ${TOP - 5}h24l-5 10h-14Z`, class: 'b area', style: 'fill-opacity:.9' });
      lake.add('path', { d: `M${x + 11} ${TOP - 6}v-22l11 17h-11`, class: 'b' });
    }
    const line = (key, by = 1, to = YEARS) => list.slice(0, to + 1).map((v, y) => [y, v[key] * by]);
    fishAll.redo(line('fish'));
    fishNow.redo(line('fish', 1, year));
    caughtAll.redo(line('caught', 5));
    caughtNow.redo(line('caught', 5, year));
    areaNow.redo((y) => { const i = Math.min(YEARS - 1, Math.floor(y)); return list[i].fish + (y - i) * (list[i + 1].fish - list[i].fish); }, 0, year);
    words.clear();
    // The catch is drawn five times as tall as on the fish's scale, so that it can be read. The names stand at the ends of the lines, one over the other.
    const ends = [['fish', 'a', list[YEARS].fish], ['catch', 'b', list[YEARS].caught * 5]].sort((p, q) => q[2] - p[2]).map(([w, c, v]) => [w, c, plot.Y(v) + 5]);
    const low = Math.min(ends[1][2], 276), high = Math.min(ends[0][2], low - 16);
    ends.forEach(([w, c], i) => words.add('text', { x: 313, y: i ? Math.max(low, high + 16) : high, class: `${c} strong` }, w));
    grip.clear();
    const x = plot.X(year);
    grip.add('line', { x1: x, x2: x, y1: GRIP, y2: plot.bottom, class: 'e bold' });
    grip.add('circle', { cx: x, cy: GRIP, r: 14, class: 'e halo' });
    grip.add('circle', { cx: x, cy: GRIP, r: 8, class: 'e grip' });
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const now = told()[year];
    return `Year ${year} | [b:${now.boats} boat${now.boats > 1 ? 's' : ''}] catch ${is(now.caught, 1)} t, cost = ${now.boats} t | left over ${is(now.caught - now.boats, 1)} t`;
  });
  const set = (v) => { year = limit(Math.round(v), 0, YEARS); };
  stage.handle({
    at: () => [plot.X(year), GRIP], way: 'sideways', to: (x) => set(plot.xAt(x)),
    axes: [{ label: 'Year', min: 0, max: YEARS, step: 1, get: () => year, set }],
  });
  stage.choice({ label: 'Who may fish', options: ['Anyone may come', 'A limit'], get: () => limited, set: (i) => { limited = i; } });
  const cap = stage.stepper({ label: 'Boats at most', color: 'b', min: 1, max: 9, get: () => most, set: (v) => { most = v; } });
  const again = () => cap.show(!!limited);
  stage.again.push(again);
  again();
  const caps = [1, 2, 3, 4, 5, 6, 7, 8, 9], best = (f) => caps.reduce((a, b) => (f(b) > f(a) ? b : a));
  const mostCaught = best((c) => told(c)[YEARS].caught), mostLeft = best(left);
  return {
    checks: { end: () => !limited && year === YEARS, catch: () => limited === 1 && year >= YEARS - 2 && most === mostCaught, left: () => limited === 1 && year >= YEARS - 2 && most === mostLeft },
    solve: {
      end: () => { limited = 0; year = YEARS; stage.update(); },
      catch: () => { limited = 1; year = YEARS; most = mostCaught; stage.update(); },
      left: () => { limited = 1; year = YEARS; most = mostLeft; stage.update(); },
    },
  };
});
