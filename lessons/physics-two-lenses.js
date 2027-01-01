// A magnifier, a microscope and a telescope: the lens at the eye is always a magnifier. The other two first make an image for it.
visual('physics-two-lenses', (stage) => {
  // Lengths in `unit`; one is `k` units of the drawing. `first` is the front lens, `thing` how far in front of it the thing is, `f` the lens at the eye,
  // `at` its place: from the thing (magnifier) or from the front lens. `aims` are heights where the three rays meet the first lens they come to.
  const KINDS = [
    { name: 'Magnifier', unit: 'mm', k: 2, start: 70, f: 50, from: 22, to: 76, at: 28, high: 16, aims: [17, 10, 3], far: 60, times: 5, turned: false },
    { name: 'Microscope', unit: 'mm', k: 1.55, start: 54, first: 20, thing: 24, f: 25, from: 124, to: 156, at: 128, high: 5, aims: [9, 0, -9], far: 46.8, times: 50, turned: true },
    { name: 'Telescope', unit: 'cm', k: 2.5, start: 46, first: 80, thing: Infinity, f: 10, from: 82, to: 106, at: 102, aims: [16, 0, -16], slope: -0.07, far: 28, times: 8, turned: true },
  ];
  let kind = 0;
  const now = () => KINDS[kind];
  /** Where the image of the front lens is, behind it (or the thing itself, for the magnifier), and where the lens at the eye has to be. */
  const middle = (k) => (!k.first ? 0 : k.thing === Infinity ? k.first : 1 / (1 / k.first - 1 / k.thing)), right = (k) => Math.round(middle(k) + k.f);
  const off = () => now().at - right(now()), sharp = () => off() === 0;

  const W = 360, H = 304, AXIS = 76, GRIP = 142, LOW = 248, R = 48;
  const svg = stage.svg(W, H, 'Lenses in a row with an eye behind them, and three rays from one point. Below, what is seen without and with them');
  const blur = svg.add('filter', { id: 'two-blur', x: '-60%', y: '-60%', width: '220%', height: '220%' }), soft = document.createElementNS('http://www.w3.org/2000/svg', 'feGaussianBlur');
  blur.append(soft);
  svg.add('line', { x1: 2, x2: W - 2, y1: AXIS, y2: AXIS, class: 'axis' });
  const rays = ['a', 'a', 'a'].map((c) => svg.add('path', { class: `${c} bold` }));
  const thing = svg.arrow('b bold'), image = svg.arrow('e bold');
  const thingName = svg.add('text', { y: AXIS + 20, class: 'b middle' }), imageName = svg.add('text', { y: AXIS - 10, class: 'e strong middle' }, 'image');
  const glass = (tall, w) => `M0 ${-tall}Q${w} 0 0 ${tall}Q${-w} 0 0 ${-tall}Z`;
  const front = svg.add('path', { d: glass(32, 15), class: 'f area bold' }), eyepiece = svg.add('path', { d: glass(42, 20), class: 'd area bold' });
  const stem = svg.add('line', { y1: AXIS + 42, y2: GRIP, class: 'd dashed' });
  const eye = svg.group();
  eye.add('path', { d: 'M-6 -15Q4 -11 9 0Q4 11 -6 15', class: 'f bold' });
  eye.add('ellipse', { cx: 3.5, cy: 0, rx: 3, ry: 6.5, style: 'fill:var(--text);stroke:none' });
  const grip = [svg.add('circle', { cy: GRIP, r: 14, class: 'd halo' }), svg.add('circle', { cy: GRIP, r: 8, class: 'd grip' })];

  // What is seen: an ant, cells of a plant, the Moon. Each is 1 unit in radius.
  const ant = (g) => {
    g.add('path', { d: 'M-.2 -.05L-.5 -.5M0 0L0 -.55M.15 0L.45 -.5M-.2 .05L-.5 .5M0 0L0 .55M.15 0L.45 .5M.55 -.1L.8 -.42M.55 .1L.8 .42', style: 'stroke:var(--text);stroke-width:.06' });
    for (const [x, rx, ry] of [[-0.55, 0.34, 0.24], [0, 0.22, 0.14], [0.48, 0.2, 0.18]]) g.add('ellipse', { cx: x, cy: 0, rx, ry, style: 'fill:var(--text);stroke:none' });
  };
  const cells = (g) => {
    for (let row = -2; row <= 2; row++) for (let c = -2; c <= 2; c++) {
      const x = c * 0.62 + (row % 2 ? 0.31 : 0), y = row * 0.46;
      g.add('rect', { x: x - 0.29, y: y - 0.21, width: 0.58, height: 0.42, rx: 0.08, class: 'd area', style: 'stroke-width:.04' });
      g.add('circle', { cx: x + 0.1, cy: y + 0.04, r: 0.07, class: 'd solid plain' });
    }
  };
  const moon = (g) => {
    g.add('path', { d: 'M0 -.9A.9 .9 0 0 1 0 .9Q-.5 0 0 -.9Z', class: 'b solid plain' });
    for (const [x, y, r] of [[0.3, -0.5, 0.14], [0.45, 0.05, 0.1], [0.12, 0.3, 0.17], [0.05, -0.15, 0.08]]) g.add('circle', { cx: x, cy: y, r, style: 'fill:var(--card);fill-opacity:.45;stroke:none' });
  };
  const discs = [88, 262].map((x, i) => {
    const id = `two-disc${i}`, clip = svg.add('clipPath', { id });
    clip.append(svg.add('circle', { cx: x, cy: LOW, r: R }));
    svg.add('circle', { cx: x, cy: LOW, r: R + 2, class: i ? 'd bold' : 'f', style: 'fill:var(--tile)' });
    const g = svg.group({ 'clip-path': `url(#${id})` }).group(i ? { filter: 'url(#two-blur)' } : {});
    return [ant, cells, moon].map((make, k) => {
      const large = [42, 62, 42][k], own = KINDS[k], p = g.group({ transform: `translate(${x} ${LOW}) scale(${i ? large : large / own.times})${i && own.turned ? ' rotate(180)' : ''}` });
      make(p);
      return p;
    });
  });
  svg.add('text', { x: 88, y: LOW - R - 10, class: 'middle' }, 'with the eye alone');
  svg.add('text', { x: 262, y: LOW - R - 10, class: 'd middle' }, 'through the glass');

  function draw() {
    const k = now(), x = k.start + k.at * k.k, x1 = k.start, f = k.f * k.k, seen = x + k.far, y = (v) => AXIS - v;
    rays.forEach((ray, i) => {
      const aim = k.aims[i];
      let d, slope, h;
      if (!k.first) [d, slope, h] = [`M${x1} ${y(k.high)}`, (aim - k.high) / (x - x1), aim];
      else {
        const into = k.slope ?? (aim - k.high) / (k.thing * k.k);
        slope = into - aim / (k.first * k.k);
        h = aim + slope * (x - x1);
        d = k.slope === undefined ? `M${x1 - k.thing * k.k} ${y(k.high)}L${x1} ${y(aim)}` : `M0 ${y(aim - into * x1)}L${x1} ${y(aim)}`;
      }
      const out = slope - h / f;
      svg.set(ray, { d: `${d}L${x} ${y(h)}L${seen} ${y(h + out * (seen - x))}` });
    });
    const own = k.thing === Infinity ? null : x1 - (k.first ? k.thing * k.k : 0);
    thing.show(own !== null);
    if (own !== null) thing.to(own, AXIS, own, y(k.high), 6);
    svg.show(thingName, own !== null);
    svg.set(thingName, { x: Math.max(own ?? 0, 17) }, kind ? 'cells' : 'ant');
    const xm = x1 + middle(k) * k.k, hm = k.first ? (k.slope === undefined ? -k.high * middle(k) / k.thing : k.slope * k.first * k.k) : 0;
    image.show(!!k.first);
    svg.show(imageName, !!k.first);
    if (k.first) image.to(xm, AXIS, xm, y(hm), 8);
    svg.set(imageName, { x: xm - 12 });
    svg.show(front, !!k.first);
    svg.set(front, { transform: `translate(${x1} ${AXIS})` });
    svg.set(eyepiece, { transform: `translate(${round(x)} ${AXIS})` });
    svg.set(eye.root, { transform: `translate(${round(seen - 1)} ${AXIS}) scale(-1 1)` });
    svg.set(stem, { x1: x, x2: x });
    for (const g of grip) svg.set(g, { cx: x });
    for (const d of discs) d.forEach((p, i) => svg.show(p, i === kind));
    soft.setAttribute('stdDeviation', round(Math.min(Math.abs(off()) / k.f * 14, 10), 2));
  }
  stage.drawn(draw);
  stage.numbers(() => `[d:Lens at the eye] ${now().at} ${now().unit} from the ${now().first ? 'front lens' : 'ant'} | ${sharp() ? `Sharp, ${now().times} times as large` : 'Blurred'}`);
  const put = (v) => { const k = now(); k.at = Math.round(limit(v, k.from, k.to)); };
  stage.handle({
    at: () => [now().start + now().at * now().k, GRIP], way: 'sideways', to: (x) => put((x - now().start) / now().k),
    axes: [{ label: 'The lens at the eye', min: 0, max: 54, step: 1, get: () => now().at - now().from, set: (v) => put(now().from + v), say: () => `${now().at} ${now().unit}` }],
  });
  stage.choice({ label: 'Which one', options: KINDS.map((k) => k.name), get: () => kind, set: (i) => { kind = i; } });
  const done = (i) => () => !stage.held && kind === i && sharp(), solve = (i) => () => { kind = i; put(right(KINDS[i])); stage.update(); };
  return { checks: { one: done(0), small: done(1), far: done(2) }, solve: { one: solve(0), small: solve(1), far: solve(2) } };
});
