// A tape of a kilometer that is written to and fro. A file is pulled along it, the reels wind to its place, and the time is compared with that of a disk.
visual('computers-disk-tape', (stage) => {
  const W = 360, H = 326, LONG = 1000, PASSES = 4, WIND = 10, TAPE = 400, DISK = 200, FIND = 0.01, LEFT = 22, RIGHT = 338, TOP = 158, STEP = 18, INK = 'stroke:none;fill:var(--text)';
  const SIZES = [['5 MB', 5, 'a photo'], ['1 GB', 1e3, 'a short film'], ['10 GB', 1e4, 'many films'], ['100 GB', 1e5, 'a phone'], ['1 TB', 1e6, 'a whole disk']];
  let place = 300, pass = 1, size = 0, head = 300; // place: m from the start of the tape. head: where the tape is now

  // ---- How long it takes ----

  const winding = () => place / WIND, reading = () => SIZES[size][1] / TAPE, tape = () => winding() + reading(), disk = () => FIND + SIZES[size][1] / DISK;
  const words = (s) => (s < 0.1 ? `${say(s, 2)} s` : s < 10 ? `${say(s, 1)} s` : s < 600 ? `${Math.round(s)} s` : `${Math.round(s / 60)} min`);
  /** The share of all data that comes before the file: passes go out and back by turns. */
  const before = () => (pass + (pass % 2 ? 1 - place / LONG : place / LONG)) / PASSES;

  // ---- The picture ----

  const X = (m) => LEFT + m / LONG * (RIGHT - LEFT), Y = (p) => TOP + p * STEP, CORE = 18, FULL = 52, size2 = (share) => Math.sqrt(CORE ** 2 + (FULL ** 2 - CORE ** 2) * share);
  const svg = stage.svg(W, H, 'Two reels with a tape between them, the tape unrolled with four passes back and forth, and the time that the tape and a disk need'), g = svg.group(), heads = [0, 1, 2, 3].map(() => svg.arrow('f')), top = svg.group();
  stage.drawn(() => {
    g.clear();
    top.clear();
    const gone = head / LONG, reels = [[74, size2(1 - gone)], [286, size2(gone)]], turned = head / 40;
    for (const [x, r] of reels) {
      g.add('circle', { cx: x, cy: 62, r, class: 'a area' });
      for (let q = CORE + 7; q < r - 2; q += 7) g.add('circle', { cx: x, cy: 62, r: q, class: 'a', style: 'stroke-opacity:.35' });
      g.add('circle', { cx: x, cy: 62, r: CORE, style: 'fill:var(--card);stroke:var(--text);stroke-width:1.5' });
      for (let k = 0; k < 3; k++) { const a = -turned * 30 / r + k * TAU / 3; g.add('path', { d: `M${x + 5 * Math.cos(a)} ${62 + 5 * Math.sin(a)}L${x + 15 * Math.cos(a)} ${62 + 15 * Math.sin(a)}`, style: 'stroke:var(--text);stroke-width:2.5' }); }
    }
    // The tape goes from under one reel over the head to under the other one.
    g.add('path', { d: `M74 ${62 + reels[0][1]}L166 110H194L286 ${62 + reels[1][1]}`, class: 'a bold' });
    g.add('rect', { x: 166, y: 88, width: 28, height: 20, rx: 4, style: 'fill:var(--card);stroke:var(--text);stroke-width:1.5' });
    g.add('text', { x: 180, y: 80, class: 'middle', style: INK }, 'head');
    g.add('text', { x: LEFT - 8, y: TOP - 20, class: 'strong' }, 'The tape, unrolled');
    g.add('text', { x: RIGHT + 8, y: TOP - 20, class: 'end' }, '1 km');
    g.add('rect', { x: LEFT - 8, y: TOP - 11, width: RIGHT - LEFT + 16, height: PASSES * STEP + 4, rx: 5, class: 'a area plain' });
    for (let p = 0; p < PASSES; p++) {
      const [a, b] = p % 2 ? [RIGHT, LEFT] : [LEFT, RIGHT];
      heads[p].to(a, Y(p), b, Y(p), 8);
    }
    const x = X(place), y = Y(pass);
    top.add('path', { d: `M${X(head)} ${TOP - 15}V${TOP + PASSES * STEP - 3}`, style: 'stroke:var(--text);stroke-width:1.5;stroke-dasharray:3 3' });
    top.add('circle', { cx: x, cy: y, r: 14, class: 'd halo' });
    top.add('circle', { cx: x, cy: y, r: 8, class: 'd grip' });
    const all = Math.max(tape(), disk()), bar = W - 28;
    [['Tape', tape(), 244], ['Disk', disk(), 288]].forEach(([name, s, by], i) => {
      const less = s < (i ? tape() : disk());
      g.add('text', { x: 14, y: by, class: 'strong' }, name);
      g.add('text', { x: W - 14, y: by, class: `end strong ${less ? 'd' : ''}` }, words(s));
      g.add('rect', { x: 14, y: by + 7, width: bar, height: 16, rx: 3, class: 'f dashed', style: 'stroke-opacity:.5' });
      const find = i ? FIND : winding();
      g.add('rect', { x: 14, y: by + 7, width: Math.max(1, find / all * bar), height: 16, rx: 2, class: 'b area' });
      g.add('rect', { x: 14 + find / all * bar, y: by + 7, width: Math.max(0.5, (s - find) / all * bar), height: 16, rx: 2, class: 'd area' });
    });
    g.add('text', { x: 74, y: 244, class: 'b' }, 'winding');
    g.add('text', { x: 130, y: 244, class: 'd' }, 'reading');
  });

  // ---- What can be moved ----

  const motion = stage.motion((seconds) => {
    const d = place - head;
    head = Math.abs(d) < 400 * seconds ? place : head + Math.sign(d) * 400 * seconds;
    if (head === place) motion.rest();
    stage.draw();
  }, { go: false });
  const wind = () => { if (stage.calm) head = place; else motion.go(); };
  const setPlace = (v) => { place = limit(Math.round(v / 10) * 10, 10, LONG); wind(); }, setPass = (v) => { pass = limit(Math.round(v), 0, PASSES - 1); };
  stage.handle({
    at: () => [X(place), Y(pass)], to: (x, y) => { setPlace((x - LEFT) / (RIGHT - LEFT) * LONG); setPass((y - TOP) / STEP); },
    axes: [
      { label: 'Place of the file, in meters from the start of the tape', min: 10, max: LONG, step: 10, get: () => place, set: setPlace },
      { label: 'Pass in which the file lies', min: 1, max: PASSES, step: 1, get: () => pass + 1, set: (v) => setPass(v - 1) },
    ],
  });
  stage.numbers(() => `File at **${place} m** | written before it **${Math.floor(before() * 100)}%**`);
  stage.slider({ label: 'Size of the file', color: 'd', min: 0, max: SIZES.length - 1, get: () => size, set: (v) => { size = v; }, say: (v) => `${SIZES[v][0]}, ${SIZES[v][2]}` });
  const go = (m, p, s) => () => { [place, pass, size] = [m, p, s]; head = m; stage.update(); };
  return {
    checks: { far: () => !stage.held && place >= 980 && size === 0, late: () => !stage.held && pass === PASSES - 1 && place <= 50, large: () => tape() < disk() },
    solve: { far: go(LONG, 1, 0), late: go(10, 3, 0), large: go(10, 3, 3) },
  };
});
