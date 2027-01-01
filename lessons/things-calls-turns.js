// Several calls that share one channel by taking turns. Each voice is cut in pieces, each piece is squeezed and sent in its turn. A finger moves the time in which a phone listens.
visual('things-calls-turns', (stage) => {
  const NAMES = ['Ana', 'Ben', 'Chi', 'Dev'], COLORS = ['a', 'b', 'd', 'c'], ROUNDS = 4, STEP = 24;
  let calls = 3, open = 0; // open: when the phone begins to listen in each round, in 24ths of a round
  /** Each voice at time t, in rounds, from −1 to 1. */
  const VOICES = [
    (t) => 0.85 * Math.sin(TAU * 1.15 * t + 0.4) * (0.75 + 0.25 * Math.sin(t * 2)),
    (t) => 0.55 * Math.sin(TAU * 3.4 * t) + 0.35 * Math.sin(TAU * 1.3 * t + 1),
    (t) => 0.8 * (2 * Math.abs(2 * ((t * 1.7 + 0.2) % 1) - 1) - 1),
    (t) => Math.max(0, Math.sin(TAU * 0.75 * t + 0.5)) * Math.sin(TAU * 5 * t),
  ];
  /** What is in the channel at time t: whose turn it is, and the piece of that voice, squeezed into the turn. */
  function channel(t) { const round_ = Math.floor(t + 1e-9), p = (t - round_) * calls, who = Math.min(calls - 1, Math.floor(p + 1e-9)); return { who, v: VOICES[who](round_ + p - who) }; }
  /** What the phone plays: the piece that it caught in this round, stretched back to a whole round. */
  const played = (t) => { const round_ = Math.floor(t + 1e-9); return channel(Math.min(round_ + 0.99999, round_ + open / STEP + (t - round_) / calls)); };
  const turn = () => STEP / calls, hears = () => (open % turn() === 0 ? open / turn() : null);

  const W = 360, H = 316, L = 56, R = 354, WIDE = (R - L) / ROUNDS, X = (t) => L + t * WIDE, AIR = 180, OUT = 276, TALL = 24;
  const svg = stage.svg(W, H, 'The voices of several people, the channel in which their pieces follow one another, and what one phone plays');
  const marks = svg.add('path', { class: 'f dashed', style: 'stroke-opacity:.5' });
  const voices = svg.group(), air = svg.group(), out = svg.group(), frames = svg.group();
  for (const [y, t] of [[AIR, 'air'], [OUT, 'phone']]) svg.add('text', { x: 4, y: y + 5, class: 'strong' }, t);
  const halo = svg.add('circle', { r: 14, class: 'e halo' }), grip = svg.add('circle', { r: 8, class: 'e grip' });
  const curve = (f, from, to, y, h, n = 26) => Array.from({ length: n + 1 }, (_, i) => { const t = from + (to - from) * i / n; return `${i ? 'L' : 'M'}${round(X(t), 1)} ${round(y - h * f(limit(t, from + 1e-6, to - 1e-6)), 1)}`; }).join('');
  const mid = (i) => 134 / calls * (i + 0.5) + 2;
  function draw() {
    for (const g of [voices, air, out, frames]) g.clear();
    svg.set(marks, { d: Array.from({ length: ROUNDS + 1 }, (_, k) => `M${X(k)} 4V${H - 4}`).join('') });
    const h = 134 / calls / 2 - 4;
    for (let i = 0; i < calls; i++) {
      voices.add('text', { x: 4, y: mid(i) + 5, class: `${COLORS[i]} strong` }, NAMES[i]);
      voices.add('path', { d: curve(VOICES[i], 0, ROUNDS, mid(i), h, 130), class: `${COLORS[i]} bold`, style: 'stroke-width:2' });
    }
    for (let k = 0; k < ROUNDS; k++) {
      for (let i = 0; i < calls; i++) {
        const a = k + i / calls, b = k + (i + 1) / calls;
        air.add('rect', { x: X(a) + 0.5, y: AIR - TALL, width: WIDE / calls - 1, height: 2 * TALL, rx: 3, class: `${COLORS[i]} area plain` });
        air.add('path', { d: curve((t) => channel(t).v, a, b, AIR, TALL - 4, 40), class: COLORS[i], style: 'stroke-width:1.6' });
      }
      frames.add('rect', { x: X(k + open / STEP), y: AIR - TALL - 5, width: WIDE / calls, height: 2 * TALL + 10, rx: 5, class: 'e heavy', style: 'fill:none' });
      // What is caught in this round, from one turn or from two.
      const first = Math.floor(open / turn()), cut = hears() === null ? k + (first + 1 - open / turn()) : k + 1;
      for (const [a, b] of cut < k + 1 ? [[k, cut], [cut, k + 1]] : [[k, k + 1]]) {
        const c = COLORS[played((a + b) / 2).who];
        out.add('rect', { x: X(a), y: OUT - 30, width: X(b) - X(a), height: 60, class: `${c} area plain`, style: 'fill-opacity:.18' });
        out.add('path', { d: curve((t) => played(t).v, a, b, OUT, 26, 34), class: `${c} bold` });
      }
      frames.add('path', { d: `M${X(k + open / STEP)} ${AIR + TALL + 6}L${X(k)} ${OUT - 32}M${X(k + open / STEP + 1 / calls)} ${AIR + TALL + 6}L${X(k + 1)} ${OUT - 32}`, class: 'e', style: 'stroke-opacity:.6' });
    }
    for (const e of [halo, grip]) svg.set(e, { cx: X(at()), cy: AIR - TALL - 5 });
  }
  const at = () => 1 + open / STEP + 0.5 / calls; // the grip sits on the second round, away from the edge
  const setOpen = (v) => { open = limit(Math.round(v), 0, STEP - turn()); };
  /** A finger comes to a turn from a little beside it: a 24th of a round is only 3 px wide. */
  const near = (v) => { const at_ = Math.round(v / turn()) * turn(); return Math.abs(v - at_) <= turn() / 4 + 0.5 ? at_ : v; };
  stage.drawn(draw);
  stage.handle({ at: () => [X(at()), AIR - TALL - 5], way: 'sideways', to: (x) => setOpen(near(((x - L) / WIDE - 1 - 0.5 / calls) * STEP)), axes: [{ label: 'When the phone listens', min: 0, max: STEP - 6, step: 1, get: () => open, set: setOpen, say: () => (hears() === null ? 'between two turns' : `the turn of ${NAMES[hears()]}`) }] });
  const person = (i) => `[${COLORS[i]}:${NAMES[i]}]`;
  stage.numbers(() => `The phone plays ${hears() === null ? `a part of ${person(Math.floor(open / turn()))} and a part of ${person(Math.floor(open / turn()) + 1)}` : person(hears())} | each sends 1/${calls} of the time`);
  stage.stepper({ label: 'Calls in this channel', min: 2, max: 4, get: () => calls, set: (v) => { calls = v; open = Math.min(open, STEP - turn()); } });
  const put = (n, o) => () => { calls = n; open = o; stage.update(); };
  return {
    checks: { ben: () => calls === 3 && hears() === 1, mix: () => hears() === null && Math.abs(open % turn() - turn() / 2) <= 1, four: () => calls === 4 && hears() === 3 },
    solve: { ben: put(3, 8), mix: put(3, 12), four: put(4, 18) },
  };
});
