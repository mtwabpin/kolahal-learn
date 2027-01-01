// The night sky, by eye: five drawings with the same stars. They are real ones, by right ascension (hours), declination (degrees) and magnitude,
// so what is drawn is where they stand. options.show says which drawing it is.
visual('earth-night-sky', (stage, options) => {
  const RAD = TAU / 360;
  // The sky is dark in every theme, so what is drawn on it has the colors of a dark theme.
  const NIGHT = '--info:#9ccfd8;--warn:#f6c177;--bad:#f08aa8;--good:#9ccfa0;--accent:#ebbcba;--muted:#a9a6c6;--card:#131830;--text:#e8ecff;--line:#3a4268';
  const PALE = 'fill:#e8ecff;stroke:none', LAND = 'fill:#05070f;stroke:none';
  const STARS = {
    dubhe: [11.062, 61.75, 1.8], merak: [11.031, 56.38, 2.4], phecda: [11.897, 53.69, 2.4], megrez: [12.257, 57.03, 3.3], alioth: [12.9, 55.96, 1.8], mizar: [13.399, 54.93, 2], alkaid: [13.792, 49.31, 1.9],
    polaris: [2.53, 89.26, 2], kochab: [14.845, 74.16, 2.1], pherkad: [15.345, 71.83, 3], yildun: [17.537, 86.59, 4.4], umi1: [16.766, 82.04, 4.2], umi2: [15.734, 77.79, 4.3],
    caph: [0.153, 59.15, 2.3], schedar: [0.675, 56.54, 2.2], navi: [0.945, 60.72, 2.5], ruchbah: [1.43, 60.24, 2.7], segin: [1.907, 63.67, 3.4],
    capella: [5.278, 46, 0.1], menkalinan: [5.992, 44.95, 1.9], vega: [18.616, 38.78, 0], deneb: [20.69, 45.28, 1.3], sadr: [20.37, 40.26, 2.2], deltaCyg: [19.75, 45.13, 2.9], gienah: [20.77, 33.97, 2.5], albireo: [19.512, 27.96, 3.1],
    arcturus: [14.261, 19.18, 0], alphecca: [15.578, 26.71, 2.2], mirfak: [3.405, 49.86, 1.8], algol: [3.136, 40.96, 2.1], alderamin: [21.31, 62.59, 2.5], errai: [23.656, 77.63, 3.2], eltanin: [17.943, 51.49, 2.2], rastaban: [17.507, 52.3, 2.8], thuban: [14.073, 64.38, 3.7],
    mirach: [1.162, 35.62, 2.1], almach: [2.065, 42.33, 2.3], castor: [7.577, 31.89, 1.6], pollux: [7.755, 28.03, 1.1], altair: [19.846, 8.87, 0.8], procyon: [7.655, 5.22, 0.3], sirius: [6.752, -16.72, -1.5], aldebaran: [4.599, 16.51, 0.9], elnath: [5.438, 28.61, 1.7], spica: [13.42, -11.16, 1], hamal: [2.12, 23.46, 2],
    acrux: [12.443, -63.1, 0.8], mimosa: [12.795, -59.69, 1.3], gacrux: [12.519, -57.11, 1.6], imai: [12.252, -58.75, 2.8], hadar: [14.064, -60.37, 0.6], rigil: [14.66, -60.83, -0.3], canopus: [6.399, -52.7, -0.7], achernar: [1.629, -57.24, 0.5], fomalhaut: [22.961, -29.62, 1.2], peacock: [20.427, -56.74, 1.9], alnair: [22.137, -46.96, 1.7],
    miaplacidus: [9.22, -69.72, 1.7], avior: [8.375, -59.51, 1.9], aspidiske: [9.285, -59.28, 2.3], atria: [16.811, -69.03, 1.9], hyi1: [0.429, -77.25, 2.8], hyi2: [1.98, -61.57, 2.9], hyi3: [3.787, -74.24, 3.2], tra1: [15.919, -63.43, 2.9], tra2: [15.315, -68.68, 2.9], tuc: [22.308, -60.26, 2.9], mus1: [12.62, -69.14, 2.7], mus2: [12.771, -68.11, 3.1], regor: [8.159, -47.34, 1.8], deltaVel: [8.745, -54.71, 2], suhail: [9.133, -43.43, 2.2], kappaVel: [9.369, -55.01, 2.5],
    betelgeuse: [5.919, 7.41, 0.5], rigel: [5.242, -8.2, 0.1], bellatrix: [5.419, 6.35, 1.6], mintaka: [5.533, -0.3, 2.2], alnilam: [5.604, -1.2, 1.7], alnitak: [5.679, -1.94, 1.8], saiph: [5.796, -9.67, 2.1], meissa: [5.586, 9.93, 3.3], hatysa: [5.591, -5.91, 2.8],
    antares: [16.49, -26.43, 1], shaula: [17.56, -37.1, 1.6], lesath: [17.513, -37.3, 2.7], sargas: [17.622, -43, 1.9], dschubba: [16.006, -22.62, 2.3], acrab: [16.091, -19.81, 2.6], fang: [15.981, -26.11, 2.9], alniyat: [16.353, -25.59, 2.9], tauSco: [16.598, -28.22, 2.8], larawag: [16.836, -34.29, 2.3], xamidimura: [16.864, -38.05, 3], zetaSco: [16.91, -42.36, 3.6], etaSco: [17.203, -43.24, 3.3], iotaSco: [17.793, -40.13, 3], kappaSco: [17.708, -39.03, 2.4],
    regulus: [10.14, 11.97, 1.4], etaLeo: [10.122, 16.76, 3.5], algieba: [10.333, 19.84, 2], adhafera: [10.278, 23.42, 3.4], rasalas: [9.879, 26.01, 3.9], epsLeo: [9.764, 23.77, 3], denebola: [11.818, 14.57, 2.1], zosma: [11.235, 20.52, 2.6], chertan: [11.237, 15.43, 3.3],
    markab: [23.079, 15.21, 2.5], scheat: [23.063, 28.08, 2.4], algenib: [0.22, 15.18, 2.8], alpheratz: [0.14, 29.09, 2.1], enif: [21.736, 9.88, 2.4],
  };
  const DIPPER = [['alkaid', 'mizar', 'alioth', 'megrez', 'dubhe', 'merak', 'phecda', 'megrez']], LITTLE = [['polaris', 'yildun', 'umi1', 'umi2', 'kochab', 'pherkad']], W_SHAPE = [['caph', 'schedar', 'navi', 'ruchbah', 'segin']];
  const CROSS = [['gacrux', 'acrux'], ['mimosa', 'imai']];
  const ORION = [['betelgeuse', 'bellatrix', 'mintaka', 'rigel', 'saiph', 'alnitak', 'betelgeuse', 'meissa', 'bellatrix'], ['mintaka', 'alnilam', 'alnitak']];
  const LION = [['regulus', 'etaLeo', 'algieba', 'adhafera', 'rasalas', 'epsLeo'], ['algieba', 'zosma', 'denebola', 'chertan', 'regulus'], ['zosma', 'chertan']];
  const SCORPION = [['acrab', 'dschubba', 'fang'], ['dschubba', 'alniyat', 'antares', 'tauSco', 'larawag', 'xamidimura', 'zetaSco', 'etaSco', 'sargas', 'iotaSco', 'kappaSco', 'shaula', 'lesath']];
  const SQUARE = [['markab', 'scheat', 'alpheratz', 'algenib', 'markab', 'enif']];
  /** How large a star is drawn: a bright one larger, as on every star map. */
  const size = (m) => limit(3.9 - 0.72 * m, 0.55, 5);
  const wrap = (v, turn) => ((v + turn / 2) % turn + turn) % turn - turn / 2;

  // ---- The sky over a place ----
  /** How high, and in which direction (0 is north, 90 east), something stands at the latitude [lat] when the sidereal time is [time] hours. */
  function above([ra, dec], lat, time) {
    const h = (time - ra) * 15 * RAD, d = dec * RAD, p = lat * RAD;
    const up = Math.asin(limit(Math.sin(p) * Math.sin(d) + Math.cos(p) * Math.cos(d) * Math.cos(h), -1, 1));
    return [up / RAD, Math.atan2(-Math.cos(d) * Math.sin(h), Math.sin(d) * Math.cos(p) - Math.cos(d) * Math.cos(h) * Math.sin(p)) / RAD];
  }
  /** A view toward [face] on the horizon, where a circle in the sky stays a circle (stereographic): at(up, az), and from(x, y) the way back. Nothing for what is behind. */
  function view(x0, y0, scale, face) {
    return {
      at(up, az) {
        const a = (az - face) * RAD, c = Math.cos(up * RAD), z = c * Math.cos(a);
        return z < -0.5 ? null : [x0 + scale * 2 * c * Math.sin(a) / (1 + z), y0 - scale * 2 * Math.sin(up * RAD) / (1 + z)];
      },
      from(x, y) {
        const u = (x - x0) / scale, v = (y0 - y) / scale, k = 4 / (4 + u * u + v * v);
        return [Math.asin(limit(v * k, -1, 1)) / RAD, face + Math.atan2(u * k, 2 * k - 1) / RAD];
      },
    };
  }
  const path = (list) => list.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
  /** A rectangle of night in the drawing, and a group for what is in it, cut off at its edges. */
  function panel(svg, x, y, width, height) {
    const all = svg.group({ style: NIGHT }), id = `night${panel.count = (panel.count ?? 0) + 1}${options.show}`, cut = all.add('clipPath', { id });
    cut.append(all.add('rect', { x, y, width, height, rx: 14 }));
    all.add('rect', { x, y, width, height, rx: 14, style: 'fill:#131830;stroke:none' });
    return { all, inside: all.group({ 'clip-path': `url(#${id})` }) };
  }
  /** Trees and hills along a horizon at [y], down to [bottom]. */
  function land(g, y, bottom) {
    let d = `M0 ${y}`;
    for (let x = 0; x <= 360; x += 12) d += `L${x} ${(y - 2 - 2 * Math.sin(x / 31) - 1.5 * Math.sin(x / 13)).toFixed(1)}`;
    g.add('path', { d: `${d}L360 ${y}V${bottom}H0Z`, style: LAND });
    for (const [x, h] of [[18, 15], [31, 20], [44, 13], [318, 17], [334, 22], [348, 14]]) g.add('path', { d: `M${x - 6} ${y}L${x} ${y - h}L${x + 6} ${y}Z`, style: LAND });
  }

  return { turn, find, year, sheets, city }[options.show]();

  // ==== 1. Why the stars turn around one point ====
  function turn() {
    const HOR = 244, SCALE = 146, HOUR = 15;
    const PLACES = [{ lat: 50, face: 0, hold: 'dubhe', from: 20, pole: 'North' }, { lat: -35, face: 180, hold: 'acrux', from: 7.5, pole: 'South' }];
    let place = 0, hours = 2;
    const here = () => PLACES[place], eye = () => view(180, HOR, SCALE, here().face);
    const spot = (star, h) => { const [up, az] = above(star, here().lat, here().from + h); return [...(eye().at(up, az) ?? [0, 999]), up]; };

    const svg = stage.svg(360, 330, 'The night sky over the horizon, with the trails of the stars, and below it the turning Earth seen from above a pole');
    const sky = panel(svg, 0, 0, 360, 256), space = panel(svg, 0, 264, 360, 66);
    const trails = Object.keys(STARS).map((name) => ({ name, e: sky.inside.add('path', { class: name === 'dubhe' || name === 'acrux' ? 'b bold' : 'a', style: name === 'dubhe' || name === 'acrux' ? null : 'stroke-opacity:.6' }) }));
    const figures = sky.inside.add('path', { class: 'f', style: 'stroke-width:1;stroke-opacity:.8' });
    const dots = Object.entries(STARS).map(([name, s]) => ({ s, e: sky.inside.add('circle', { r: size(s[2]), style: PALE }) }));
    land(sky.inside, HOR, 256);
    const pole = sky.all.add('circle', { r: 9, class: 'e' }), poleName = sky.all.add('text', { class: 'e middle' });
    const held = sky.all.add('circle', { r: 7, class: 'b grip' }), halo = sky.all.add('circle', { r: 14, class: 'b halo' });
    // The Earth from above its pole. The stars around it stay where they are.
    for (const [x, y] of [[14, 276], [30, 318], [104, 274], [118, 322], [350, 318], [340, 274], [236, 322]]) space.inside.add('circle', { cx: x, cy: y, r: 1.3, style: PALE });
    const EX = 66, EY = 299, ER = 20;
    space.all.add('circle', { cx: EX, cy: EY, r: ER, style: 'fill:#35618f;stroke:none' });
    space.all.add('circle', { cx: EX, cy: EY, r: 2.5, class: 'e solid plain' });
    const man = space.all.group(), way = space.all.arrow('e');
    man.add('path', { d: `M0 ${-ER}V${-ER - 7}`, class: 'b heavy' });
    man.add('circle', { cy: -ER - 10.5, r: 3, class: 'b solid plain' });
    const words = [space.all.add('text', { x: 126, y: 294 }), space.all.add('text', { x: 126, y: 311 }, 'The stars around it stand still')];

    function draw() {
      const p = here(), south = place === 1;
      for (const { name, e } of trails) {
        const list = [], s = STARS[name];
        for (let k = 0; k <= 48; k++) {
          const q = spot(s, hours * k / 48);
          if (q[2] < -6 || q[1] > 400) { if (list.length && list.at(-1)) list.push(null); } else list.push(q);
        }
        let d = '', pen = 'M';
        for (const q of list) { if (!q) { pen = 'M'; continue; } d += `${pen}${q[0].toFixed(1)} ${q[1].toFixed(1)}`; pen = 'L'; }
        svg.set(e, { d });
      }
      for (const { s, e } of dots) { const [x, y, up] = spot(s, hours); svg.show(e, up > -6 && y < 400); svg.set(e, { cx: x, cy: y }); }
      svg.set(figures, { d: (south ? CROSS : [...DIPPER, ...LITTLE, ...W_SHAPE]).map((line) => path(line.map((n) => spot(STARS[n], hours)))).join('') });
      const [px, py] = eye().at(Math.abs(p.lat), p.face), [x, y] = spot(STARS[p.hold], hours);
      svg.set(pole, { cx: px, cy: py });
      svg.set(poleName, { x: px, y: south ? py - 16 : py + 27 }, south ? 'South Pole of the sky' : 'Pole Star');
      for (const e of [held, halo]) svg.set(e, { cx: x, cy: y });
      const a = (south ? 1 : -1) * hours * HOUR;
      svg.set(man.root, { transform: `translate(${EX} ${EY}) rotate(${a})` });
      // Counterclockwise seen from above the North Pole, clockwise from above the South Pole: down on this side of it.
      const wx = EX + (south ? 1 : -1) * (ER + 19);
      way.to(wx, EY - 9, wx, EY + 9, 9);
      svg.set(words[0], {}, `The Earth, from above its ${p.pole} Pole`);
    }
    stage.drawn(draw);
    stage.numbers(() => `**${say(hours, 2)} h** later | the sky has turned by ${say(hours * HOUR, 0)}°`);
    stage.handle({
      at: () => spot(STARS[here().hold], hours),
      // The hour near to this one at which the star is nearest to the finger.
      to: (x, y) => {
        let best = hours, least = Infinity;
        for (let h = Math.max(0, snap(hours - 5, 0.25)); h <= Math.min(24, hours + 5); h += 0.25) { const q = spot(STARS[here().hold], h), d = Math.hypot(q[0] - x, q[1] - y); if (d < least) [best, least] = [h, d]; }
        hours = best;
      },
      axes: [{ label: 'The star on its circle: hours later', min: 0, max: 24, step: 0.25, get: () => hours, set: (v) => { hours = v; }, say: (v) => `${say(v)} hours later` }],
    });
    stage.choice({ label: 'Where you stand', options: ['50° north', '35° south'], get: () => place, set: (i) => { if (i !== place) [place, hours] = [i, 2]; } });
    return {
      checks: { quarter: () => place === 0 && Math.abs(hours - 6) < 0.3, day: () => place === 0 && hours >= 23.9, south: () => place === 1 && hours >= 6 },
      solve: { quarter: () => { [place, hours] = [0, 6]; stage.update(); }, day: () => { [place, hours] = [0, 24]; stage.update(); }, south: () => { [place, hours] = [1, 8]; stage.update(); } },
    };
  }

  // ==== 2. Finding north, and finding south ====
  function find() {
    const HOR = 262, SCALE = 150;
    const VIEWS = [{ lat: 50, face: 0, time: 20, two: ['merak', 'dubhe'], lines: DIPPER }, { lat: 50, face: 0, time: 26, two: ['merak', 'dubhe'], lines: DIPPER }, { lat: -35, face: 180, time: 8, two: ['gacrux', 'acrux'], lines: CROSS }];
    let now = 0, end = null, post = -38;
    const v = () => VIEWS[now], eye = () => view(180, HOR, SCALE, v().face), star = (name) => above(STARS[name], v().lat, v().time);
    const spot = (name) => eye().at(...star(name)), pole = () => eye().at(Math.abs(v().lat), v().face);
    /** From up and az to a direction in space, and back. */
    const arrow = ([up, az]) => [Math.cos(up * RAD) * Math.sin(az * RAD), Math.cos(up * RAD) * Math.cos(az * RAD), Math.sin(up * RAD)];
    const angles = ([x, y, z]) => [Math.asin(limit(z / Math.hypot(x, y, z), -1, 1)) / RAD, Math.atan2(x, y) / RAD];
    const between = (a, b) => Math.acos(limit(a.reduce((n, w, i) => n + w * b[i], 0), -1, 1)) / RAD;
    /** The direction that is [part] of the way from a to b, straight on beyond b when it is more than 1. */
    const on = (a, b, part) => { const t = between(a, b) * RAD; return a.map((w, i) => (w * Math.sin((1 - part) * t) + b[i] * Math.sin(part * t)) / Math.sin(t)); };
    const two = () => v().two.map((n) => arrow(star(n))), gap = () => between(...two());
    const seen = (d) => eye().at(...angles(d));
    const lengths = () => between(two()[1], arrow(eye().from(...end))) / gap();
    const found = () => Math.hypot(end[0] - pole()[0], end[1] - pole()[1]) < 1;
    const postAt = () => [eye().at(0, v().face + post)[0], HOR + 26];
    const back = () => { end = seen(on(...two(), 2.6)); };
    back();

    const svg = stage.svg(360, 318, 'The night sky over the horizon, a line from two stars, and a sign post on the horizon');
    const sky = panel(svg, 0, 0, 360, 318);
    const figures = sky.inside.add('path', { class: 'f' }), guide = sky.inside.add('path', { class: 'f dashed', style: 'stroke-width:1' });
    const dots = Object.values(STARS).map((s) => ({ s, e: sky.inside.add('circle', { style: PALE }) }));
    const plumb = sky.inside.add('path', { class: 'd dashed bold' });
    land(sky.inside, HOR, 318);
    const line = sky.all.add('path', { class: 'b bold' }), ticks = sky.all.add('path', { class: 'b bold' }), pair = [0, 1].map(() => sky.all.add('circle', { r: 7, class: 'b' }));
    const name = sky.all.add('text', { class: 'strong' }), grip = sky.all.add('circle', { r: 7, class: 'b grip' }), halo = sky.all.add('circle', { r: 14, class: 'b halo' });
    const stick = sky.all.add('path', { class: 'd heavy' }), foot = sky.all.add('circle', { r: 8, class: 'd grip' }), ring = sky.all.add('circle', { r: 14, class: 'd halo' });
    const side = sky.all.add('text', { class: 'd strong middle' });

    function draw() {
      const e = eye(), [a, b] = two(), goal = arrow(e.from(...end));
      for (const { s, e: dot } of dots) { const q = e.at(...above(s, v().lat, v().time)); svg.show(dot, !!q); if (q) svg.set(dot, { cx: q[0], cy: q[1], r: size(s[2]) }); }
      svg.set(figures, { d: v().lines.map((l) => path(l.map(spot))).join('') });
      svg.set(guide, { d: path(Array.from({ length: 24 }, (_, k) => seen(on(a, b, 1 + k * 0.3)))) });
      v().two.forEach((n, i) => { const [x, y] = spot(n); svg.set(pair[i], { cx: x, cy: y }); });
      svg.set(line, { d: path(Array.from({ length: 13 }, (_, k) => seen(on(b, goal, k / 12)))) });
      // A tick after each length of the two stars.
      const way = between(b, goal);
      let d = '';
      for (let k = 1; k * gap() < way - 0.5; k++) {
        const [x, y] = seen(on(b, goal, k * gap() / way)), [u, w] = seen(on(b, goal, k * gap() / way + 0.01)), l = Math.hypot(u - x, w - y);
        d += `M${(x - (w - y) / l * 6).toFixed(1)} ${(y + (u - x) / l * 6).toFixed(1)}L${(x + (w - y) / l * 6).toFixed(1)} ${(y - (u - x) / l * 6).toFixed(1)}`;
      }
      svg.set(ticks, { d });
      for (const h of [grip, halo]) svg.set(h, { cx: end[0], cy: end[1] });
      svg.show(name, found());
      svg.set(name, { x: end[0] + 20, y: end[1] - 10 }, now === 2 ? 'South Pole of the sky' : 'Pole Star');
      const [x, y] = postAt();
      svg.set(stick, { d: `M${x} ${HOR + 12}V${HOR - 12}` });
      for (const h of [foot, ring]) svg.set(h, { cx: x, cy: y });
      svg.set(plumb, { d: `M${end[0]} ${end[1] + 16}V${HOR}` });
      svg.show(side, found() && post === 0);
      svg.set(side, { x: x + 44, y: y + 5 }, now === 2 ? 'South' : 'North');
    }
    stage.drawn(draw);
    stage.numbers(() => `The [b:line] is ${say(lengths(), 1)} times as long as the gap of the two stars`);
    stage.handle({
      at: () => end,
      to: (x, y) => { const p = pole(); end = Math.hypot(x - p[0], y - p[1]) < 11 ? p : [limit(x, 14, 346), limit(y, 14, HOR - 40)]; },
      axes: [
        { label: 'End of the line, sideways', min: 14, max: 346, step: 1, get: () => end[0], set: (x) => { end = [x, end[1]]; catchPole(); }, say: (x) => `${say(x - 180, 0)} from the middle` },
        { label: 'End of the line, upward', min: 40, max: HOR - 14, step: 1, get: () => HOR - end[1], set: (h) => { end = [end[0], HOR - h]; catchPole(); }, say: (h) => `${say(h, 0)} over the horizon` },
      ],
    });
    function catchPole() { const p = pole(); if (Math.hypot(end[0] - p[0], end[1] - p[1]) < 2.5) end = p; }
    stage.handle({
      at: postAt, way: 'sideways',
      to: (x) => { const a = eye().from(limit(x, 24, 336), HOR)[1] - v().face; post = Math.abs(a) < 4 ? 0 : Math.round(a); },
      axes: [{ label: 'The sign post on the horizon', min: -54, max: 54, step: 1, get: () => post, set: (n) => { post = n; }, say: (n) => `${say(Math.abs(n), 0)}° to the ${n < 0 ? 'left' : 'right'}` }],
    });
    const go = (i) => { if (i === now) return; if (i === 2 || now === 2) post = i === 2 ? 34 : -38; now = i; back(); };
    stage.choice({ label: 'The sky', options: ['North', '6 h later', 'South'], get: () => now, set: go });
    const reach = (i, down) => () => { go(i); end = pole(); if (down) post = 0; stage.update(); };
    return {
      checks: { star: () => now === 0 && found(), north: () => now === 0 && found() && post === 0, later: () => now === 1 && found() && post === 0, south: () => now === 2 && found() && post === 0 },
      solve: { star: reach(0, false), north: reach(0, true), later: reach(1, true), south: reach(2, true) },
    };
  }

  // ==== 3. Why summer has other stars than winter ====
  function year() {
    const X = 180, Y = 93, ORBIT = 40, RING = 79, HOR = 317, SCALE = 74, LAT = 40, MONTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const FOUR = [{ name: 'Orion', lines: ORION, ra: 5.6, dec: 0, side: 1 }, { name: 'Lion', lines: LION, ra: 10.7, dec: 18, side: -1 }, { name: 'Scorpion', lines: SCORPION, ra: 16.8, dec: -32, side: 1 }, { name: 'Pegasus', lines: SQUARE, ra: 23.2, dec: 20, side: 1 }];
    let day = 255, clock = 0; // day 0 is 1 January; clock: hours from midnight
    /** Where the Sun stands among the stars (right ascension of the mean Sun), and what is highest in the south then, in hours. */
    const sun = (d) => ((280.46 + 0.98565 * d) / 15 % 24 + 24) % 24, south = () => (sun(day) + 12 + clock + 24) % 24;
    const date = (d) => { let k = 0, n = Math.round(d) % 365; while (n >= MONTHS[k]) n -= MONTHS[k++]; return `${n + 1} ${NAMES[k]}`; };
    const hour = (c) => `${(c + 24) % 24}:00`;
    const out = (ra, r) => [X + r * Math.cos(ra * 15 * RAD), Y - r * Math.sin(ra * 15 * RAD)];
    const at = () => out(sun(day) + 12, ORBIT);

    const svg = stage.svg(360, 330, 'The Earth on its way around the Sun with four constellations far outside, and below it the sky toward the south');
    const space = panel(svg, 0, 0, 360, 184), sky = panel(svg, 0, 192, 360, 138);
    const fan = space.inside.add('path', { class: 'a area plain', style: 'fill-opacity:.2' });
    space.inside.add('circle', { cx: X, cy: Y, r: ORBIT, class: 'f dashed' });
    space.inside.add('circle', { cx: X, cy: Y, r: 9, class: 'b solid plain' });
    space.inside.add('circle', { cx: X, cy: Y, r: 14, class: 'b area plain' });
    const signs = FOUR.map((c) => {
      const g = space.inside.group(), [x, y] = out(c.ra, RING), put = (n) => { const [ra, dec] = STARS[n]; return [x - wrap(ra - c.ra, 24) * 15 * Math.cos(dec * RAD) * 0.95, y - (dec - c.dec) * 0.95]; };
      g.add('path', { d: c.lines.map((l) => path(l.map(put))).join(''), class: 'f', style: 'stroke-width:1' });
      for (const n of new Set(c.lines.flat())) { const [sx, sy] = put(n); g.add('circle', { cx: sx, cy: sy, r: size(STARS[n][2]) * 0.55, style: PALE }); }
      return g;
    });
    const labels = [[206, 20, ''], [70, 36, 'middle'], [140, 176, 'end'], [300, 70, 'middle']].map(([x, y, c], i) => space.all.add('text', { x, y, class: c }, FOUR[i].name));
    const ball = space.all.add('circle', { r: 11, style: 'fill:#131b3a;stroke:none' }), lit = space.all.add('path', { class: 'a solid plain' }), halo = space.all.add('circle', { r: 15, class: 'a halo' });
    const look = space.all.arrow('e bold');
    const lines = FOUR.map((c) => ({ c, e: sky.inside.add('path', { class: 'f' }) })), dots = Object.values(STARS).map((s) => ({ s, e: sky.inside.add('circle', { r: size(s[2]) * 0.75, style: PALE }) }));
    const names = FOUR.map((c) => sky.inside.add('text', { class: 'middle' }, c.name));
    land(sky.inside, HOR, 330);
    sky.all.add('text', { x: X, y: HOR + 11, class: 'middle', style: 'font-size:12px;stroke:none;fill:#e8ecff' }, 'South');

    function draw() {
      const [x, y] = at(), t = south(), a = (sun(day) + 12) * 15, eye = view(X, HOR, SCALE, 180);
      for (const e of [ball, halo]) svg.set(e, { cx: x, cy: y });
      svg.set(lit, { d: 'M0 -11A11 11 0 0 0 0 11Z', transform: `translate(${x} ${y}) rotate(${-a})` });
      const r = t * 15 * RAD;
      look.to(x + 11 * Math.cos(r), y - 11 * Math.sin(r), x + 30 * Math.cos(r), y - 30 * Math.sin(r), 9);
      // What is over the horizon in the south: a wide fan to the far stars.
      const [x1, y1] = out(t - 3.4, 260), [x2, y2] = out(t + 3.4, 260);
      svg.set(fan, { d: `M${x} ${y}L${x1} ${y1}L${out(t, 320).join(' ')}L${x2} ${y2}Z` });
      FOUR.forEach((c, i) => { const day24 = Math.abs(wrap(c.ra - sun(day), 24)) < 2.4; for (const e of [signs[i].root, labels[i]]) e.style.opacity = day24 ? 0.35 : 1; });
      const spot = (s) => { const [up, az] = above(s, LAT, t), q = eye.at(up, az); return q && up > -25 ? q : null; };
      for (const { s, e } of dots) { const q = spot(s); svg.show(e, !!q); if (q) svg.set(e, { cx: q[0], cy: q[1] }); }
      lines.forEach(({ c, e }, i) => {
        const near = Math.abs(wrap(c.ra - t, 24)) < 6, q = spot([c.ra, c.dec]);
        svg.set(e, { d: near ? c.lines.map((l) => { const p = l.map((n) => spot(STARS[n])); return p.every(Boolean) ? path(p) : ''; }).join('') : '' });
        const low = spot([c.ra, c.dec - (i === 1 ? 16 : i === 3 ? 15 : 19)]), side = i === 2 ? [q?.[0] - 52, q?.[1] - 8] : low;
        svg.show(names[i], !!q && near && q[0] > 30 && q[0] < 330);
        if (q && side) svg.set(names[i], { x: limit(side[0], 36, 324), y: Math.min(side[1] + 8, HOR - 8) });
      });
    }
    stage.drawn(draw);
    stage.numbers(() => `**${date(day)}** | ${clock ? hour(clock) : 'midnight'}`);
    stage.handle({
      at,
      to: (x, y) => { const a = Math.atan2(Y - y, x - X) / RAD / 15 - 12; day = (Math.round(wrap(a * 15 - 280.46, 360) / 0.98565) % 365 + 365) % 365; },
      axes: [{ label: 'The Earth on its way: the day of the year', min: 0, max: 364, step: 1, get: () => day, set: (d) => { day = d; }, say: date }],
    });
    stage.slider({ label: 'Time of night', color: 'e', min: -3, max: 3, step: 1, get: () => clock, set: (c) => { clock = c; }, say: hour });
    const off = (ra, t) => Math.abs(wrap(ra - t, 24)) * 15, go = (d, c) => () => { [day, clock] = [d, c]; stage.update(); };
    return {
      checks: { orion: () => clock === 0 && off(5.6, south()) < 7, gone: () => off(5.6, sun(day)) < 12, evening: () => clock === -3 && off(5.6, south()) < 7 },
      solve: { orion: go(348, 0), gone: go(166, 0), evening: go(29, -3) },
    };
  }

  // ==== 4. Planets wander among them ====
  function sheets() {
    // More stars of the Twins, the Crab, the Lion and the Water Snake, as on a photo.
    const MORE = [[7.335, 21.98, 3.5], [7.741, 24.4, 3.6], [7.301, 16.54, 3.6], [8.745, 18.15, 3.9], [8.721, 21.47, 4.7], [8.975, 11.86, 4.3], [8.275, 9.19, 3.5], [8.778, 28.76, 4], [8.923, 5.95, 3.1], [8.78, 6.42, 3.4], [9.239, 2.31, 3.9], [8.627, 5.7, 4.1], [9.351, 34.39, 3.1], [10.547, 9.31, 3.9], [9.686, 9.89, 3.5], [11.352, 6.03, 4.1], [11.399, 10.53, 3.9], [7.453, 8.29, 2.9]];
    // Orbits for 1800 to 2050 (JPL, E. M. Standish): a, e, i, L, longitude of perihelion, of the node, and how L, and the last two change in 100 years.
    const ORBITS = { earth: [1.00000261, 0.01671123, 0, 100.46457166, 102.93768193, 0, 35999.37244981, 0.32327364, 0], Mars: [1.52371034, 0.0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 19140.30268499, 0.44441088, -0.29257343], Jupiter: [5.202887, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, 3034.74612775, 0.21252668, 0.20469106] };
    const START = 9769.5, WEEKS = [1, 4, 10], TILT = 23.439 * RAD; // days from 1 January 2000, noon, to 1 October 2026
    /** Where a planet is, seen from the Sun, on the day d. */
    function around(name, d) {
      const o = ORBITS[name], T = d / 36525, l = o[3] + o[6] * T, w = o[4] + o[7] * T, node = (o[5] + o[8] * T) * RAD, m = (l - w) * RAD, peri = w * RAD - node, tip = o[2] * RAD;
      let e = m;
      for (let k = 0; k < 8; k++) e = m + o[1] * Math.sin(e);
      const x = o[0] * (Math.cos(e) - o[1]), y = o[0] * Math.sqrt(1 - o[1] ** 2) * Math.sin(e), u = x * Math.cos(peri) - y * Math.sin(peri), v = x * Math.sin(peri) + y * Math.cos(peri);
      return [u * Math.cos(node) - v * Math.cos(tip) * Math.sin(node), u * Math.sin(node) + v * Math.cos(tip) * Math.cos(node), v * Math.sin(tip)];
    }
    const equator = ([x, y, z]) => { const Y = y * Math.cos(TILT) - z * Math.sin(TILT), Z = y * Math.sin(TILT) + z * Math.cos(TILT); return [((Math.atan2(Y, x) / RAD + 360) % 360) / 15, Math.atan2(Z, Math.hypot(x, Y)) / RAD]; };
    const planet = (name, d) => { const e = around('earth', d); return equator(around(name, d).map((v, i) => v - e[i])); };

    const L = 38, T = 66, WIDE = 284, HIGH = 168, DEG = 4.55;
    const put = ([ra, dec]) => [L + WIDE / 2 - (ra - 9.45) * 15 * Math.cos(16 * RAD) * DEG, T + HIGH / 2 - (dec - 16) * DEG];
    const inside = ([x, y]) => x > L + 6 && x < L + WIDE - 6 && y > T + 6 && y < T + HIGH - 6;
    const STARS2 = [...Object.values(STARS), ...MORE].filter((s) => s[2] > -1 && inside(put(s)));
    const BEGIN = [[-30, 40], [26, -46], [-34, -38]];
    let weeks = 1, off = [...BEGIN[1]];
    const fits = () => off[0] === 0 && off[1] === 0;

    const svg = stage.svg(360, 300, 'Two pictures of the same piece of sky on two sheets. The upper one can be pulled over the lower one');
    const all = svg.group({ style: NIGHT });
    all.add('rect', { x: L, y: T, width: WIDE, height: HIGH, rx: 10, style: 'fill:#131830;stroke:none' });
    const sunWay = all.add('path', { class: 'f dashed', d: path(Array.from({ length: 30 }, (_, k) => put(equator([Math.cos((108 + k * 2.2) * RAD), Math.sin((108 + k * 2.2) * RAD), 0]))).filter(inside)) });
    const rings = all.group(), top = all.group();
    const ring = (q, m) => rings.add('circle', { cx: q[0], cy: q[1], r: size(m) + 4, class: 'a bold' });
    for (const s of STARS2) ring(put(s), s[2]);
    const BRIGHT = { Mars: 1, Jupiter: -1.9 };
    for (const n of ['Mars', 'Jupiter']) ring(put(planet(n, START)), BRIGHT[n]);
    top.add('rect', { x: L, y: T, width: WIDE, height: HIGH, rx: 10, class: 'b', style: 'fill:#f6c177;fill-opacity:.1' });
    for (const s of STARS2) { const [x, y] = put(s); top.add('circle', { cx: x, cy: y, r: size(s[2]), class: 'b solid plain' }); }
    const moved = ['Mars', 'Jupiter'].map((n) => ({ n, from: put(planet(n, START)), dot: top.add('circle', { r: size(BRIGHT[n]) }), way: all.arrow('c bold'), name: all.add('text', { class: 'c strong middle' }, n) }));
    const date = svg.add('text', { x: L, y: 16, class: 'a' }, '○ 1 October 2026'), later = svg.add('text', { x: L + WIDE, y: 16, class: 'b end' });
    // The place to hold: the lower corner of the upper sheet.
    const hold = top.add('circle', { cx: L + WIDE / 2, cy: T + HIGH, r: 8, class: 'b grip' }), halo = top.add('circle', { cx: L + WIDE / 2, cy: T + HIGH, r: 14, class: 'b halo' });

    function draw() {
      svg.set(top.root, { transform: `translate(${off[0]} ${off[1]})` });
      svg.show(sunWay, fits());
      for (const { n, from, dot, way, name } of moved) {
        const [x, y] = put(planet(n, START + WEEKS[weeks] * 7)), l = Math.hypot(x - from[0], y - from[1]), r = size(BRIGHT[n]) + 4, u = [(x - from[0]) / l, (y - from[1]) / l];
        svg.set(dot, { cx: x, cy: y, class: fits() ? 'c solid plain' : 'b solid plain' }); // they show what they are once the stars fit
        if (fits() && l > r + 12) way.to(from[0] + u[0] * r, from[1] + u[1] * r, x - u[0] * (r - 2), y - u[1] * (r - 2), 9); else way.show(false);
        svg.show(name, fits());
        svg.set(name, n === 'Mars' ? { x: from[0] - 4, y: from[1] - 15 } : { x: from[0] + 30, y: from[1] + 26 });
      }
      svg.set(later, {}, `● ${['8 October', '29 October', '10 December'][weeks]}`);
    }
    stage.drawn(draw);
    stage.numbers(() => (fits() ? 'The [b:dots] of all stars lie in their [a:rings]' : 'The [b:dots] are beside their [a:rings]'));
    stage.handle({
      at: () => [L + WIDE / 2 + off[0], T + HIGH + off[1]],
      to: (x, y) => { off = [limit(x - L - WIDE / 2, -36, 36), limit(y - T - HIGH, -44, 48)]; if (Math.hypot(...off) < 5) off = [0, 0]; },
      axes: [
        { label: 'The upper sheet, sideways', min: -36, max: 36, step: 1, get: () => off[0], set: (v) => { off = [v, off[1]]; }, say: (v) => `${say(v, 0)} from where the stars fit` },
        { label: 'The upper sheet, downward', min: -44, max: 48, step: 1, get: () => off[1], set: (v) => { off = [off[0], v]; }, say: (v) => `${say(v, 0)} from where the stars fit` },
      ],
    });
    const go = (i) => { if (i !== weeks) { weeks = i; off = [...BEGIN[i]]; } };
    stage.choice({ label: 'The second picture', options: ['1 week', '4 weeks', '10 weeks'], get: () => weeks, set: go });
    const reach = (i) => () => { go(i); off = [0, 0]; stage.update(); };
    return { checks: { four: () => weeks === 1 && fits(), one: () => weeks === 0 && fits(), ten: () => weeks === 2 && fits() }, solve: { four: reach(1), one: reach(0), ten: reach(2) } };
  }

  // ==== 5. How bright is a star? ====
  function city() {
    const HOR = 196, DEG = 7.2, FROM = 44, TO = 326;
    // Fainter stars of Orion and around it.
    const MORE = [[4.831, 6.96, 3.2], [4.853, 5.61, 3.7], [4.904, 2.44, 3.7], [4.843, 8.9, 4.4], [4.914, 10.15, 4.7], [4.975, 1.71, 4.5], [5.408, -2.4, 3.4], [5.293, -6.84, 3.6], [5.646, -2.6, 3.8], [5.588, -5.39, 4], [5.59, -4.84, 4.6], [6.04, 9.65, 4.1], [5.615, 9.29, 4.1], [5.58, 9.49, 4.4], [5.653, 4.12, 4.6], [5.532, -7.3, 4.6], [5.648, -7.21, 4.8], [5.399, -7.81, 4.1], [5.131, -5.09, 2.8], [6.48, -7.03, 3.8], [6.248, -6.27, 4], [5.941, -14.17, 3.7], [5.783, -14.82, 3.5], [5.545, -17.82, 2.6], [6.378, -17.96, 2], [4.759, -3.25, 4], [4.605, -3.35, 3.9], [3.967, -13.51, 3], [4.636, -14.3, 3.9], [4.198, -6.84, 4], [4.053, 5.99, 3.9]];
    // How many stars of the whole sky are brighter than a magnitude: counted for whole ones (48, 171, 513, 1602, 4800), estimated between them.
    const COUNT = { 2: 50, 2.5: 90, 3: 170, 3.5: 300, 4: 500, 4.5: 900, 5: 1600, 5.5: 2800, 6: 4800 };
    const put = ([ra, dec]) => [180 - (ra - 5.6) * 15 * DEG * 0.98, 92 - (dec + 1) * DEG];
    const known = [...['betelgeuse', 'rigel', 'bellatrix', 'mintaka', 'alnilam', 'alnitak', 'saiph', 'meissa', 'hatysa', 'sirius', 'procyon', 'aldebaran'].map((n) => STARS[n]), ...MORE].map((s) => [...put(s), s[2]]);
    // Those from magnitude 4.2 on are as many as in the real sky, at places of chance. The same each time.
    let seed = 7;
    const chance = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const PART = (360 / DEG) * (HOR / DEG) / 41253, all = (m) => 513 * 3.06 ** (m - 4);
    for (let n = Math.round((all(6) - all(4.2)) * PART); n > 0; n--) known.push([chance() * 356 + 2, chance() * (HOR - 14) + 4, 4 + Math.log((all(4.2) + chance() * (all(6) - all(4.2))) / 513) / Math.log(3.06)]);
    let faint = 2; // the magnitude of the faintest star one can see here
    const times = () => 100 ** ((faint - 1) / 5);

    const svg = stage.svg(360, 330, 'The sky with Orion over a city and the dark land beside it, and below it one bright star and as many faint ones as give the same light');
    const sky = panel(svg, 0, 0, 360, 242), below = panel(svg, 0, 250, 360, 80);
    const shade = sky.inside.add('defs').appendChild(document.createElementNS(SVG, 'linearGradient'));
    svg.set(shade, { id: 'glow', x1: 0, x2: 0, y1: 0, y2: 1 });
    const stops = [0, 1].map((k) => { const s = document.createElementNS(SVG, 'stop'); shade.append(s); return svg.set(s, { offset: k }); });
    sky.inside.add('rect', { x: 0, y: 0, width: 360, height: HOR, style: 'fill:url(#glow);stroke:none' });
    const dots = known.map(([x, y, m]) => ({ m, e: sky.inside.add('circle', { cx: x, cy: y, style: PALE }) }));
    sky.inside.add('path', { d: ORION.map((l) => path(l.map((n) => put(STARS[n])))).join(''), class: 'f', style: 'stroke-width:1;stroke-opacity:.45' });
    sky.inside.add('rect', { x: 0, y: HOR, width: 360, height: 50, style: LAND });
    // The city: houses with lit windows.
    for (const [x, w, h] of [[0, 20, 20], [20, 16, 34], [36, 18, 25], [54, 14, 40], [68, 18, 22], [86, 20, 14], [110, 14, 9], [136, 12, 8]]) {
      sky.inside.add('rect', { x, y: HOR - h, width: w, height: h + 2, style: 'fill:#0a0d1c;stroke:none' });
      for (let k = 0; k * 8 < h - 8; k++) for (const s of [0.2, 0.6]) if ((x + k * 3 + s * 10) % 4 > 1) sky.inside.add('rect', { x: x + w * s, y: HOR - h + 5 + k * 8, width: 3, height: 3.5, style: 'fill:#f6c177;stroke:none' });
    }
    for (const [x, h] of [[214, 9], [272, 13], [284, 17], [342, 14], [352, 18]]) sky.inside.add('path', { d: `M${x - 5} ${HOR}L${x} ${HOR - h}L${x + 5} ${HOR}Z`, style: LAND });
    sky.all.add('line', { x1: FROM, x2: TO, y1: 219, y2: 219, class: 'grid', style: 'stroke:#5b6390' });
    const grip = sky.all.add('circle', { r: 9, cy: 219, class: 'b grip' }), halo = sky.all.add('circle', { r: 15, cy: 219, class: 'b halo' }), man = sky.all.add('path', { style: 'fill:#131830;stroke:none' });
    below.all.add('circle', { cx: 42, cy: 284, r: 6, class: 'b solid plain' });
    below.all.add('text', { x: 46, y: 320, class: 'middle' }, 'magnitude 1');
    below.all.add('text', { x: 92, y: 290, class: 'strong middle' }, '=');
    const heap = Array.from({ length: 100 }, (_, i) => below.all.add('circle', { cx: 122 + (i % 20) * 11.4, cy: 268 + Math.floor(i / 20) * 9, r: 1.7, class: 'a solid plain' }));
    const label = below.all.add('text', { x: 348, y: 320, class: 'end' });

    const at = () => FROM + (faint - 2) / 4 * (TO - FROM);
    function draw() {
      const g = (6 - faint) / 4;
      svg.set(stops[0], { style: `stop-color:color-mix(in srgb, #4a4a68 ${round(g * 85)}%, #0b0f22)` });
      svg.set(stops[1], { style: `stop-color:color-mix(in srgb, #8a7568 ${round(g * 90)}%, #131830)` });
      for (const { m, e } of dots) { svg.show(e, m <= faint + 0.05); svg.set(e, { r: Math.max(0.7, 1.1 + (faint - m) * 0.62), opacity: limit(0.55 + (faint - m) * 0.3, 0, 1) }); }
      for (const e of [grip, halo]) svg.set(e, { cx: at() });
      svg.set(man, { d: `M${at() - 2.5} 224v-6a2.5 2.5 0 0 1 5 0v6zM${at()} 210.5a2.3 2.3 0 1 1 0 4.6a2.3 2.3 0 1 1 0 -4.6z` });
      heap.forEach((e, i) => { const part = limit(times() - i, 0, 1); svg.show(e, part > 0.1); svg.set(e, { r: 1.7 * Math.sqrt(part) }); }); // 2.5 stars are two and a smaller one
      svg.set(label, {}, `${say(times(), times() < 9.9 ? 1 : 0)} of magnitude ${say(faint, 1)}`);
    }
    stage.drawn(draw);
    stage.numbers(() => `Faintest star: magnitude **${say(faint, 1)}** | about ${say(COUNT[faint], 0)} stars in the whole sky${faint % 1 ? ' (estimated)' : ''}`);
    stage.handle({
      at: () => [at(), 219], way: 'sideways',
      to: (x) => { faint = snap(limit(2 + (x - FROM) / (TO - FROM) * 4, 2, 6), 0.5); },
      axes: [{ label: 'Way out of the city: the faintest star that can be seen', min: 2, max: 6, step: 0.5, get: () => faint, set: (v) => { faint = v; }, say: (v) => `magnitude ${say(v, 1)}` }],
    });
    const go = (m) => () => { faint = m; stage.update(); };
    return { checks: { suburb: () => faint === 4, dark: () => faint === 6, step: () => faint === 5 }, solve: { suburb: go(4), dark: go(6), step: go(5) } };
  }
});
