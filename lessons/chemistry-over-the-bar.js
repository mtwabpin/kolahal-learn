// How many hits have enough energy: molecules that jump, each as high as its hit has energy, and a bar as high as the
// activation energy. A finger lifts the bar, and a slider warms the gas.
visual('chemistry-over-the-bar', (stage) => {
  const R = 0.008314, COUNT = 700, TOP = 60, BILLION = 1e9; // R in kJ per mole and kelvin
  let warm = 300, bar = 12;
  /** The share of hits with at least the energy e, in kJ/mol: the main part of Arrhenius's equation. */
  const share = (e = bar, t = warm) => Math.exp(-e / (R * t));
  const faster = () => share(bar, warm + 10) / share();
  const W = 360, H = 300, LEFT = 40, RIGHT = 350, BASE = 286, Y = (e) => BASE - e * 4.45;
  const all = Array.from({ length: COUNT }, (_, i) => ({ x: LEFT + 6 + (i * 0.618034 % 1) * (RIGHT - LEFT - 34), luck: 1 - Math.random(), t: Math.random() }));
  // One of them is a good jump for sure, so that the first picture shows what it is about.
  [all[5].luck, all[300].luck, all[541].luck] = [0.003, 0.0007, 0.006];
  const energy = (m) => -R * warm * Math.log(m.luck);
  const g = stage.canvas(W, H, 'Many molecules that jump to different heights, and a bar that only some get over');
  function draw() {
    g.clear();
    const [a, b, c, text, muted, line, card] = ['a', 'b', 'c', 'text', 'muted', 'line', 'card'].map((n) => stage.color(n));
    g.font = `13px ${getComputedStyle(document.body).fontFamily}`;
    g.lineWidth = 1; g.textAlign = 'right';
    for (const e of [0, 20, 40, 60]) {
      g.strokeStyle = e ? line : muted;
      g.beginPath(); g.moveTo(LEFT, Y(e)); g.lineTo(RIGHT, Y(e)); g.stroke();
      g.fillStyle = muted; g.fillText(e, LEFT - 7, Y(e) + 4);
    }
    g.textAlign = 'left'; g.fillText('energy of a hit, in kJ/mol', LEFT + 4, Y(TOP) + 16);
    for (const over of [false, true]) {
      g.fillStyle = over ? b : a; g.globalAlpha = over ? 1 : 0.7;
      g.beginPath();
      for (const m of all) {
        const e = energy(m);
        if ((e >= bar) !== over) continue;
        const y = Y(Math.min(e, 64) * (stage.calm ? 1 : 4 * m.t * (1 - m.t))) - 3, r = over ? 4.5 : 2.6;
        g.moveTo(m.x + r, y); g.arc(m.x, y, r, 0, TAU);
      }
      g.fill();
    }
    g.globalAlpha = 1;
    g.strokeStyle = c; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.moveTo(LEFT, Y(bar)); g.lineTo(RIGHT - 16, Y(bar)); g.stroke();
    g.fillStyle = c; g.strokeStyle = card; g.lineWidth = 3;
    g.beginPath(); g.arc(RIGHT - 16, Y(bar), 10, 0, TAU); g.fill(); g.stroke();
    g.font = `600 15px ${getComputedStyle(document.body).fontFamily}`; g.textAlign = 'right';
    g.lineWidth = 4; g.strokeStyle = card;
    const words = `${say(bar, 0)} kJ needed`, y = Y(bar) - (bar > 52 ? -20 : 10);
    g.strokeText(words, RIGHT - 34, y); g.fillText(words, RIGHT - 34, y);
    g.fillStyle = text;
  }
  const motion = stage.motion((s) => {
    for (const m of all) {
      m.t += s * 0.7;
      // Each jump is another hit, with other luck.
      if (m.t >= 1) { m.t -= 1; m.luck = 1 - Math.random(); }
    }
    draw();
  }, { held: false });
  stage.drawn(draw);
  const words = (n) => (n >= 1e6 ? `${say(n / 1e6, n < 1e7 ? 1 : 0)} million` : n >= 1e4 ? `${say(n / 1e3, 0)} thousand` : say(n, n < 10 ? 1 : 0));
  stage.numbers(() => `of a billion hits, [b:${words(share() * BILLION)}] get over | 10 K warmer: **${say(faster(), faster() < 10 ? 1 : 0)} times** as many`);
  const lift = (e) => { bar = limit(e, 4, TOP); };
  stage.handle({
    at: () => [RIGHT - 16, Y(bar)], way: 'upright', to: (x, y) => lift((BASE - y) / 4.45),
    axes: [{ label: 'Activation energy', min: 4, max: TOP, step: 1, get: () => bar, set: lift, say: (v) => `${say(v, 0)} kilojoule per mole` }],
  });
  stage.slider({ label: 'Temperature', color: 'a', min: 250, max: 1000, step: 10, get: () => warm, set: (v) => { warm = v; }, say: (v) => `${v} K` });
  const million = () => share() * BILLION >= 1e6;
  const go = (t, e) => () => { [warm, bar] = [t, e]; stage.update(); };
  return {
    checks: { rule: () => !stage.held && Math.abs(warm - 300) < 1 && Math.abs(faster() - 2) < 0.05, hot: () => !stage.held && bar > 48 && million(), helped: () => !stage.held && Math.abs(warm - 300) < 1 && million() },
    solve: { rule: go(300, 53.6), hot: go(1000, 53.6), helped: go(300, 15) },
  };
});
