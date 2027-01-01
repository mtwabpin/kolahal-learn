// A kitchen with a microwave oven and a router, and under it a map of what is in the air: pitch to the right, time downward. A finger moves the Wi-Fi to another channel.
visual('things-calls-oven', (stage) => {
  // Times in ms. An oven on 50 Hz runs in each 20 ms for 10 and rests for 10. While it runs, its pitch wanders, and as it starts and stops it splutters over the whole band.
  const ROUND = 20, RUN = 10, SPLASH = 0.9, EVERY = 2, LONG = 1.5, WIDE = 20, SHOWN = 48;
  let on = false, five = false, channel = 9, high = 3, slide = 0;
  const middle = () => (five ? 5180 + high * 20 : 2407 + 5 * channel);
  /** From which pitch to which, in MHz, the oven is heard at a moment of its round. Nothing in its pause. */
  function oven(t) {
    if (!on || five || t >= RUN) return null;
    if (t < SPLASH || t > RUN - SPLASH) return [2400, 2500];
    const c = 2436 + 26 * Math.sin((t - SPLASH) / (RUN - 2 * SPLASH) * Math.PI);
    return [c - 6, c + 6];
  }
  /** Whether a block that begins at t is broken: the oven was in its channel at some moment of it. */
  const broken = (t) => { for (let k = 0; k <= 15; k++) { const o = oven((t + k / 15 * LONG) % ROUND); if (o && o[1] > middle() - WIDE / 2 && o[0] < middle() + WIDE / 2) return true; } return false; };
  const starts = Array.from({ length: ROUND / EVERY }, (_, i) => i * EVERY + 0.25), lost = () => starts.filter(broken).length / starts.length;
  const fewest = () => { const now = channel; let least = 1; for (channel = 1; channel <= 11; channel++) least = Math.min(least, lost()); channel = now; return least; };

  const W = 360, H = 326, L = 8, R = 352, TOP = 148, LOW = 306, from = () => (five ? 5160 : 2400), X = (f) => L + (f - from()) / 100 * (R - L), Y = (t) => TOP + t / SHOWN * (LOW - TOP);
  const svg = stage.svg(W, H, 'A microwave oven, a router and a phone, and a map of pitch and time with the oven\'s noise and the blocks of the Wi-Fi');
  const cut = svg.add('clipPath', { id: 'oven-map' });
  cut.append(svg.add('rect', { x: L, y: TOP, width: R - L, height: LOW - TOP, rx: 8 }));
  // The oven: its door with the mesh, a cup on the plate, and the panel.
  svg.add('path', { d: 'M4 104H356', class: 'f bold' });
  svg.add('rect', { x: 10, y: 24, width: 126, height: 76, rx: 8, class: 'f area bold' });
  const room = svg.add('rect', { x: 20, y: 34, width: 80, height: 56, rx: 5, class: 'b' });
  svg.add('path', { d: Array.from({ length: 9 }, (_, i) => `M${26 + i * 8.5} 38V86`).join('') + Array.from({ length: 6 }, (_, i) => `M24 ${40 + i * 9}H96`).join(''), class: 'f', style: 'stroke-dasharray:1.5 4;stroke-opacity:.8' });
  svg.add('path', { d: 'M36 84H84', class: 'f heavy' });
  const cup = svg.group();
  cup.add('path', { d: 'M-9 -18H9V-2Q9 2 5 2H-5Q-9 2 -9 -2ZM9 -14Q17 -14 17 -9T9 -5', class: 'e area bold' });
  svg.add('path', { d: 'M107 84V40', class: 'f bold' });
  svg.add('circle', { cx: 121, cy: 48, r: 7, class: 'f' }); svg.add('path', { d: 'M114 66h14M114 74h14M114 82h14', class: 'f bold' });
  const leak = svg.add('path', { class: 'b bold' });
  // The router and the phone.
  svg.add('rect', { x: 196, y: 84, width: 52, height: 14, rx: 5, class: 'a area bold' });
  svg.add('path', { d: 'M206 84V58M238 84V58', class: 'a bold' });
  svg.add('path', { d: 'M214 62Q222 54 230 62M209 54Q222 41 235 54', class: 'a' });
  svg.add('rect', { x: 306, y: 40, width: 34, height: 60, rx: 6, class: 'f bold', style: 'fill:var(--card)' });
  const pixels = Array.from({ length: 20 }, (_, i) => svg.add('rect', { x: 311 + i % 4 * 6, y: 47 + Math.floor(i / 4) * 9, width: 6, height: 9, class: `${'aaaaabaaebeeedddddde'[i]} solid plain` }));
  svg.add('path', { d: 'M256 78H296', class: 'a dashed bold' }); svg.add('text', { x: 276, y: 70, class: 'middle a strong' }, 'Wi-Fi');

  svg.add('rect', { x: L, y: TOP, width: R - L, height: LOW - TOP, rx: 8, class: 'f area plain', style: 'fill-opacity:.1' });
  const map = svg.group({ 'clip-path': 'url(#oven-map)' }), strip = map.add('rect', { y: TOP, height: LOW - TOP, class: 'a area plain', style: 'fill-opacity:.14' });
  const move = map.group(), noise = move.add('path', { class: 'b solid plain', style: 'fill-opacity:.75' }), good = move.add('path', { class: 'a solid plain' }), bad = move.add('path', { class: 'c solid plain' });
  const halo = svg.add('circle', { r: 14, class: 'a halo' }), grip = svg.add('circle', { r: 8, class: 'a grip' });
  const ends = [svg.add('text', { x: L, y: H - 4 }), svg.add('text', { x: R, y: H - 4, class: 'end' })];
  svg.add('text', { x: 180, y: H - 4, class: 'middle' }, 'pitch');
  function draw() {
    const c = middle();
    svg.set(strip, { x: X(c - WIDE / 2), width: X(c + WIDE / 2) - X(c - WIDE / 2) });
    let n = '', g = '', b = '';
    for (let k = 0; k < 4; k++) {
      const t0 = k * ROUND;
      if (on && !five) {
        const line = Array.from({ length: 21 }, (_, i) => SPLASH + i / 20 * (RUN - 2 * SPLASH)).map((t) => [t, oven(t)]);
        n += `M${X(2400)} ${round(Y(t0))}H${X(2500)}V${round(Y(t0 + SPLASH))}H${X(2400)}ZM${X(2400)} ${round(Y(t0 + RUN - SPLASH))}H${X(2500)}V${round(Y(t0 + RUN))}H${X(2400)}Z`;
        const edge = (i) => line.map(([t, o]) => `${round(X((o ?? [2430, 2442])[i]), 1)} ${round(Y(t0 + t), 1)}`);
        n += `M${edge(0).join('L')}L${edge(1).reverse().join('L')}Z`;
      }
      for (const s of starts) { const d = `M${round(X(c - 8), 1)} ${round(Y(t0 + s), 1)}H${round(X(c + 8), 1)}v${round(Y(LONG) - Y(0), 1)}H${round(X(c - 8), 1)}Z`; if (broken(s)) b += d; else g += d; }
    }
    svg.set(noise, { d: n }); svg.set(good, { d: g }); svg.set(bad, { d: b });
    svg.set(move.root, { transform: `translate(0 ${round(Y(0) - Y(slide), 1)})` });
    for (const e of [halo, grip]) svg.set(e, { cx: X(c), cy: TOP - 16 });
    svg.set(ends[0], {}, five ? '5,160 MHz' : '2,400 MHz'); svg.set(ends[1], {}, five ? '5,260 MHz' : '2,500 MHz');
    svg.set(room, { class: on ? 'b area' : 'f', style: on ? 'fill-opacity:.55' : '' });
    svg.set(leak, { d: on ? 'M142 44Q150 62 142 80M150 36Q162 62 150 88M159 28Q174 62 159 96' : '' });
    svg.set(cup.root, { transform: `translate(58 80)` });
    const lot = Math.round(20 * (1 - lost()));
    pixels.forEach((e, i) => svg.show(e, i < lot));
  }
  stage.motion((s) => { slide = (slide + s * 9) % ROUND; draw(); });
  stage.drawn(draw);
  const set = (v) => { if (five) high = limit(Math.round(v), 0, 3); else channel = limit(Math.round(v), 1, 11); };
  stage.handle({ at: () => [X(middle()), TOP - 16], way: 'sideways', to: (x) => set(five ? (from() + (x - L) / (R - L) * 100 - 5180) / 20 : (from() + (x - L) / (R - L) * 100 - 2407) / 5),
    axes: [{ label: 'Channel of the Wi-Fi', min: 0, max: 11, step: 1, get: () => (five ? high : channel), set, say: () => `${middle()} MHz` }] });
  stage.numbers(() => `[a:Channel] ${five ? 36 + high * 4 : channel} | [c:broken] ${say(lost() * 100, 0)}% of the blocks, sent once more`);
  stage.choice({ label: 'Band of the Wi-Fi', options: ['2.4 GHz', '5 GHz'], get: () => (five ? 1 : 0), set: (v) => { five = v === 1; } });
  stage.buttons([[() => (on ? 'Switch the oven off' : 'Switch the oven on'), () => { on = !on; }]]);
  const put = (o, f, c) => () => { on = o; five = f; if (c) channel = c; stage.update(); };
  return {
    checks: { on: () => on && !five, free: () => on && !five && lost() <= fewest() && lost() < 0.3, five: () => on && five },
    solve: { on: put(true, false, 9), free: put(true, false, 1), five: put(true, true) },
    film: { on: async (f) => { await f.press('Switch the oven on', 1.6); } },
  };
});
