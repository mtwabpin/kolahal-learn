// A hormone: a finger pulls a wave of adrenaline along a vessel, past four organs. Each answers in its own way, and only while its receptors are free. A tap on an organ blocks them.
visual('biology-one-messenger', (stage) => {
  const W = 360, H = 318, START = 50, END = 344, TOP = 142, LOW = 180, MID = 161;
  let front = START;
  const ORGANS = [
    { id: 'heart', x: 108, up: true, area: [54, 2, 130, 134] }, { id: 'eye', x: 272, up: true, area: [194, 2, 162, 134] },
    { id: 'stomach', x: 128, up: false, area: [48, 186, 150, 130] }, { id: 'liver', x: 280, up: false, area: [206, 186, 150, 130] },
  ];
  const shut = new Set();

  // ---- Who answers ----

  const answers = (o) => front >= o.x && !shut.has(o.id);
  const blocked = (...ids) => shut.size === ids.length && ids.every((id) => shut.has(id)), through = () => front >= END - 2;

  // ---- The picture ----

  const svg = stage.svg(W, H, 'A vessel with a messenger in it, and a heart, an eye, a stomach and a liver along it');
  // The organs are tapped, so the drawing is a group of buttons and not one picture.
  stage.view.root.setAttribute('role', 'group');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`, WORDS = 'stroke:none;fill:var(--text)';
  const places = svg.group();
  svg.add('path', { d: `M30 ${TOP}H${W}V${LOW}H30Z`, class: 'c plain', style: mix(16) });
  svg.add('path', { d: `M30 ${TOP}H${W}M30 ${LOW}H${W}`, class: 'c', style: 'stroke-width:2.5' });
  // The gland sits on the kidney like a cap.
  svg.add('path', { d: 'M8 158C22 142 46 152 44 176S24 212 12 202S18 184 14 176S0 168 8 158Z', class: 'f', style: mix(30) });
  svg.add('path', { d: 'M4 160C6 140 24 134 42 154C30 148 16 152 4 160Z', class: 'a', style: mix(70) });
  svg.add('text', { x: 4, y: 128, class: 'a' }, 'gland');
  svg.add('text', { x: 4, y: 226 }, 'kidney');
  const wave = svg.group(), organs = svg.group();
  const hex = (into, x, y) => into.add('path', { d: `M${x + 6} ${y}l-3 5.2h-6l-3 -5.2l3 -5.2h6Z`, class: 'b solid', style: 'stroke-width:1' });

  const DRAW = {
    heart(g, on) {
      const k = on ? 1.12 : 1;
      g.add('path', { d: 'M0 26C-34 4 -30 -22 -13 -22C-4 -22 0 -15 0 -12C0 -15 4 -22 13 -22C30 -22 34 4 0 26Z', class: 'c', style: `${mix(on ? 65 : 35)};stroke-width:2.5`, transform: `translate(108 42) scale(${k})` });
      const beats = on ? 5 : 3, each = 92 / beats;
      g.add('path', { d: `M62 88${Array.from({ length: beats }, () => `h${each - 14}l3 -3l3 3l3 -15l3 20l2 -5`).join('')}`, class: 'c', style: 'stroke-width:2' });
      g.add('text', { x: 108, y: 114, class: 'middle', style: WORDS }, on ? '120 a minute' : '70 a minute');
    },
    eye(g, on) {
      g.add('path', { d: 'M222 42Q272 -6 322 42Q272 90 222 42Z', class: 'f', style: `${mix(8)};stroke-width:2.5` });
      g.add('circle', { cx: 272, cy: 42, r: 22, class: 'd', style: mix(50) });
      g.add('circle', { cx: 272, cy: 42, r: on ? 15 : 7, style: 'fill:var(--text);stroke:none' });
      g.add('text', { x: 272, y: 96, class: 'middle', style: WORDS }, on ? 'the pupil is wide' : 'the pupil is small');
    },
    stomach(g, on) {
      g.add('path', { d: 'M112 212C108 234 92 232 90 252C88 278 124 288 146 272C164 258 170 232 156 222C142 212 134 236 126 232C122 228 124 220 124 212Z', class: 'f', style: `${mix(on ? 14 : 34)};stroke-width:2.5` });
      if (!on) for (const [x, y] of [[104, 254], [122, 262], [140, 254]]) g.add('path', { d: `M${x - 7} ${y - 5}q7 -9 14 0m-4 -1l4 1l1 -5`, class: 'f', style: 'stroke-width:2.5' });
      g.add('text', { x: 124, y: 304, class: 'middle', style: WORDS }, on ? 'hardly moves' : 'mixes the food');
    },
    liver(g, on) {
      g.add('path', { d: 'M226 240C226 216 262 210 290 214S346 214 342 234S300 264 272 280S226 272 226 240Z', class: 'f', style: `${mix(34)};stroke-width:2.5` });
      for (let i = 0; i < (on ? 4 : 10); i++) hex(g, 244 + (i % 5) * 16 + (i > 4 ? 6 : 0), 236 + Math.floor(i / 5) * 15);
      if (on) { [[300, 172], [316, 164], [332, 172], [348, 164]].forEach(([x, y]) => hex(g, x, y)); g.add('path', { d: 'M316 210V188m-5 6l5 -6l5 6', class: 'b bold' }); }
      g.add('text', { x: 280, y: 304, class: 'middle', style: WORDS }, on ? 'gives out sugar' : 'stores sugar');
    },
  };
  const toggle = (o) => { if (!shut.delete(o.id)) shut.add(o.id); stage.update(); };
  const buttons = ORGANS.map((o) => {
    const [x, y, width, height] = o.area;
    const b = places.add('rect', { x, y, width, height, rx: 14, class: 'f plain', role: 'button', tabindex: 0, style: `${mix(7)};cursor:pointer` });
    b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(o); } });
    return b;
  });
  stage.tap((x, y) => { const o = ORGANS.find(({ area: [l, t, w, h] }) => x > l && x < l + w && y > t && y < t + h); if (o) toggle(o); });

  const halo = svg.add('circle', { cy: MID, r: 14, class: 'a halo' }), grip = svg.add('circle', { cy: MID, r: 8, class: 'a grip' });
  stage.drawn(() => {
    wave.clear();
    for (let i = 0; i < 44; i++) {
      const x = 42 + (i * 0.618034 % 1) * 312, y = TOP + 7 + (i * 0.754878 % 1) * 24;
      if (x < front) wave.add('path', { d: `M${x} ${y - 4.5}l4 4.5l-4 4.5l-4 -4.5Z`, class: 'a solid plain' });
    }
    organs.clear();
    ORGANS.forEach((o, i) => {
      const on = answers(o), off = shut.has(o.id), s = o.up ? -1 : 1, y = o.up ? TOP : LOW;
      DRAW[o.id](organs.group(), on);
      // The receptor: a cup on the side of the vessel, into which the messenger fits. Shut, something else sits in it.
      organs.add('path', { d: `M${o.x - 8} ${y - s * 5}L${o.x} ${y + s * 5}L${o.x + 8} ${y - s * 5}M${o.x} ${y + s * 5}v${s * 9}`, class: off ? 'f' : 'd', style: 'stroke-width:4' });
      if (off) organs.add('path', { d: `M${o.x - 9} ${y - s * 10}h18L${o.x} ${y + s}Z`, class: 'f solid' });
      else if (on) organs.add('path', { d: `M${o.x} ${y - s * 10}l5 ${s * 5.5}l-5 ${s * 5.5}l-5 ${-s * 5.5}Z`, class: 'a solid plain' });
      if (off) organs.add('text', { x: o.x + 16, y: y + (o.up ? -8 : 18) }, 'blocked');
      svg.set(buttons[i], { 'aria-label': `${o.id}: receptors ${off ? 'blocked' : 'free'}`, 'aria-pressed': off });
    });
    for (const e of [halo, grip]) svg.set(e, { cx: front });
  });
  stage.numbers(() => `1 messenger | answers: **${ORGANS.filter(answers).length}** of 4`);
  stage.handle({
    at: () => [front, MID], to: (x) => { front = limit(x, START, END); }, way: 'sideways',
    axes: [{ label: 'How far the adrenaline has come', min: START, max: END, step: 6, get: () => front, set: (v) => { front = v; }, say: () => `${ORGANS.filter(answers).length} of 4 answer` }],
  });
  const go = (...ids) => () => { shut.clear(); ids.forEach((id) => shut.add(id)); front = END; stage.update(); };
  return {
    checks: { all: () => through() && !shut.size, heart: () => through() && blocked('heart'), liver: () => through() && blocked('heart', 'eye', 'stomach') },
    solve: { all: go(), heart: go('heart'), liver: go('heart', 'eye', 'stomach') },
    film: {
      heart: async (film) => { await film.tap(108, 40); await film.wait(0.8); },
      liver: async (film) => { await film.tap(272, 40); await film.tap(124, 250); await film.wait(0.8); },
    },
  };
});
