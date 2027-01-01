// A balloon that is pulled up. The higher it is, the more of the ground is seen: first 1 mm is long, then 1 cm, 1 m and 1 km.
visual('primary-measuring-balloon', (stage) => {
  const X0 = 16, WIDE = 276, GROUND = 168, LOW = 272, TOP = 46, MIN = -2.5, MAX = 3.15; // height h: 10 to the power h meters are seen side by side
  const UNITS = [['mm', 0.001, 'c', 'millimeter'], ['cm', 0.01, 'a', 'centimeter'], ['m', 1, 'd', 'meter'], ['km', 1000, 'b', 'kilometer']];
  let h = MIN;
  const scale = () => WIDE / 10 ** h, y = () => LOW - (h - MIN) / (MAX - MIN) * (LOW - TOP); // units of the drawing for a meter; where the balloon is
  const put = (v) => { h = limit(snap(v, 0.05), MIN, MAX); };
  /** What stands on the ground: where it begins, how long and how tall it is in meters, and its parts, [class, path] in a box of 100 by 100 with y up from the ground. */
  const HOUSE = [['f area', 'M8 0V-60H92V0Z'], ['c solid plain', 'M0 -58L50 -100L100 -58Z'], ['b solid plain', 'M22 -44h18v18h-18ZM60 -44h18v18h-18Z']];
  const TREE = [['f solid plain', 'M44 0V-50H56V0Z'], ['d solid plain', 'M50 -100C90 -100 110 -36 62 -32H38C-10 -36 10 -100 50 -100Z']];
  const THINGS = [
    [0.0004, 0.0025, 0.0014, [['solid plain', 'M0 -50a16 24 0 1 0 32 0a16 24 0 1 0 -32 0M32 -52a13 17 0 1 0 26 0a13 17 0 1 0 -26 0M58 -60a15 22 0 1 0 30 0a15 22 0 1 0 -30 0'], ['bold', 'M36 -44L24 0M45 -40L45 0M54 -44L66 0M82 -76L98 -100M84 -70L100 -80']]],
    [0.0036, 0.006, 0.0036, [['c solid plain', 'M0 -14C2 -124 78 -124 82 -14Z'], ['solid plain', 'M78 -16V-62A20 24 0 0 1 100 -30L94 -14Z'], ['solid plain', 'M18 -40a7 11 0 1 0 14 0a7 11 0 1 0 -14 0M34 -72a7 11 0 1 0 14 0a7 11 0 1 0 -14 0M52 -40a7 11 0 1 0 14 0a7 11 0 1 0 -14 0'], ['bold', 'M20 -14V0M42 -14V0M64 -14V0']]],
    [0.013, 0.045, 0.03, [['f solid plain', 'M0 0C20 -16 60 -22 76 -26L82 -62Q94 -74 98 -56L96 -14Q94 0 82 0Z'], ['b solid plain', 'M12 -50a30 42 0 1 0 60 0a30 42 0 1 0 -60 0'], ['bold', 'M42 -50a8 11 0 1 1 8 12a16 20 0 1 1 10 -24M86 -62L84 -92M94 -62L98 -92']]],
    [0.09, 0.66, 0.4, [['e solid plain', 'M22 -14C14 -60 40 -66 70 -62L74 -92L82 -84H90L98 -94V-64Q98 -48 84 -46L80 0H72L68 -26H36L32 0H24Z'], ['e bold', 'M25 -42C4 -40 10 -84 2 -92']]],
    [1.25, 0.5, 1.3, [['f solid plain', 'M28 0V-44H46V0ZM54 0V-44H72V0Z'], ['a solid plain', 'M22 -40V-68Q22 -74 32 -74H68Q78 -74 78 -68V-40Z'], ['b solid plain', 'M28 -87a22 13 0 1 0 44 0a22 13 0 1 0 -44 0'], ['a heavy', 'M24 -70L4 -46M76 -70L96 -46']]],
    [2.6, 11, 3, [['b solid plain', 'M0 -14V-90Q0 -100 4 -100H94Q100 -100 100 -80V-14Z'], ['a solid plain', 'M5 -86h15v34h-15ZM24 -86h15v34h-15ZM43 -86h15v34h-15ZM62 -86h15v34h-15ZM82 -86h14v40h-14Z'], ['solid plain', 'M14 -14a6 14 0 0 1 12 0a6 14 0 0 1 -12 0M72 -14a6 14 0 0 1 12 0a6 14 0 0 1 -12 0']]],
    [16, 7, 9, TREE], [26, 12, 9, HOUSE], [42, 8, 11, TREE], [53, 12, 9, HOUSE], [68, 14, 10, HOUSE], [88, 9, 12, TREE], [102, 14, 10, HOUSE], [124, 12, 9, HOUSE], [142, 10, 13, TREE],
    [230, 820, 190, [['d area plain', 'M0 0C20 -10 26 -100 46 -100S66 -40 76 -44S92 -6 100 0Z']]],
  ];

  const svg = stage.svg(360, 300, 'The ground seen from a balloon, and how long a millimeter, a centimeter, a meter and a kilometer are in this picture');
  const cut = svg.add('clipPath', { id: 'balloon-cut' });
  cut.append(svg.add('rect', { x: 8, y: 8, width: WIDE + 16, height: 168, rx: 12 }));
  const scene = svg.group({ 'clip-path': 'url(#balloon-cut)' });
  scene.add('rect', { x: 8, y: 8, width: WIDE + 16, height: 168, class: 'a area plain', style: 'fill-opacity:.14' });
  const things = THINGS.map(([, , , parts]) => { const g = scene.group(); for (const [c, d] of parts) g.add('path', { d, class: c, style: `vector-effect:non-scaling-stroke${/solid/.test(c) && !/^[a-f] /.test(c) ? ';fill:var(--text)' : /^bold/.test(c) ? ';stroke:var(--text);stroke-width:2' : ''}` }); return g; });
  scene.add('rect', { x: 8, y: GROUND, width: WIDE + 16, height: 10, class: 'd solid plain' });
  const rows = UNITS.map(([, , color], i) => ({ top: 190 + i * 27, bar: svg.add('rect', { class: `${color} area`, rx: 2 }), marks: svg.add('path', { class: color, style: 'stroke-width:1' }), word: svg.add('text', { class: `${color} strong` }) }));
  svg.add('path', { d: `M332 ${LOW + 22}V${TOP}`, class: 'f dashed' });
  const balloon = svg.group();
  balloon.add('path', { d: 'M-15 10L-6 27M15 10L6 27', class: 'f' });
  balloon.add('path', { d: 'M-7 26H7V34H-7Z', class: 'f solid' });
  balloon.add('path', { d: 'M0 -22C26 -22 26 8 7 20H-7C-26 8 -26 -22 0 -22Z', class: 'e solid plain' });
  balloon.add('path', { d: 'M-7 -3L0 -10L7 -3M-7 4L0 11L7 4', style: 'stroke:var(--card);stroke-width:2.5' });

  stage.drawn(() => {
    const k = scale();
    THINGS.forEach(([x, w, tall], i) => {
      svg.show(things[i], w * k > 2.5 && x * k < WIDE + 20);
      svg.set(things[i].root, { transform: `translate(${round(X0 + x * k, 2)} ${GROUND}) scale(${w * k / 100} ${tall * k / 100})` });
    });
    UNITS.forEach(([name, size, , word], i) => {
      const { top, bar, marks, word: text } = rows[i], long = size * k, all = long <= WIDE + 0.5, seen = long >= 1.2;
      svg.show(bar, seen && long < WIDE * 30);
      svg.set(bar, { x: X0, y: top, width: Math.min(long, WIDE + 8), height: 17 });
      // The next smaller unit as lines on the bar, where there is room for them.
      const small = i ? UNITS[i - 1][1] * k : 0;
      let d = '';
      if (small >= 2.3 && seen && long < WIDE * 30) for (let n = 1; n * small < Math.min(long, WIDE + 8) - 0.5; n++) d += `M${round(X0 + n * small, 2)} ${top + (n % 10 ? 9 : 4)}V${top + 17}`;
      svg.set(marks, { d });
      const inside = long > 130;
      svg.set(text, { x: X0 + (!seen || !(long < WIDE * 30) ? 0 : inside ? 8 : long + 7), y: top + 13 }, !seen ? `1 ${name}: too small to see` : all ? `1 ${inside ? word : name}` : long < WIDE * 30 ? `1 ${word} is longer` : `1 ${name}: much longer than this`);
    });
    svg.set(balloon.root, { transform: `translate(332 ${round(y(), 1)})` });
  });
  stage.handle({
    at: () => [332, y()], to: (_, to) => put(MIN + (LOW - to) / (LOW - TOP) * (MAX - MIN)), way: 'upright',
    axes: [{ label: 'How high the balloon is', min: MIN, max: MAX, step: 0.05, get: () => h, set: put, say: () => { const u = UNITS.filter((one) => 10 ** h >= one[1] * 0.999).at(-1); return `${round(10 ** h / u[1], 1)} ${u[3]}s fit in the picture`; } }],
  });
  const set = (v) => () => { put(v); stage.update(); };
  return { checks: { cm: () => h >= -2, m: () => h >= 0, km: () => h >= 3 }, solve: { cm: set(-1.95), m: set(0.05), km: set(3.05) } };
});
