// A cost that others bear: a factory makes up to ten crates, and its smoke drifts over to the neighbor's washing. Each crate has a column up (what it
// brings the factory) and one down (what its smoke costs the neighbor). Pull the edge of what is made, or set a charge and let the factory choose.
visual('economy-failures-smoke', (stage) => {
  const MOST = 10, LEFT = 30, STEP = 30, BASE = 208, UNIT = 3.1;
  const gain = (k) => 22 - 2 * k, harm = (k) => 2 * k - 1; // of crate number k, in coins
  const sum = (f, n) => Array.from({ length: n }, (_, i) => f(i + 1)).reduce((a, b) => a + b, 0);
  let made = 2, charged = 0, charge = 2;
  /** With a charge the factory makes each crate that leaves it something. */
  const crates = () => { if (!charged) return made; let n = 0; while (n < MOST && gain(n + 1) > charge) n++; return n; };
  const all = (n) => sum(gain, n) - sum(harm, n);

  const svg = stage.svg(360, 300, 'A factory whose smoke drifts to the neighbor, and for each crate a column for its gain and one for the harm');
  const scene = svg.group(), bars = svg.group(), grip = svg.group(), words = svg.group();
  const puffs = Array.from({ length: 30 }, (_, i) => { const t = ((i * 0.618) % 1); return { x: 92 + t * 236, y: 20 + t * 22 + 15 * Math.sin(i * 2.4) * (0.4 + t), r: 7 + t * 8 }; });

  function draw() {
    for (const g of [scene, bars, grip, words]) g.clear();
    const n = crates();
    // The factory, the neighbor's house and the line with washing, which gets gray.
    scene.add('path', { d: 'M8 118V74l24-14v14l24-14v14l24-14v58Z', class: 'a area' });
    scene.add('path', { d: 'M84 118V34h14v84Z', class: 'a area' });
    for (const x of [18, 42, 62]) scene.add('rect', { x, y: 88, width: 10, height: 10, class: 'a' });
    scene.add('path', { d: 'M296 118V82l26-20 26 20v36Z', class: 'c area' });
    scene.add('rect', { x: 315, y: 94, width: 14, height: 24, class: 'c' });
    scene.add('path', { d: 'M196 118V74M284 118V74M196 78Q240 86 284 78', class: 'f' });
    for (const [x, c] of [[206, 1], [232, 0], [258, 1]]) {
      const d = c ? `M${x} 81h20l5 8-6 3v20h-18v-20l-6-3Z` : `M${x} 82h18v30h-7l-2-18-2 18h-7Z`;
      scene.add('path', { d, class: 'f', style: 'fill:var(--card)' });
      scene.add('path', { d, class: 'f solid', style: `fill-opacity:${n * 0.075}` });
    }
    for (const p of puffs.slice(0, n * 3)) scene.add('circle', { cx: p.x, cy: p.y, r: p.r, class: 'f solid plain', style: 'fill-opacity:.3' });
    scene.add('line', { x1: 4, x2: 356, y1: 118, y2: 118, class: 'axis' });
    // The crates.
    for (let k = 1; k <= MOST; k++) {
      const x = LEFT + (k - 1) * STEP + 2, on = k <= n, look = on ? 'area' : 'dashed', style = on ? 'fill-opacity:.6' : 'stroke-opacity:.5';
      bars.add('rect', { x, y: BASE - gain(k) * UNIT, width: STEP - 4, height: gain(k) * UNIT, rx: 2, class: `a ${look}`, style });
      bars.add('rect', { x, y: BASE, width: STEP - 4, height: harm(k) * UNIT, rx: 2, class: `c ${look}`, style });
    }
    if (charged && charge) {
      const y = BASE - charge * UNIT;
      bars.add('line', { x1: LEFT - 6, x2: 336, y1: y, y2: y, class: 'b bold' });
      words.add('text', { x: 352, y: charge > 15 ? y + 16 : y - 5, class: 'b strong end', style: 'paint-order:stroke;stroke:var(--card);stroke-width:6px' }, `charge ${charge}`);
    }
    bars.add('line', { x1: LEFT - 6, x2: 336, y1: BASE, y2: BASE, class: 'axis' });
    const x = LEFT + n * STEP;
    words.add('text', { x: 352, y: 135, class: 'a end' }, 'gain of each crate');
    words.add('text', { x: n < 5 ? x + 22 : LEFT, y: 286, class: 'c' }, 'harm of each crate'); // on the side of the grip where there is room
    grip.add('line', { x1: x, x2: x, y1: 140, y2: 276, class: 'e bold' });
    if (!charged) { grip.add('circle', { cx: x, cy: 282, r: 14, class: 'e halo' }); grip.add('circle', { cx: x, cy: 282, r: 8, class: 'e grip' }); }
  }
  stage.drawn(draw);
  stage.numbers(() => {
    const n = crates(), paid = charged ? charge * n : 0;
    return `[a:Factory] ${say(sum(gain, n) - paid)} | ${charged ? `[b:Charge] ${paid} | ` : ''}[c:Neighbor] ${say(-sum(harm, n))} | **Together ${say(all(n))}**`;
  });
  const set = (v) => { made = limit(Math.round(v), 0, MOST); };
  const edge = stage.handle({
    at: () => [LEFT + made * STEP, 282], way: 'sideways', to: (x) => set((x - LEFT) / STEP),
    axes: [{ label: 'Crates that are made', min: 0, max: MOST, step: 1, get: () => made, set }],
  });
  stage.choice({ label: 'Who decides', options: ['You decide', 'With a charge'], get: () => charged, set: (i) => { charged = i; } });
  const slider = stage.slider({ label: 'Charge for each crate, in coins', color: 'b', min: 0, max: 20, get: () => charge, set: (v) => { charge = v; } });
  const again = () => { edge.show(!charged); slider.show(!!charged); };
  stage.again.push(again);
  again();
  return {
    checks: { own: () => !charged && made === MOST, both: () => !charged && made === 5, charge: () => charged === 1 && crates() === 5 },
    solve: {
      own: () => { charged = 0; made = MOST; stage.update(); },
      both: () => { charged = 0; made = 5; stage.update(); },
      charge: () => { charged = 1; charge = 11; stage.update(); },
    },
  };
});
