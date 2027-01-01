// Maps of a round Earth: five drawings with the same coasts. These are coarse outlines of a few points each, longitude and latitude in degrees,
// drawn for these lessons. options.show says which drawing it is.
visual('earth-flat-maps', (stage, options) => {
  const RAD = TAU / 360, KM = 6371 * RAD; // kilometers for one degree
  const AFRICA = [-6, 35.8, 3, 37, 10, 37.3, 11, 34, 15, 32.4, 20, 31, 25, 31.8, 32, 31.3, 33, 28, 37, 22, 39, 16, 43, 12, 44, 11, 51, 12, 50, 8, 46, 3, 41, -2, 39, -6, 40, -11, 40, -16, 35, -20, 35.5, -24, 33, -26, 32, -29, 28, -33, 24, -34, 20, -35, 18, -33, 15, -27, 12, -18, 13.5, -12, 12, -6, 9, -1, 9.5, 4, 6, 4.4, 2, 6.3, -4, 5.2, -8, 4.5, -13, 9, -17, 14.5, -16, 20, -15, 24.5, -10, 30, -9.5, 32];
  const GREENLAND = [-73, 78, -68, 80, -55, 82.3, -32, 83.6, -18, 81, -20, 76, -22, 71, -27, 68.5, -38, 65.5, -43, 60, -48, 61, -53.5, 66, -52, 70, -58, 75.3, -68, 76];
  const COASTS = [
    AFRICA, GREENLAND,
    [-5.6, 36, -9, 37, -9.3, 39, -9, 43, -2, 43.5, -1.2, 46, -4.5, 48.3, -1.5, 49.5, 2, 51, 5, 53.2, 8.5, 54, 8.2, 57, 10.5, 57.6, 10, 55, 11, 54, 14, 54, 19, 54.5, 21, 57, 24, 59, 30, 60, 25, 60.2, 21.5, 61, 22, 63.5, 25, 65.5, 22, 65.7, 17.5, 62, 18.5, 60, 16.5, 57, 14, 55.4, 11.5, 58.5, 8, 58, 5.3, 59.5, 5, 62, 11, 65, 15, 69, 21, 70.2, 28, 71, 40, 67.5, 33, 66.6, 38, 64.5, 44, 66.3, 44, 68.5, 54, 68.3, 60, 69, 68, 68.5, 67, 72, 73, 72.7, 73, 68, 75, 72, 80, 73.5, 87, 75, 100, 76.5, 104, 77.6, 113, 74, 128, 73, 140, 72.5, 152, 71, 160, 69.7, 170, 69.8, 180, 69, 190, 66, 180, 64.5, 178, 62.5, 170, 60, 163, 58, 162.5, 56, 157, 51, 156, 57, 163, 61.8, 155, 59.3, 143, 59.3, 135.5, 54.7, 141, 53, 140, 48.5, 135, 43.5, 130.5, 42.5, 127.5, 39.5, 129.3, 36, 126.5, 34.5, 126.5, 37.5, 125, 39.7, 121.5, 39, 122, 40.7, 118, 39, 119, 37.3, 122.4, 37, 119.3, 35, 122, 31, 121, 28, 117, 23.7, 110.5, 21.2, 108, 21.6, 105.7, 19, 109, 13, 107, 10.4, 105, 8.7, 102.5, 12, 100.7, 13.4, 99.3, 10, 103.4, 4, 104, 1.4, 101.3, 2.8, 100.3, 6, 98.4, 9, 97.6, 16.5, 94.3, 16, 92, 21.5, 89, 21.8, 86.8, 20.5, 80.2, 15.5, 80.2, 13, 79.8, 10.3, 77.5, 8.1, 74, 15, 72.8, 19.5, 72.6, 21.2, 69, 22.3, 67, 24.8, 61.6, 25.2, 57, 26.8, 51.5, 27.9, 49.5, 30.2, 48, 29.8, 50.2, 26.5, 51.5, 24.5, 54, 24.2, 56.3, 26, 59.8, 22.5, 57.7, 19, 55, 17, 52, 15.6, 45, 12.8, 43.3, 12.8, 42.7, 16.5, 39, 21.5, 35, 28, 32.5, 30, 32.3, 31.2, 34.3, 31.3, 36, 36, 30.5, 36.5, 27.3, 37, 26.3, 39.5, 29, 41.1, 35, 42, 41.5, 41.5, 37.5, 44.8, 39, 47.2, 35, 46.3, 33.5, 44.5, 30.7, 46.4, 28, 43.5, 28.8, 41.3, 26, 40.8, 23, 40.2, 24, 38, 22.6, 36.5, 21.3, 38, 19.4, 41.3, 13.6, 45.4, 12.4, 44.3, 14, 42.5, 18.4, 40.2, 16.5, 39.5, 15.8, 38, 13, 41, 10.3, 43.5, 8.5, 44.3, 4, 43.4, 3, 42, 0, 39.5, -0.5, 38, -2, 36.8],
    [-168, 65.7, -161, 66.3, -166.5, 68.4, -156.5, 71.3, -141, 69.7, -128, 70, -115, 68, -108, 68, -95, 68, -94, 72, -88, 68.5, -82, 69.5, -81.5, 67.5, -87, 65, -94, 60, -92.5, 57, -82.3, 55, -80, 51.3, -78.8, 54, -77, 56.5, -78, 62.3, -70, 61, -65, 59, -60, 55, -56, 52, -60, 50.2, -66, 50, -69, 48, -65, 48.5, -64.5, 46.3, -60.5, 46, -66, 43.6, -70, 43.6, -70, 41.7, -74, 40.5, -76, 37, -75.6, 35.3, -81, 31.5, -80.2, 25.5, -81.7, 26, -83, 29.5, -89.5, 29.5, -95, 29.2, -97.5, 26, -97.5, 22, -95.5, 18.7, -91, 18.7, -90.3, 21, -87, 21.4, -88.5, 16, -83.3, 15, -83.5, 11, -81, 8.8, -77.5, 8.7, -78, 7.5, -80.5, 7.4, -83, 8.5, -86, 11.5, -92, 14.6, -96, 15.8, -101, 17.3, -105.5, 20.3, -106.5, 23.5, -112.5, 30, -114.7, 31.6, -111, 25, -109.6, 23, -112, 25.3, -115, 28.7, -117.2, 32.7, -121, 35.5, -124.2, 40.3, -124, 46.5, -123, 49, -128, 51.5, -131, 55, -136, 58.5, -146, 60.8, -152, 59.5, -156, 57.5, -163, 55, -158, 58.5, -162, 59, -165.5, 62, -161, 64.5],
    [-77.5, 8.7, -72, 12, -68, 11.5, -62, 10.7, -57, 6, -51.5, 4.5, -50, 0, -44, -2.5, -37, -4.8, -35, -7.5, -37, -11.5, -39, -14, -39.5, -19, -41, -22, -45, -23.5, -48.6, -26, -49, -28.5, -53.5, -34, -57.5, -34.5, -57, -37, -62, -39, -65, -41, -65, -45, -67.5, -46.5, -66, -48.3, -69, -51, -68.3, -53, -65.3, -54.8, -70, -55.3, -74, -52, -75.5, -47, -73.5, -41.5, -73.3, -37, -71.5, -32, -70.4, -23, -70.3, -18.3, -76.2, -14, -79, -8, -81.2, -5, -80, -3, -80.5, 0, -77.5, 4, -77.5, 7],
    [114, -22, 113.5, -26, 115.7, -32, 118, -35, 124, -33, 131, -31.5, 135, -34.7, 138, -33, 138.2, -35.6, 140.5, -38, 144, -38.5, 147, -38.8, 150, -37, 153, -31, 153.2, -26, 149.5, -22, 146, -19, 145.3, -15, 142.5, -10.8, 141, -16, 139, -17.5, 135.7, -15, 136.7, -12.2, 132, -11.3, 129.5, -15, 126.5, -14, 122.5, -17.5, 118.5, -20.5],
    [-180, -78, -158, -77, -140, -75, -120, -73.7, -100, -72.5, -78, -73, -68, -68, -58, -63.3, -61, -68, -62, -75, -45, -78, -30, -77, -15, -72, 0, -69.5, 30, -69, 55, -66.5, 80, -68, 100, -66, 135, -66, 165, -71, 165, -77.5, 180, -78, 180, -90, -180, -90],
    [-5, 50, 1.4, 51.2, 0.5, 53, -2, 56, -3, 58.6, -5.5, 58, -5, 55, -3, 54, -4.5, 52], [-10, 52, -6.3, 52.3, -6, 54.5, -8, 55.2, -9.8, 54], [-24, 65.5, -16, 66.4, -14, 65, -19, 63.5, -22.5, 64],
    [49.3, -12.2, 50.3, -16, 47, -25, 44, -25, 44.3, -17], [130.9, 34, 136, 35.7, 140, 40, 141.5, 41.3, 141.8, 39, 140.8, 35.7, 136, 33.5, 131, 31.5], [140, 42, 141.7, 45.4, 145.3, 43.5, 141, 42.2], [142, 46, 143.5, 49, 143, 54, 142, 50],
    [95.5, 5.5, 104, -2, 105.7, -5.8, 100, -1], [105.3, -6.5, 114.4, -7.8, 114, -8.6, 106.5, -7.4], [109, 1.5, 116.8, 7, 119, 5, 117.5, 0.5, 116, -4, 110.3, -2.8], [119, -3.3, 119.9, 0.6, 124.8, 1.4, 120.7, 0.4, 123, -0.9, 121.5, -2, 122.6, -5, 120.5, -5.5],
    [131, -0.8, 135, -3.3, 141, -2.6, 147.5, -6, 150.7, -10.5, 146, -8.5, 143, -9.2, 138.5, -8.3, 138, -5.5, 133, -4], [120.3, 16, 121, 18.5, 122.3, 18.3, 121.6, 14.3, 124, 12.6, 120.7, 13.8], [122, 7, 125.3, 9.7, 126.5, 7.5, 125.5, 5.8], [79.8, 8.5, 80.3, 9.7, 81.8, 7.3, 80.4, 6],
    [172.8, -34.5, 178.5, -37.8, 175.5, -41.5, 173.8, -39.2, 174.7, -37], [172.8, -40.6, 174.2, -41.7, 170.5, -46, 166.7, -45.9, 171, -42.5], [145, -41, 148, -41, 147, -43.5], [-84.8, 22, -80, 23.1, -74.3, 20.2, -77.7, 19.9], [-74, 19.8, -68.5, 18.6, -74.3, 18.3],
    [-62, 66.5, -68, 62.7, -78, 64.5, -73, 67.5, -88, 71, -81, 73.7, -72, 71.5], [-117, 69.5, -105, 69, -106, 73, -125, 75, -125, 72], [-90, 76.5, -80, 76.2, -64, 82.5, -75, 83, -92, 81], [-59, 47.7, -53, 47, -55.7, 51.5], [11, 79.5, 16, 76.7, 27, 80], [52, 71.5, 57, 70.7, 68, 76.8, 58, 75],
  ];
  const pairs = (list) => Array.from({ length: list.length / 2 }, (_, i) => [list[2 * i], list[2 * i + 1]]);
  /** An outline with a point at least every [step] degrees, so that its sides bend as the map does. */
  const fine = (outline, step = 4) => outline.flatMap(([x, y], i) => {
    const [u, v] = outline[(i + 1) % outline.length], n = Math.max(1, Math.ceil(Math.hypot(u - x, v - y) / step));
    return Array.from({ length: n }, (_, k) => [x + (u - x) * k / n, y + (v - y) * k / n]);
  });
  const LANDS = COASTS.map((c) => fine(pairs(c)));
  const closed = (list) => `M${list.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}Z`, open = (list) => closed(list).slice(0, -1);
  const degrees = (lat) => (Math.abs(lat) < 0.5 ? 'the equator' : `${say(Math.abs(lat), 0)}° ${lat > 0 ? 'N' : 'S'}`);

  // ---- On the ball ----
  const vector = ([lon, lat]) => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
  const place = ([x, y, z]) => [Math.atan2(y, x) / RAD, Math.atan2(z, Math.hypot(x, y)) / RAD];
  const apart = (a, b) => { const p = vector(a), q = vector(b); return Math.acos(limit(p[0] * q[0] + p[1] * q[1] + p[2] * q[2], -1, 1)) / RAD; };
  /** The point [far] degrees from [from], in the direction [way] (0 is north, 90 east). */
  function toward([lon, lat], way, far) {
    const p = lat * RAD, d = far * RAD, b = way * RAD, up = Math.asin(Math.sin(p) * Math.cos(d) + Math.cos(p) * Math.sin(d) * Math.cos(b));
    return [lon + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p), Math.cos(d) - Math.sin(p) * Math.sin(up)) / RAD, up / RAD];
  }
  const bearing = ([a, p], [b, q]) => Math.atan2(Math.sin((b - a) * RAD) * Math.cos(q * RAD), Math.cos(p * RAD) * Math.sin(q * RAD) - Math.sin(p * RAD) * Math.cos(q * RAD) * Math.cos((b - a) * RAD)) / RAD;
  /** The shortest way from a to b: the point at the part [t] of it. */
  const between = (a, b, t) => { const w = apart(a, b) * RAD, p = vector(a), q = vector(b); return place(p.map((v, i) => (v * Math.sin((1 - t) * w) + q[i] * Math.sin(t * w)) / Math.sin(w))); };
  const circle = (at, r) => Array.from({ length: 36 }, (_, k) => toward(at, k * 10, r));
  /** A globe of radius [r] at [x], [y], seen from far away with [middle] in its middle: at(point) gives its place, and how near it is. */
  function globe(x, y, r, middle) {
    const [a, b] = [middle[0] * RAD, middle[1] * RAD];
    return (p) => {
      const [u, v, w] = vector(p), front = u * Math.cos(a) + v * Math.sin(a), side = v * Math.cos(a) - u * Math.sin(a);
      return [x + r * side, y - r * (w * Math.cos(b) - front * Math.sin(b)), front * Math.cos(b) + w * Math.sin(b)];
    };
  }
  /** The lands on such a globe. What is behind is pushed to the edge. */
  const faces = (at, x, y, r) => LANDS.map((land) => {
    const all = land.map(at);
    if (all.every((p) => p[2] < 0)) return '';
    return closed(all.map(([u, v, near]) => { if (near >= 0) return [u, v]; const l = Math.hypot(u - x, v - y) || 1; return [x + (u - x) / l * r, y + (v - y) / l * r]; }));
  }).join('');
  /** A rectangle of sea with rounded corners, and a group for the map, cut off at its edges. */
  function sea(svg, x, y, width, height, round = 10) {
    const id = `map${sea.count = (sea.count ?? 0) + 1}${options.show}`, cut = svg.add('clipPath', { id }), shape = { x, y, width, height, rx: round };
    const edge = cut.appendChild(svg.add('rect', shape)), water = svg.add('rect', { ...shape, class: 'a area plain', style: 'fill-opacity:.22' });
    return { inside: svg.group({ 'clip-path': `url(#${id})` }), size: (s) => { svg.set(edge, s); svg.set(water, s); } };
  }
  const EARTH = 'fill-opacity:.55';

  return { peel, mercator, sizes, route, lamp }[options.show]();

  // ==== 1. You can't peel an orange flat ====
  function peel() {
    const W = 360, H = 232, X = 180, Y = 116, ROUND = 92, FLAT = 54, WIDE = 15, TALL = 10, CUTS = [1, 3, 6, 12];
    let cuts = 1, flat = 0.3; // cuts: the place in CUTS. flat: 0 is the round skin, 1 the flat one
    const pieces = () => CUTS[cuts];

    // The skin in small pieces, each with the land that lies on it.
    const trim = (list, side, at, keepLess) => list.flatMap((p, i) => {
      const q = list[(i + 1) % list.length], a = keepLess ? p[side] <= at : p[side] >= at, b = keepLess ? q[side] <= at : q[side] >= at, t = (at - p[side]) / (q[side] - p[side]);
      return [...(a ? [p] : []), ...(a !== b ? [[p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]] : [])];
    });
    const outlines = COASTS.flatMap((c) => { const list = pairs(c); return list.some(([x]) => x > 180) ? [list, list.map(([x, y]) => [x - 360, y])] : [list]; });
    const bits = [];
    for (let lon = -180; lon < 180; lon += WIDE) {
      for (let lat = -90; lat < 90; lat += TALL) {
        const lands = outlines.map((o) => trim(trim(trim(trim(o, 0, lon, false), 0, lon + WIDE, true), 1, lat, false), 1, lat + TALL, true)).filter((l) => l.length > 2).map((l) => fine(l, 5));
        bits.push({ lon, lat, lands, frame: fine([[lon, lat], [lon + WIDE, lat], [lon + WIDE, lat + TALL], [lon, lat + TALL]], 5) });
      }
    }

    /**
     * A point of the skin in space, in radii: x to the right, y up, z toward us. Each piece keeps its middle line, and bends less and less: [bend] is 1 on
     * the globe and 0 on the table. Then every distance along the middle line and along each parallel is right, and only the edges of the piece are too long.
     */
    function skin([lon, lat], middle, bend) {
      const k = Math.max(bend, 1e-4), d = (lon - middle) * RAD, p = lat * RAD, a = k * middle * RAD, c = Math.cos(p);
      const east = c * Math.sin(k * d) / k, north = Math.sin(k * p) / k, out = (Math.cos(k * p) - 1) / k - c * (1 - Math.cos(k * d)) / k;
      return [Math.sin(a) / k + east * Math.cos(a) + out * Math.sin(a), north, (Math.cos(a) - 1) / k - east * Math.sin(a) + out * Math.cos(a)];
    }
    /** How long an edge of a piece is, for 1 on the globe. */
    function edge() {
      const half = 180 / pieces(), list = Array.from({ length: 61 }, (_, i) => skin([half, -90 + i * 3], 0, 1 - flat));
      return list.slice(1).reduce((n, p, i) => n + Math.hypot(...p.map((v, j) => v - list[i][j])), 0) / Math.PI;
    }

    const g = stage.canvas(W, H, 'The skin of a globe with its coasts, cut into pieces and laid flat');
    const handle = () => [284 + flat * 62, Y];
    function draw() {
      g.clear();
      const size = ROUND + (FLAT - ROUND) * flat, part = 360 / pieces(), bend = 1 - flat;
      const mix = (name, share) => `color-mix(in srgb, ${stage.color(name)} ${share}%, ${stage.color('card')})`;
      const [water, ground, back, net, red] = [mix('a', 42), mix('d', 82), mix('b', 45), mix('a', 62), stage.color('c')];
      const all = bits.map((bit) => {
        const middle = -180 + (Math.floor((bit.lon + 180) / part) + 0.5) * part, at = (p) => { const [x, y, z] = skin(p, middle, bend); return [X + x * size, Y - y * size, z]; };
        const shape = bit.frame.map(at);
        let turn = 0;
        shape.forEach(([x, y], i) => { const [u, v] = shape[(i + 1) % shape.length]; turn += x * v - u * y; });
        return { bit, at, shape, front: turn < 0, far: at([bit.lon + WIDE / 2, bit.lat + TALL / 2])[2], first: (bit.lon + 180) % part === 0, last: (bit.lon + 180 + WIDE) % part === 0 };
      }).sort((a, b) => a.far - b.far);
      const line = (list) => { g.beginPath(); list.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
      for (const { bit, at, shape, front, first, last } of all) {
        g.fillStyle = g.strokeStyle = front ? water : back;
        g.lineWidth = 0.7;
        line(shape);
        g.closePath();
        g.fill();
        g.stroke();
        if (front) { g.fillStyle = ground; for (const land of bit.lands) { line(land.map(at)); g.fill(); } }
        // The net of latitudes and longitudes shows how the skin is bent.
        g.strokeStyle = net;
        g.lineWidth = 0.6;
        line(shape);
        g.stroke();
        g.strokeStyle = red;
        g.lineWidth = 1.6;
        for (const lon of [...(first ? [bit.lon] : []), ...(last ? [bit.lon + WIDE] : [])]) { line([0, 0.5, 1].map((t) => at([lon, bit.lat + t * TALL]))); g.stroke(); }
      }
      const [x, y] = handle();
      g.fillStyle = g.strokeStyle = stage.color('e');
      g.lineWidth = 1.5;
      g.globalAlpha = 0.5;
      g.beginPath(); g.arc(x, y, 14, 0, TAU); g.stroke();
      g.globalAlpha = 1;
      g.beginPath(); g.arc(x, y, 8, 0, TAU); g.fill();
      g.strokeStyle = stage.color('card');
      g.lineWidth = 3;
      g.stroke();
    }
    stage.drawn(draw);
    stage.numbers(() => (edge() < 1.005 ? 'The [c:edges] are as long as on the globe' : `The [c:edges] are **${say(edge(), 2)}** times as long as on the globe`));
    stage.handle({
      at: handle, way: 'sideways',
      to: (x) => { flat = limit((x - 284) / 62, 0, 1); if (flat > 0.97) flat = 1; if (flat < 0.03) flat = 0; },
      axes: [{ label: 'How flat the skin lies', min: 0, max: 1, step: 0.05, get: () => flat, set: (v) => { flat = v; }, say: (v) => `${say(v * 100, 0)}% flat` }],
    });
    stage.choice({ label: 'Cuts from pole to pole', options: ['1 cut', '3', '6', '12 cuts'], get: () => cuts, set: (i) => { cuts = i; } });
    const go = (n) => () => { [cuts, flat] = [n, 1]; stage.update(); };
    return { checks: { table: () => flat === 1, many: () => flat === 1 && cuts === 3, one: () => flat === 1 && cuts === 0 }, solve: { table: () => { flat = 1; stage.update(); }, many: go(3), one: go(0) } };
  }

  // ==== 2. Right angles, wrong sizes ====
  function mercator() {
    const S = 180 / Math.PI, TOP = 84, H = 238, GX = 52, GY = 287, GR = 41;
    const up = (lat) => Math.log(Math.tan(Math.PI / 4 + limit(lat, -89, 88.5) * RAD / 2)), flat = ([lon, lat]) => [180 + lon, (up(TOP) - up(lat)) * S];
    const lat = (y) => (2 * Math.atan(Math.exp(up(TOP) - y / S)) - Math.PI / 2) / RAD;
    const SHAPES = [{ outline: fine(pairs(GREENLAND)), home: [-42, 72], most: 72 }, { outline: fine(pairs(AFRICA)), home: [18, 2], most: 46 }].map((s) => ({ ...s, rays: s.outline.map((p) => [bearing(s.home, p), apart(s.home, p)]) }));
    let kind = 0, at = [...SHAPES[0].home];
    const moved = () => SHAPES[kind].rays.map(([way, far]) => toward(at, way, far)), times = () => 1 / Math.cos(at[1] * RAD);

    const HOLD = 34; // the handle hangs below the outline, so that a small one isn't hidden by it
    const svg = stage.svg(360, 330, 'A world map in Mercator\'s projection with an outline that can be moved, and a globe with the same outline');
    const map = sea(svg, 0, 0, 360, H);
    map.inside.add('path', { class: 'd solid plain', style: EARTH, d: LANDS.flatMap((l) => [l, ...(l.some(([x]) => x > 180) ? [l.map(([x, y]) => [x - 360, y])] : [])]).map((l) => closed(l.map(flat))).join('') });
    for (const v of [60, 30, 0, -30]) { const y = flat([0, v])[1]; map.inside.add('line', { x1: 0, x2: 360, y1: y, y2: y, class: v ? 'f dashed' : 'f', style: 'stroke-width:1' }); svg.add('text', { x: 354, y: y - 4, class: 'end' }, v ? `${Math.abs(v)}° ${v > 0 ? 'N' : 'S'}` : 'equator'); }
    const shape = map.inside.add('path', { class: 'c area bold' }), stem = svg.add('path', { class: 'c bold' });
    svg.add('circle', { cx: GX, cy: GY, r: GR, class: 'a area plain', style: 'fill-opacity:.22' });
    const ground = svg.add('path', { class: 'd solid plain', style: EARTH }), same = svg.add('path', { class: 'c area bold' });
    svg.add('circle', { cx: GX, cy: GY, r: GR, class: 'f' });
    svg.add('text', { x: 112, y: 278 }, 'On the globe');
    svg.add('text', { x: 112, y: 296 }, 'it keeps its size.');
    const grip = svg.add('circle', { r: 8, class: 'c grip' }), halo = svg.add('circle', { r: 14, class: 'c halo' });
    // How far 1000 km are on the map at this latitude.
    const rule = svg.add('path', { class: 'e bold' }), km = svg.add('text', { class: 'e middle', y: 312 }, '1000 km here');

    function draw() {
      const list = moved(), view = globe(GX, GY, GR, [at[0], at[1] * 0.75]);
      svg.set(shape, { d: [0, 360, -360].map((t) => closed(list.map(([x, y]) => flat([x + t, y])))).join('') });
      svg.set(ground, { d: faces(view, GX, GY, GR) });
      svg.set(same, { d: closed(list.map(view)) });
      const [x, y] = flat(at);
      for (const e of [grip, halo]) svg.set(e, { cx: x, cy: y + HOLD });
      svg.set(stem, { d: `M${x} ${y}V${y + HOLD - 8}` });
      const half = 1000 / KM * times() / 2, mid = 286;
      svg.set(rule, { d: `M${mid - half} 281v10M${mid - half} 286H${mid + half}M${mid + half} 281v10` });
      svg.set(km, { x: mid });
    }
    stage.drawn(draw);
    stage.numbers(() => `Middle: ${degrees(at[1]).replace('the ', '')} | lengths × ${say(times(), 1)} | areas × ${say(times() ** 2, 1)}`);
    const keep = (lon, v) => { const most = SHAPES[kind].most; at = [limit(lon, -170, 170), limit(Math.abs(v) < 2.5 ? 0 : Math.abs(v - 60) < 1.5 ? 60 : v, -30, most)]; };
    stage.handle({
      at: () => [flat(at)[0], flat(at)[1] + HOLD],
      to: (x, y) => keep(x - 180, lat(y - HOLD)),
      axes: [
        { label: 'The outline from west to east', min: -170, max: 170, step: 1, get: () => at[0], set: (v) => { at = [v, at[1]]; }, say: (v) => `${say(v, 0)}° of longitude` },
        { label: 'The outline from south to north', min: -30, max: 72, step: 1, get: () => at[1], set: (v) => { at = [at[0], Math.min(v, SHAPES[kind].most)]; }, say: degrees },
      ],
    });
    const go = (i) => { if (i !== kind) { kind = i; at = [...SHAPES[i].home]; } };
    stage.choice({ label: 'The outline', options: ['Greenland', 'Africa'], get: () => kind, set: go });
    const reach = (i, to) => () => { go(i); at = to; stage.update(); };
    return {
      checks: { equator: () => kind === 0 && Math.abs(at[1]) < 3, double: () => kind === 0 && Math.abs(at[1] - 60) < 0.6, africa: () => kind === 1 && at[1] >= 44 },
      solve: { equator: reach(0, [21, 0]), double: reach(0, [60, 60]), africa: reach(1, [30, 46]) },
    };
  }

  // ==== 3. Right sizes, bent shapes ====
  function sizes() {
    const X = 180, Y = 131, S = 54, R = 8;
    let round0 = 45; // the latitude at which shapes are right
    const wide = (v) => TAU * Math.cos(v * RAD) * S, high = (v) => 2 / Math.cos(v * RAD) * S;
    const flat = ([lon, lat]) => [X + lon / 360 * wide(round0), Y - Math.sin(lat * RAD) * high(round0) / 2];
    /** How many times as high as wide a small circle is at this latitude. */
    const shape = (lat) => (Math.cos(lat * RAD) / Math.cos(round0 * RAD)) ** 2;
    const isRound = (lat) => Math.abs(round0 - Math.abs(lat)) < 1.5;
    const corner = (v = round0) => [X + wide(v) / 2, Y - high(v) / 2];

    const svg = stage.svg(360, 262, 'A world map in which all sizes are right, with equally large circles on it. Its corner can be pulled');
    const map = sea(svg, 0, 0, 360, 262, 4), ground = map.inside.add('path', { class: 'd solid plain', style: EARTH });
    const ROWS = [60, 30, 0, -30, -60], SPOTS = ROWS.flatMap((lat) => [-120, -60, 0, 60, 120].map((lon) => ({ lat, lon })));
    const rings = SPOTS.map((s) => ({ ...s, e: map.inside.add('ellipse') })), names = [60, 30, 0].map((lat) => ({ lat, e: svg.add('text') }));
    const grip = svg.add('circle', { r: 8, class: 'e grip' }), halo = svg.add('circle', { r: 14, class: 'e halo' });
    function draw() {
      const [x, y] = corner();
      map.size({ x: 2 * X - x, y, width: wide(round0), height: high(round0) });
      svg.set(ground, { d: LANDS.flatMap((l) => [l, ...(l.some(([u]) => u > 180) ? [l.map(([u, v]) => [u - 360, v])] : [])]).map((l) => closed(l.map(flat))).join('') });
      // What the map does to a very small circle at this place, drawn larger: as wide as it pulls, and as high as it presses.
      const c = (lat) => Math.cos(lat * RAD), part = R * RAD * S;
      for (const { lat, lon, e } of rings) svg.set(e, { cx: flat([lon, lat])[0], cy: flat([lon, lat])[1], rx: part * c(round0) / c(lat), ry: part * c(lat) / c(round0), class: isRound(lat) ? 'b area heavy' : 'c area' });
      // The name of a row goes beside the map when there is room, and else it is left out.
      for (const { lat, e } of names) { const room = 2 * X - x > 52; svg.show(e, room); svg.set(e, { x: 2 * X - x - 6, y: flat([0, lat])[1] + 4, class: isRound(lat) ? 'b strong end' : 'end' }, lat ? `${lat}° N` : '0°'); }
      for (const e of [grip, halo]) svg.set(e, { cx: x, cy: y });
    }
    stage.drawn(draw);
    stage.numbers(() => (shape(0) < 1.05 ? `Round on the **equator** | at 60°: ${say(1 / shape(60), 1)} times as wide as high` : `Round at **${say(round0, 0)}°** | on the equator: ${say(shape(0), 1)} times as high as wide`));
    stage.handle({
      at: () => corner(),
      to: (x, y) => { let least = Infinity; for (let v = 0; v <= 64; v++) { const [u, w] = corner(v), d = Math.hypot(u - x, w - y); if (d < least) [round0, least] = [v, d]; } for (const v of [30, 60]) if (Math.abs(round0 - v) <= 1) round0 = v; },
      axes: [{ label: 'The corner of the map: where circles are round', min: 0, max: 64, step: 1, get: () => round0, set: (v) => { round0 = v; }, say: (v) => `at ${say(v, 0)} degrees` }],
    });
    const go = (v) => () => { round0 = v; stage.update(); };
    return { checks: { equator: () => round0 <= 1, far: () => isRound(60), middle: () => isRound(30) }, solve: { equator: go(0), far: go(60), middle: go(30) } };
  }

  // ==== 4. Why planes fly a curve ====
  function route() {
    const TOP = 84, H = 146, GX = 180, GY = 240, GR = 84;
    const WAYS = [{ a: [-3.7, 40.4], b: [116.4, 39.9], names: ['Madrid', 'Beijing'], start: 0 }, { a: [18.4, -33.9], b: [115.9, -32], names: ['Cape Town', 'Perth'], start: 0 }, { a: [-78.5, -0.2], b: [36.8, -1.3], names: ['Quito', 'Nairobi'], start: 32 }];
    let now = 0, off = 0; // off: how far north of the straight line the middle of the way is, in degrees
    const way = () => WAYS[now], flat = ([lon, lat]) => [180 + lon, TOP - lat];
    /** The latitude of the shortest way at the longitude lon. */
    const best = ({ a, b }, lon) => Math.atan((Math.tan(a[1] * RAD) * Math.sin((b[0] - lon) * RAD) + Math.tan(b[1] * RAD) * Math.sin((lon - a[0]) * RAD)) / Math.sin((b[0] - a[0]) * RAD)) / RAD;
    for (const w of WAYS) { w.middle = (w.a[0] + w.b[0]) / 2; w.straight = (w.a[1] + w.b[1]) / 2; w.bow = best(w, w.middle) - w.straight; w.view = [w.middle, w.straight + w.bow]; }
    /** A way with its middle [off] away from the straight line. It has the form of the shortest way, more bent or less, so that the shortest one is among them. */
    const line = (o = off, w = way()) => Array.from({ length: 41 }, (_, i) => {
      const t = i / 40, lon = w.a[0] + (w.b[0] - w.a[0]) * t, lat = w.a[1] + (w.b[1] - w.a[1]) * t;
      return [lon, lat + o * (Math.abs(w.bow) > 5 ? (best(w, lon) - lat) / w.bow : Math.sin(Math.PI * t))];
    });
    const length = (list) => list.slice(1).reduce((n, p, i) => n + apart(list[i], p), 0) * KM, least = () => length(line(way().bow));
    const grip = () => flat([way().middle, way().straight + off]);

    const svg = stage.svg(360, 328, 'A flat world map with a way between two cities, and below it a globe with the same way');
    const map = sea(svg, 0, 0, 360, H);
    map.inside.add('path', { class: 'd solid plain', style: EARTH, d: LANDS.flatMap((l) => [l, ...(l.some(([x]) => x > 180) ? [l.map(([x, y]) => [x - 360, y])] : [])]).map((l) => closed(l.map(flat))).join('') });
    svg.add('circle', { cx: GX, cy: GY, r: GR, class: 'a area plain', style: 'fill-opacity:.22' });
    const ground = svg.add('path', { class: 'd solid plain', style: EARTH });
    svg.add('circle', { cx: GX, cy: GY, r: GR, class: 'f' });
    const gray = [0, 1].map(() => svg.add('path', { class: 'f dashed bold' })), red = [0, 1].map(() => svg.add('path', { class: 'c heavy' }));
    const ends = [0, 1, 2, 3].map(() => svg.add('circle', { r: 4, class: 'b dot' })), names = [0, 1].map((i) => svg.add('text', { class: `strong ${i ? '' : 'end'}` }));
    const knob = svg.add('circle', { r: 8, class: 'c grip' }), halo = svg.add('circle', { r: 14, class: 'c halo' });
    function draw() {
      const w = way(), view = globe(GX, GY, GR, w.view), list = line();
      svg.set(ground, { d: faces(view, GX, GY, GR) });
      svg.set(gray[0], { d: open(line(0).map(flat)) });
      svg.set(gray[1], { d: open(line(0).map(view)) });
      svg.set(red[0], { d: open(list.map(flat)) });
      svg.set(red[1], { d: open(list.map(view)) });
      [flat(w.a), flat(w.b), view(w.a), view(w.b)].forEach(([x, y], i) => svg.set(ends[i], { cx: x, cy: y }));
      [w.a, w.b].forEach((p, i) => { const [x, y] = flat(p); svg.set(names[i], { x: x + (i ? 8 : -8), y: y + (now === 1 ? -6 : 18) }, w.names[i]); });
      const [x, y] = grip();
      for (const e of [knob, halo]) svg.set(e, { cx: x, cy: y });
    }
    stage.drawn(draw);
    const km = (v) => say(Math.round(v / 10) * 10, 0).replace(/^(\d\d)(\d{3})$/, '$1\u00a0$2'); // as the texts write it: 9220, but 10 210
    stage.numbers(() => `[c:Your way] ≈ **${km(length(line()))} km** | straight on the map ≈ ${km(length(line(0)))} km`);
    const keep = (v) => { const w = way(); off = limit(v, Math.max(-40, -56 - w.straight), Math.min(40, 76 - w.straight)); if (Math.abs(off - w.bow) < 1.6) off = w.bow; };
    stage.handle({
      at: grip, way: 'upright',
      to: (x, y) => keep(TOP - y - way().straight),
      axes: [{ label: 'The middle of the way, to the north or the south', min: -40, max: 40, step: 1, get: () => off, set: keep, say: (v) => `${say(Math.abs(v), 0)}° to the ${v < 0 ? 'south' : 'north'} of the straight line` }],
    });
    const go = (i) => { if (i !== now) { now = i; off = WAYS[i].start; } };
    stage.choice({ label: 'From where to where', options: ['North', 'South', 'Equator'], get: () => now, set: go });
    const reach = (i) => () => { go(i); off = WAYS[i].bow; stage.update(); }, done = (i) => () => now === i && length(line()) < least() * 1.0015;
    return { checks: { north: done(0), south: done(1), equator: done(2) }, solve: { north: reach(0), south: reach(1), equator: reach(2) } };
  }

  // ==== 5. Which map for what? ====
  function lamp() {
    const X = 78, Y = 118, R = 41, PAPER = Y - R, MX = 262, MY = 128, MR = 94, EDGE = 60; // the map reaches EDGE degrees down from the pole
    let far = 0.45; // how far below the center the lamp is, in radii of the globe
    /** How far from the middle of the paper the shadow of a point falls that is [down] degrees from the pole, in radii. */
    const out = (down) => (1 + far) * Math.sin(down * RAD) / (far + Math.cos(down * RAD));
    const flat = ([lon, lat]) => { const r = out(90 - lat) / out(EDGE) * MR, a = lon * RAD; return [MX + r * Math.sin(a), MY + r * Math.cos(a)]; };
    /** How many times as long toward the edge as across a small circle is that lies [down] degrees from the pole. */
    const stretch = (down) => { const h = 0.01; return (out(down + h) - out(down - h)) / (2 * h * RAD) / (out(down) / Math.sin(down * RAD)); };
    // Down to NEAR radii the lamp stands where it is drawn. Pulled further it is FAR away, and is drawn nearer than that.
    const NEAR = 2.25, FAR = 50, at = () => [X, Y + (far > NEAR ? 2.6 : far) * R];
    const START = [-100, 42], END = [20, 42];
    /** How far the middle of the shortest way is from the straight line on the map, for a length of 1 between its ends. */
    const bow = () => { const [a, b, m] = [START, END, between(START, END, 0.5)].map(flat), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return Math.abs((b[0] - a[0]) * (m[1] - a[1]) - (b[1] - a[1]) * (m[0] - a[0])) / l / l; };

    const svg = stage.svg(360, 246, 'A globe of glass with a lamp under a sheet of paper, and the map that its light draws on the paper');
    svg.add('circle', { cx: X, cy: Y, r: R, class: 'a area' });
    svg.add('line', { x1: X, x2: X, y1: Y - R, y2: Y + R, class: 'f dashed', style: 'stroke-width:1' });
    svg.add('line', { x1: 3, x2: 154, y1: PAPER, y2: PAPER, class: 'e heavy' });
    svg.add('text', { x: 4, y: PAPER - 10, class: 'e' }, 'paper');
    const rays = [-60, -45, -30, -15, 15, 30, 45, 60].map((down) => ({ down, e: svg.add('path', { class: 'b' }), dot: svg.add('circle', { r: 2.5, class: 'b solid plain' }), hit: svg.add('circle', { r: 2.5, class: 'e solid plain' }) }));
    const bulb = svg.add('circle', { r: 8, class: 'b grip' }), halo = svg.add('circle', { r: 14, class: 'b halo' }), away = svg.add('text', { x: X + 42, y: Y + 2.6 * R + 5, class: 'b' }, 'far away');
    const id = 'lampmap', cut = svg.add('clipPath', { id });
    cut.append(svg.add('circle', { cx: MX, cy: MY, r: MR }));
    svg.add('circle', { cx: MX, cy: MY, r: MR, class: 'a area plain', style: 'fill-opacity:.22' });
    const map = svg.group({ 'clip-path': `url(#${id})` }), ground = map.add('path', { class: 'd solid plain', style: EARTH });
    for (let k = 0; k < 12; k++) map.add('line', { x1: MX, y1: MY, x2: MX + MR * Math.sin(k * 30 * RAD), y2: MY + MR * Math.cos(k * 30 * RAD), class: 'f', style: 'stroke-width:1;stroke-opacity:.5' });
    const nets = [15, 30, 45].map((down) => ({ down, e: map.add('circle', { cx: MX, cy: MY, class: 'f', style: 'stroke-width:1;stroke-opacity:.5' }) }));
    svg.add('circle', { cx: MX, cy: MY, r: MR, class: 'e bold' });
    svg.add('text', { x: MX, y: 20, class: 'e middle' }, 'the map on it');
    const SPOTS = [[70, 47], [140, 47], [-170, 70]].map((p) => circle(p, 9)), spots = SPOTS.map(() => map.add('path', { class: 'c area bold' }));
    const straight = map.add('path', { class: 'f dashed bold' }), ways = map.add('path', { class: 'b heavy' }), tips = [0, 1].map(() => map.add('circle', { r: 4, class: 'b dot' }));
    function draw() {
      const ly = Y + Math.min(far, 400) * R;
      for (const { down, e, dot, hit } of rays) {
        const px = X + R * Math.sin(down * RAD), py = Y - R * Math.cos(down * RAD), hx = X + out(down) * R, low = Math.min(ly, 242), t = (low - PAPER) / (ly - PAPER);
        svg.set(e, { d: `M${hx} ${PAPER}L${hx + (X - hx) * t} ${low}` });
        svg.set(dot, { cx: px, cy: py });
        svg.set(hit, { cx: hx, cy: PAPER });
      }
      const [x, y] = at();
      for (const e of [bulb, halo]) svg.set(e, { cx: x, cy: y });
      svg.show(away, far > NEAR);
      svg.set(ground, { d: LANDS.filter((l) => l.some((p) => p[1] > 25)).map((l) => closed(l.map(([a, b]) => flat([a, Math.max(b, 12)])))).join('') });
      for (const { down, e } of nets) svg.set(e, { r: out(down) / out(EDGE) * MR });
      SPOTS.forEach((s, i) => svg.set(spots[i], { d: closed(s.map(flat)) }));
      svg.set(ways, { d: open(Array.from({ length: 25 }, (_, k) => flat(between(START, END, k / 24)))) });
      svg.set(straight, { d: open([START, END].map(flat)) });
      [START, END].forEach((p, i) => { const [u, v] = flat(p); svg.set(tips[i], { cx: u, cy: v }); });
    }
    stage.drawn(draw);
    stage.numbers(() => {
      const s = stretch(43), b = bow();
      return `[c:Outer circles]: ${Math.abs(s - 1) < 0.015 ? '**round**' : s > 1 ? `pulled long, × ${say(s, 2)}` : `pressed flat, × ${say(s, 2)}`} | [b:shortest way]: ${b < 0.004 ? '**straight**' : 'bent'}`;
    });
    const keep = (v) => { far = limit(v, 0, FAR); if (far < 0.07) far = 0; if (Math.abs(far - 1) < 0.09) far = 1; if (far > NEAR) far = FAR; };
    stage.handle({
      at, way: 'upright',
      to: (x, y) => { const d = (y - Y) / R; keep(d > 2.42 ? FAR : Math.min(d, NEAR)); },
      axes: [{ label: 'How far the lamp is below the center of the globe', min: 0, max: 2.3, step: 0.05, get: () => Math.min(far, 2.3), set: (v) => keep(v > NEAR + 0.01 ? FAR : v), say: () => (far > NEAR ? 'far away' : far === 0 ? 'at the center' : `${say(far, 2)} radii`) }],
    });
    const go = (d) => () => { far = d; stage.update(); };
    return { checks: { straight: () => far === 0, round: () => far === 1, far: () => far === FAR }, solve: { straight: go(0), round: go(1), far: go(FAR) } };
  }
});
