// A map of a sound: time to the right, frequency up. The finger sets how long a piece is looked at each time. Long pieces part two tones, short ones two clicks.
visual('engineering-spectrum-map', (stage) => {
  const LONG = 300, TONES = [200, 260], CLICKS = [125, 175], LOUD = 12, FROM = 80, TO = 480; // ms, Hz, ms, the area of a click in ms, Hz
  let piece = 24; // ms

  const svg = stage.svg(360, 324, 'Above a sound with two tones and two clicks, and the window that is moved over it. Below, the map of its frequencies over time');
  const X = (t) => 42 + t * 1.02, Y = (f) => 288 - (f - FROM) * 0.45, MID = 150, H = 180;
  const wave = (t) => 15 * (Math.cos(TAU * TONES[0] * t / 1000) + Math.cos(TAU * TONES[1] * t / 1000));
  const hump = svg.add('path', { class: 'b area bold' });
  svg.add('path', { d: Array.from({ length: 901 }, (_, k) => `${k ? 'L' : 'M'}${round(X(k / 3), 1)} ${round(44 - wave(k / 3), 1)}`).join(''), class: 'a' });
  svg.add('path', { d: CLICKS.map((t) => `M${X(t)} 6V82`).join(''), class: 'c bold' });
  const rail = svg.add('path', { class: 'b bold' }), grips = [svg.add('circle', { r: 14, cy: 88, class: 'b halo' }), svg.add('circle', { r: 8, cy: 88, class: 'b grip' })];
  for (const f of [100, 200, 300, 400]) svg.add('text', { x: 36, y: Y(f) + 4, class: 'end' }, f);
  svg.add('text', { x: 36, y: Y(460) + 4, class: 'end' }, 'Hz');
  for (const t of [0, 100, 200, 300]) svg.add('text', { x: X(t) - (t === 300 ? 8 : 0), y: 306, class: 'middle' }, t === 300 ? '300 ms' : t);
  // The transform of the piece around each time, worked out on paper for a Hann window: times in ms, frequencies in kHz.
  const painted = () => stage.shader({
    x: X(0), y: Y(TO), width: LONG * 1.02, height: H, values: { piece, card: 'card', ink: 'e' },
    code: `
const float TAU = 6.2831853;
float sinc(float x) { x *= TAU / 2.; return abs(x) < 1e-3 ? 1. : sin(x) / x; }
float W(float f) { float x = f * piece; return sinc(x) + .5 * (sinc(x - 1.) + sinc(x + 1.)); }
vec2 turn(float a) { return vec2(cos(a), sin(a)); }
vec2 tone(float t, float f, float own) { return .5 * (W(f - own) * turn(TAU * own * t) + W(f + own) * turn(-TAU * own * t)); }
vec2 click(float t, float f, float at) { float d = at - t; return abs(d) < piece / 2. ? ${LOUD}.0 * (1. + cos(TAU * d / piece)) / piece * turn(-TAU * f * d) : vec2(0.); }
vec3 color(vec2 p) {
  float t = p.x / 1.02, f = (${TO}. - p.y / .45) / 1000.;
  float s = length(tone(t, f, ${TONES[0] / 1000}) + tone(t, f, ${TONES[1] / 1000}) + click(t, f, ${CLICKS[0]}.) + click(t, f, ${CLICKS[1]}.));
  return mix(card, ink, clamp(1. + log(max(s, 1e-4) / .7) / log(16.), 0., 1.));
}`,
  });
  /** Where there is no WebGL2: the same calculation in JavaScript, in cells of 3 units, as an image. */
  function cells() {
    const WIDE = 102, TALL = 60, canvas = Object.assign(document.createElement('canvas'), { width: WIDE, height: TALL }), g = canvas.getContext('2d');
    const image = svg.add('image', { x: X(0), y: Y(TO), width: LONG * 1.02, height: H, preserveAspectRatio: 'none' });
    const sinc = (x) => (Math.abs(x) < 1e-6 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x)), W = (f) => { const x = f * piece; return sinc(x) + 0.5 * (sinc(x - 1) + sinc(x + 1)); };
    return { set() {
      g.clearRect(0, 0, WIDE, TALL);
      g.fillStyle = stage.color('e');
      for (let j = 0; j < TALL; j++) {
        const f = (TO - (j + 0.5) / TALL * (TO - FROM)) / 1000, sides = TONES.map((v) => [W(f - v / 1000) / 2, W(f + v / 1000) / 2, TAU * v / 1000]);
        for (let i = 0; i < WIDE; i++) {
          const t = (i + 0.5) / WIDE * LONG;
          let x = 0, y = 0;
          for (const [p, q, w] of sides) { x += (p + q) * Math.cos(w * t); y += (p - q) * Math.sin(w * t); }
          for (const at of CLICKS) { const d = at - t; if (Math.abs(d) < piece / 2) { const s = LOUD * (1 + Math.cos(TAU * d / piece)) / piece; x += s * Math.cos(TAU * f * d); y -= s * Math.sin(TAU * f * d); } }
          g.globalAlpha = limit(1 + Math.log(Math.max(Math.hypot(x, y), 1e-4) / 0.7) / Math.log(16), 0, 1);
          g.fillRect(i, j, 1, 1);
        }
      }
      svg.set(image, { href: canvas.toDataURL() });
    } };
  }
  const probe = document.createElement('canvas').getContext('webgl2'), map = probe ? painted() : cells();
  probe?.getExtension('WEBGL_lose_context')?.loseContext(); // a page has only a few of these
  svg.add('rect', { x: X(0), y: Y(TO), width: LONG * 1.02, height: H, class: 'grid' });

  stage.drawn(() => {
    const l = X(MID - piece / 2), r = X(MID + piece / 2);
    svg.set(hump, { d: `M${l} 74${Array.from({ length: 41 }, (_, k) => `L${round(l + (r - l) * k / 40, 1)} ${round(74 - 31 * (1 - Math.cos(TAU * k / 40)), 1)}`).join('')}Z` });
    svg.set(rail, { d: `M${l} 88H${r}M${l} 82v12` });
    for (const g of grips) svg.set(g, { cx: r });
    map.set({ piece });
  });
  stage.numbers(() => `[b:Window] = ${piece} ms | 1 over window ≈ ${say(1000 / piece, 0)} Hz`);
  const set = (v) => { piece = snap(limit(v, 8, 160), 4); };
  stage.handle({ at: () => [X(MID + piece / 2), 88], way: 'sideways', to: (x) => set(((x - 42) / 1.02 - MID) * 2), axes: [{ label: 'Length of the window', min: 8, max: 160, step: 4, get: () => piece, set, say: (v) => `${v} ms` }] });
  const put = (v) => () => { set(v); stage.update(); };
  return {
    checks: { tones: () => !stage.held && piece >= 120, clicks: () => !stage.held && piece <= 16, both: () => !stage.held && piece >= 40 && piece <= 72 },
    solve: { tones: put(140), clicks: put(12), both: put(56) },
  };
});
