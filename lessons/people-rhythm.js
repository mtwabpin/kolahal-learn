// Rhythm: five drawings without sound. What one would hear is a light, a hand or a stick that moves. options.show says which one it is.
visual('people-rhythm', (stage, options) => {
  const INK = 'var(--text)', grip = (g, x, y, color = 'e') => { g.add('circle', { cx: x, cy: y, r: 14, class: `${color} halo` }); g.add('circle', { cx: x, cy: y, r: 8, class: `${color} grip` }); };
  /** A button without words over a part of the drawing: its middle, its size, and what it is for a screen reader. */
  function pad(x, y, w, h, act, round = 12) {
    const { width, height } = stage.view, b = Object.assign(make('button'), { type: 'button' });
    b.style.cssText = `position:absolute;padding:0;margin:0;min-height:0;border:0;background:none;border-radius:${round}px;left:${(x - w / 2) / width * 100}%;top:${(y - h / 2) / height * 100}%;width:${w / width * 100}%;height:${h / height * 100}%`;
    press(b, () => { act(); stage.update(); });
    stage.box.append(b);
    return b;
  }
  /** A motion with a button to start and to stop it. step(seconds) moves it. */
  function runs(words, step, begin = () => {}) {
    const run = stage.motion((t) => { step(t); stage.update(); }, { go: false });
    let on = false;
    const stop = () => { on = false; run.rest(); };
    stage.buttons([[() => (on ? 'Stop' : words), () => { if (on) stop(); else { on = true; begin(); run.go(); } }]]);
    return { stop, get on() { return on; } };
  }

  /** A metronome: the weight on its rod makes the beat slower or faster. Below, six seconds of it, with a strong beat at the start of each bar. */
  function beat() {
    const MIN = 40, MAX = 160, PX = 360, PY = 196, SPAN = 6, LEFT = 20, RIGHT = 346, X = (s) => LEFT + s / SPAN * (RIGHT - LEFT);
    const up = (v) => 62 + (MAX - v) / (MAX - MIN) * 96; // how far the weight is from the axle: high is slow
    let bpm = 90, size = 4, phase = 0, count = 0, swings = 0;
    const svg = stage.svg(360, 312, 'A metronome with a weight on its rod, and below it six seconds with a dot for each beat'), AX = 118;
    svg.add('path', { d: `M${AX - 58} 14H${AX + 58}L${AX + 74} 222H${AX - 74}Z`, class: 'f area bold' });
    svg.add('path', { d: `M${AX - 84} 222H${AX + 84}V232H${AX - 84}Z`, class: 'f solid' });
    for (let v = MIN; v <= MAX; v += 40) { svg.add('path', { d: `M${AX - 26} ${PY - up(v)}H${AX - 16}`, class: 'f' }); svg.add('text', { x: AX - 31, y: PY - up(v) + 5, class: 'end', style: `stroke:none;fill:${INK}` }, v); }
    const live = svg.group();
    for (let s = 0; s <= SPAN; s++) { svg.add('path', { d: `M${X(s)} 282V290`, class: 'axis' }); svg.add('text', { x: X(s), y: 307, class: 'middle' }, s === SPAN ? '6 s' : s); }
    svg.add('path', { d: `M${X(0)} 286H${X(SPAN)}`, class: 'axis' });
    let run = null;
    /** How far the rod leans, in degrees. It ticks where it passes the middle, and stands still while a finger holds the weight. */
    const tilt = () => (run?.on && !stage.held ? 20 * Math.sin(Math.PI * phase) * (swings % 2 ? -1 : 1) : 0);
    const tip = () => [AX + Math.sin(tilt() * TAU / 360) * up(bpm), PY - Math.cos(tilt() * TAU / 360) * up(bpm)];
    stage.drawn(() => {
      live.clear();
      const going = run?.on, a = tilt(), lit = going && !stage.held && phase < 0.35, strong = count % size === 0;
      const g = live.group({ transform: `rotate(${round(a, 2)} ${AX} ${PY})` }), y = PY - up(bpm);
      g.add('path', { d: `M${AX} ${PY}V24`, style: `stroke:${INK};stroke-width:3.5` });
      g.add('path', { d: `M${AX - 17} ${y - 11}H${AX + 17}L${AX + 12} ${y + 11}H${AX - 12}Z`, class: 'e solid', style: 'stroke:var(--card);stroke-width:2' });
      live.add('circle', { cx: AX, cy: PY, r: 6, style: `fill:${INK};stroke:none` });
      live.add('circle', { cx: 272, cy: 92, r: strong || !going ? 46 : 36, class: `${!going || strong ? 'b' : 'a'} ${lit ? 'solid' : 'area bold'}` });
      live.add('text', { x: 272, y: 108, class: `middle ${lit ? 'on' : 'strong'}`, style: 'font-size:44px;font-weight:700' }, going ? count % size + 1 : 1);
      live.add('text', { x: 272, y: 164, class: 'middle' }, going ? (strong ? 'strong: clap' : 'weak: tap') : 'clap on 1');
      for (let i = 0; i * 60 / bpm < SPAN - 1e-9; i++) live.add('circle', { cx: X(i * 60 / bpm), cy: 262, r: i % size ? 4.5 : 9, class: `${i % size ? 'a' : 'b'} solid plain` });
      const [cx, cy] = tip();
      live.add('circle', { cx, cy, r: 24, class: 'e halo' });
    });
    stage.numbers(() => `[e:${bpm} beats] in a minute | one every ${say(60 / bpm, 2)} s`);
    const set = (v) => { bpm = limit(Math.round(v / 10) * 10, MIN, MAX); };
    stage.handle({ at: tip, way: 'upright', to: (x, y) => set(MAX - ((y < PY ? Math.hypot(x - AX, PY - y) : 0) - 62) / 96 * (MAX - MIN)), axes: [{ label: 'Beats in a minute', min: MIN, max: MAX, step: 10, get: () => bpm, set }] });
    stage.choice({ label: 'Beats in a bar', options: ['Bars of 2', 'Bars of 3', 'Bars of 4'], get: () => size - 2, set: (v) => { size = v + 2; count = 0; } });
    run = runs('Let it swing', (t) => { if (stage.held) { phase = 0; return; } phase += t * bpm / 60; if (phase >= 1) { phase %= 1; count++; swings++; } }, () => { phase = 0; count = 0; });
    const at = (v) => () => !stage.held && bpm === v, go = (f) => () => { f(); stage.update(); };
    return { checks: { second: at(60), twice: at(120), three: () => size === 3 }, solve: { second: go(() => set(60)), twice: go(() => set(120)), three: go(() => { size = 3; count = 0; }) } };
  }

  /** Four beats, each of them one note, two or four: a tap on a beat cuts its notes in halves. */
  function halves() {
    const LEFT = 8, W = 86, parts = [1, 1, 1, 1], SAY = { 1: [''], 2: ['', 'and'], 4: ['', 'e', 'and', 'a'] };
    let now = null;
    const svg = stage.svg(360, 236, 'Four beats with one, two or four notes in each, and a block for every note as long as it lasts'), live = svg.group(), X = (b, k = 0, n = 1) => LEFT + W * (b + k / n);
    const pads = parts.map((_, b) => pad(X(b) + W / 2, 118, W - 2, 232, () => { parts[b] = parts[b] === 4 ? 1 : parts[b] * 2; }));
    stage.drawn(() => {
      live.clear();
      parts.forEach((n, b) => {
        const here = now !== null && Math.floor(now) === b;
        live.add('rect', { x: X(b) + 2, y: 4, width: W - 4, height: 228, rx: 12, class: here ? 'e area plain' : 'f area plain', style: here ? 'fill-opacity:.2' : 'fill-opacity:.1' });
        for (let k = 0; k < n; k++) {
          const x = X(b, k, n) + 11, lit = here && Math.floor((now - b) * n) === k, c = k ? 'a' : 'b';
          live.add('ellipse', { cx: x, cy: 92, rx: 7.5, ry: 5.4, transform: `rotate(-22 ${round(x)} 92)`, style: `stroke:none;fill:${lit ? 'var(--accent)' : INK}` });
          live.add('path', { d: `M${x + 6.6} 90V34`, style: `stroke:${INK};stroke-width:2` });
          live.add('rect', { x: X(b, k, n) + 4, y: 124, width: W / n - (n === 4 ? 4 : 6), height: 44, rx: 6, class: `${c} ${lit ? 'solid' : 'area bold'}` });
          live.add('text', { x: X(b, k, n) + 4 + (W / n - (n === 4 ? 4 : 6)) / 2, y: 196, class: `middle ${k ? 'a' : 'b strong'}`, style: n === 4 && k === 2 ? 'font-size:11px' : null }, k ? SAY[n][k] : b + 1);
        }
        const beam = (y) => live.add('path', { d: `M${X(b) + 17} ${y}H${X(b, n - 1, n) + 18.2}`, style: `stroke:${INK};stroke-width:6;stroke-linecap:butt` });
        if (n > 1) beam(37);
        if (n > 2) beam(47);
        live.add('text', { x: X(b) + W / 2, y: 222, class: 'middle' }, ['quarter', 'eighths', 'sixteenths'][Math.log2(n)]);
        pads[b].setAttribute('aria-label', `Beat ${b + 1}, now ${n === 1 ? 'one note' : `${n} notes`}: cut in halves`);
      });
    });
    stage.numbers(() => `${parts.reduce((a, b) => a + b)} notes in the same four beats`);
    const run = runs('Count it', (t) => { now += t * 0.8; if (now >= 4) { now = null; run.stop(); } }, () => { now = 0; });
    const same = (list) => () => parts.every((n, i) => n === list[i]), go = (list) => () => { parts.splice(0, 4, ...list); stage.update(); };
    const film = (list) => async (f) => { for (let b = 0; b < 4; b++) while (parts[b] !== list[b]) await f.tap(X(b) + W / 2, 118); await f.wait(0.5); };
    const A = [2, 1, 1, 1], B = [2, 1, 2, 1], C = [4, 1, 2, 1];
    return { checks: { two: same(A), pattern: same(B), four: same(C) }, solve: { two: go(A), pattern: go(B), four: go(C) }, film: { two: film(A), pattern: film(B), four: film(C) } };
  }

  /** Feet on the beat and hands that a finger shifts: all four claps together, or only the third one. */
  function off() {
    const LEFT = 78, BEAT = 66, X = (b) => LEFT + b * BEAT, HAND = 92, FOOT = 206;
    let all = 0, one = 0, which = 0, now = null; // shifts in quarters of a beat: of all claps to the right, and of the third one to the left
    const claps = () => [0, 1, 2, 3].map((b) => (which ? b - (b === 2 ? one / 4 : 0) : b + all / 4));
    const svg = stage.svg(360, 270, 'Two rows over four beats: hands that clap above, a foot that taps the beat below');
    for (let b = 0; b <= 4; b++) svg.add('path', { d: `M${X(b)} 56V${FOOT + 14}`, class: 'grid', style: 'stroke-width:2' });
    for (let b = 0; b < 4; b++) svg.add('path', { d: `M${X(b + 0.5)} 56V${FOOT + 14}`, class: 'f dashed', style: 'stroke-opacity:.6' });
    const live = svg.group();
    /** An open hand. way: 1 has its thumb on the right, -1 on the left. */
    const hand = (g, x, y, color, way = 1) => {
      const h = g.group({ transform: `translate(${round(x, 1)} ${y}) scale(${way} 1)`, class: color });
      for (const d of ['M-6 2L-8 -11M-2.2 0V-16M2 0L2.8 -15M6 2L8 -10', 'M5 10L13 2']) h.add('path', { d, style: 'stroke:var(--c);stroke-width:3.6' });
      h.add('path', { d: 'M-7.8 1H7.8V10Q7 17 0 17Q-7 17 -7.8 10Z', style: 'stroke:none;fill:var(--c)' });
    };
    const shoe = (g, x, y, lift) => g.add('path', { transform: `translate(${x} ${y}) rotate(${-lift} -12 0)`, d: 'M-14 0V-18H-3V-10Q4 -8 12 -7Q18 -5 18 0Z', class: 'a solid', style: 'stroke:var(--card);stroke-width:1' });
    stage.drawn(() => {
      live.clear();
      const list = claps(), near = (times) => now !== null && times.some((t) => { const d = ((now - t) % 4 + 4) % 4; return d < 0.18; });
      for (const k of [-1, 1]) hand(live, 27 + k * (near(list) ? 3 : 14), HAND, 'b', -k);
      shoe(live, 27, FOOT + 8, near([0, 1, 2, 3]) ? 0 : 22);
      live.add('path', { d: `M14 ${FOOT + 9}H358`, class: 'f' });
      const meet = [];
      list.forEach((t, i) => {
        const on = Math.abs(t - Math.round(t)) < 1e-9, held = which ? i === 2 : i === 0;
        if (on) meet.push(t);
        live.add('path', { d: `M${X(t)} ${HAND + 20}V${FOOT - 22}`, class: on ? 'd bold' : 'c dashed' });
        if (held) live.add('circle', { cx: X(t), cy: HAND, r: 25, class: 'e halo', style: 'stroke-width:2.5' });
        hand(live, X(t), HAND, held ? 'e' : 'b');
      });
      for (let b = 0; b < 5; b++) shoe(live, X(b), FOOT + 8, 0).setAttribute('opacity', b < 4 ? 1 : 0.45); // the last one is the 1 of the next bar
      live.add('text', { x: X(4), y: 244, class: 'middle a' }, 1);
      for (let b = 0; b < 4; b++) { live.add('text', { x: X(b), y: 244, class: 'middle strong a' }, b + 1); live.add('text', { x: X(b + 0.5), y: 244, class: 'middle' }, 'and'); }
      if (now !== null) live.add('path', { d: `M${X(now)} 54V${FOOT + 16}`, class: 'e bold' });
      live.add('text', { x: 352, y: 264, class: `end ${meet.length === 4 ? 'd' : 'c'}` }, meet.length === 4 ? 'all claps on the beat' : meet.length ? `${meet.length} on the beat, 1 off it` : 'all claps off the beat');
      live.add('text', { x: 8, y: 24, style: 'font-size:14px' }, which ? 'Pull the third clap to the left' : 'Pull the claps to the right');
    });
    stage.choice({ label: 'What is pulled', options: ['All claps', 'One clap'], get: () => which, set: (v) => { which = v; } });
    const run = runs('Foot and hands', (t) => { now = (now + t * 1.4) % 4; }, () => { now ??= 0; });
    stage.handle({
      at: () => [X(claps()[which ? 2 : 0]), HAND], way: 'sideways',
      to: (x) => { if (which) one = limit(Math.round((X(2) - x) / BEAT * 4), 0, 2); else all = limit(Math.round((x - LEFT) / BEAT * 4), 0, 4); },
      axes: [{ label: 'The claps, in quarters of a beat', min: -2, max: 4, step: 1, get: () => (which ? -one : all), set: (v) => { if (which) one = limit(-v, 0, 2); else all = limit(v, 0, 4); }, say: (v) => `${Math.abs(v)} quarters of a beat ${v < 0 ? 'early' : 'late'}` }],
    });
    const go = (w, v) => () => { which = w; if (w) one = v; else all = v; stage.update(); };
    return {
      checks: { half: () => !stage.held && !which && all === 2, round: () => !stage.held && !which && all === 4, early: () => !stage.held && which === 1 && one === 2 },
      solve: { half: go(0, 2), round: go(0, 4), early: go(1, 2) },
    };
  }

  /** Two drums in the same time: the finger is the time, and a stick comes down at each stroke that it passes. */
  function against() {
    const LEFT = 34, RIGHT = 336, X = (t) => LEFT + t * (RIGHT - LEFT), ROW = [204, 262], gcd = (a, b) => (b ? gcd(b, a % b) : a);
    let a = 2, b = 3, now = 0;
    const many = () => a * b / gcd(a, b), strokes = (n) => Array.from({ length: n + 1 }, (_, i) => i / n), hit = (n) => { const d = Math.abs(now * n - Math.round(now * n)) / n; return Math.max(0, 1 - d / 0.06); };
    const svg = stage.svg(360, 322, 'Two drums with a stick each. Below, a line of time with the strokes of the left and of the right hand, and the small equal parts under both');
    const live = svg.group();
    const drum = (x, c, n, k, words) => {
      const h = hit(n), down = h >= 0.99;
      live.add('path', { d: `M${x - 48} 104V142Q${x} 164 ${x + 48} 142V104`, class: `${c} area bold` });
      live.add('ellipse', { cx: x, cy: 104, rx: 48, ry: 14, class: `${c} ${down ? 'solid' : 'area bold'}`, style: down ? null : 'fill:var(--card);fill-opacity:1' });
      const s = live.group({ transform: `rotate(${round(-k * 30 * (1 - h), 1)} ${x - k * 60} 78)` });
      s.add('path', { d: `M${x - k * 76} 70L${x - k * 4} 95`, style: `stroke:${INK};stroke-width:5` });
      s.add('circle', { cx: x - k * 2, cy: 96, r: 7, style: `fill:${INK};stroke:none` });
      live.add('text', { x, y: 138, class: `middle strong ${c}` }, words);
    };
    stage.drawn(() => {
      live.clear();
      drum(104, 'a', a, 1, `${a} strokes`);
      drum(256, 'b', b, -1, `${b} strokes`);
      const both = hit(a) >= 0.99 && hit(b) >= 0.99;
      live.add('text', { x: 180, y: 24, class: `middle strong ${both ? 'd' : ''}` }, both ? 'both together' : hit(a) >= 0.99 ? 'left' : hit(b) >= 0.99 ? 'right' : '');
      const n = many();
      for (let i = 0; i <= n; i++) live.add('path', { d: `M${X(i / n)} 190V276`, class: 'grid', style: 'stroke-width:1.5' });
      [[a, 'a', 'left'], [b, 'b', 'right']].forEach(([m, c, words], r) => {
        live.add('path', { d: `M${LEFT} ${ROW[r]}H${RIGHT}`, class: c });
        for (const t of strokes(m)) {
          const meets = Math.abs(t * (r ? a : b) - Math.round(t * (r ? a : b))) < 1e-9;
          live.add('circle', { cx: X(t), cy: ROW[r], r: t === 1 ? 5 : 9, class: `${meets ? 'd' : c} ${t === 1 ? 'area' : 'solid plain'}` });
        }
      });
      for (let i = 0; i < n; i++) if (n < 13 || i % 5 === 0) live.add('text', { x: X((i + 0.5) / n), y: 296, class: 'middle' }, i + 1);
      live.add('path', { d: `M${X(now)} 186V282`, class: 'e bold' });
      live.add('circle', { cx: X(now), cy: 233, r: 14, class: 'e halo' });
      live.add('circle', { cx: X(now), cy: 233, r: 9, class: 'e grip' });
    });
    stage.numbers(() => `[a:${a}] against [b:${b}] | ${many()} small parts`);
    // Near a stroke the finger's time rests on it, so that each one can be held still.
    const set = (t) => { t = limit(t, 0, 1); const at = [...strokes(a), ...strokes(b)].reduce((p, q) => (Math.abs(q - t) < Math.abs(p - t) ? q : p)); now = Math.abs(at - t) < 0.02 ? at : t; };
    stage.handle({ at: () => [X(now), 233], way: 'sideways', to: (x) => set((x - LEFT) / (RIGHT - LEFT)), axes: [{ label: 'The time', min: 0, max: 1, step: 1 / 60, get: () => now, set, say: (v) => `${Math.round(v * 100)}%` }] });
    const anew = () => { now = 0; };
    stage.stepper({ label: 'Left', color: 'a', min: 2, max: 4, get: () => a, set: (v) => { a = v; anew(); } });
    stage.stepper({ label: 'Right', color: 'b', min: 3, max: 6, get: () => b, set: (v) => { b = v; anew(); } });
    const go = (p, q, t) => () => { a = p; b = q; now = t; stage.update(); };
    return {
      checks: { through: () => a === 2 && b === 3 && now === 1, twelve: () => a === 4 && b === 3, twice: () => gcd(a, b) === 2 && a < b },
      solve: { through: go(2, 3, 1), twelve: go(4, 3, 0), twice: go(4, 6, 0) },
    };
  }

  /** A wheel with eight places for strokes, which a finger sets and turns. */
  function wheel() {
    const N = 8, CX = 180, CY = 148, R = 82, FAR = 130, on = [true, true, true, false, false, false, false, false];
    let turn = 0, now = null; // how many places the wheel is turned: stroke i stands at place i + turn
    const place = (i) => ((i + turn) % N + N) % N, angle = (p) => p / N * TAU, P = (p, r) => [CX + r * Math.sin(angle(p)), CY - r * Math.cos(angle(p))];
    /** The strokes by their place now, and the gaps from each to the next, in the order of time. */
    const heard = () => on.flatMap((o, i) => (o ? [place(i)] : [])).sort((p, q) => p - q), gaps = () => { const l = heard(); return l.map((p, i) => (l[(i + 1) % l.length] - p + N) % N || N); };
    const svg = stage.svg(360, 328, 'A wheel with eight places and strokes at some of them, and below it the same as a row from 1 to 8'), live = svg.group();
    const pads = Array.from({ length: N }, (_, p) => { const [x, y] = P(p, R); return pad(x, y, 58, 58, () => { const i = ((p - turn) % N + N) % N; if (on[i] && heard().length === 1) return; on[i] = !on[i]; }, 30); });
    stage.drawn(() => {
      live.clear();
      const list = heard(), g = gaps(), at = now === null ? -1 : Math.floor(now);
      live.add('circle', { cx: CX, cy: CY, r: R + 24, class: 'f area', style: 'fill-opacity:.12' });
      live.add('circle', { cx: CX, cy: CY, r: FAR, class: 'f dashed', style: 'stroke-opacity:.5' });
      if (list.length > 1) live.add('path', { d: `M${list.map((p) => P(p, R).map((v) => round(v, 1)).join(' ')).join('L')}Z`, class: 'b area', style: 'stroke-width:2;fill-opacity:.16' });
      if (now !== null) { const [x, y] = P(now, R + 18); live.add('path', { d: `M${CX} ${CY}L${round(x, 1)} ${round(y, 1)}`, class: 'd bold' }); }
      for (let p = 0; p < N; p++) {
        const [x, y] = P(p, R), yes = list.includes(p), lit = yes && p === at;
        live.add('circle', { cx: x, cy: y, r: lit ? 18 : yes ? 14 : 9, class: yes ? `${lit ? 'd' : 'b'} solid` : 'f', style: yes ? 'stroke:var(--card);stroke-width:2' : 'fill:var(--card);stroke-width:2' });
        live.add('rect', { x: 28 + p * 38.5, y: 294, width: 34, height: 26, rx: 6, class: yes ? `${lit ? 'd' : 'b'} solid plain` : 'f', style: yes ? null : 'stroke-opacity:.6' });
        live.add('text', { x: 45 + p * 38.5, y: 312, class: `middle ${yes ? 'on' : ''}`, style: yes ? 'font-size:14px' : 'stroke:none' }, p + 1);
      }
      live.add('path', { d: `M${CX - 7} 21H${CX + 7}L${CX} 33Z`, style: `fill:${INK};stroke:none` }); // where a round begins
      live.add('text', { x: CX, y: 13, class: 'middle', style: `fill:${INK};font-weight:600` }, 'start');
      const [hx, hy] = P(turn + 1.5, FAR);
      grip(live, hx, hy);
      live.add('text', { x: 4, y: 20 }, 'gaps');
      live.add('text', { x: 4, y: 42, class: 'b', style: 'font-size:17px;font-weight:700' }, g.join(' '));
    });
    stage.handle({
      at: () => P(turn + 1.5, FAR),
      to: (x, y) => { const p = Math.atan2(x - CX, CY - y) / TAU * N - 1.5; turn += Math.round(p - turn - N * Math.round((p - turn) / N)); turn = ((turn % N) + N) % N; },
      axes: [{ label: 'The wheel, turned by eighths', min: 0, max: N - 1, step: 1, get: () => turn, set: (v) => { turn = v; } }],
    });
    const run = runs('Go around', (t) => { now = (now + t * 3.2) % N; }, () => { now ??= 0; });
    const sorted = () => [...gaps()].sort().join(''), even3 = () => sorted() === '233', even5 = () => gaps().length === 5 && sorted() === '11222' && !gaps().some((g, i, l) => g === 1 && l[(i + 1) % 5] === 1);
    const put = (list, t) => () => { on.forEach((_, i) => { on[i] = list.includes(i); }); turn = t; stage.update(); };
    const film = (list) => async (f) => { for (let i = 0; i < N; i++) if (list.includes(i) && !on[i]) await f.tap(...P(place(i), R)); for (let i = 0; i < N; i++) if (!list.includes(i) && on[i]) await f.tap(...P(place(i), R)); await f.wait(0.5); };
    return {
      checks: { three: () => !stage.held && even3(), turned: () => !stage.held && even3() && gaps()[0] === 2 && heard()[0] === 0, five: () => !stage.held && even5() },
      solve: { three: put([0, 3, 6], 0), turned: put([0, 3, 6], 2), five: put([0, 2, 3, 5, 6], 0) },
      film: { three: film([0, 3, 6]), five: film([0, 2, 3, 5, 6]) },
    };
  }
  return { beat, halves, off, against, wheel }[options.show]();
});
