// What makes steel hard: in iron a layer of atoms doesn't slip all at once, but in a wave, like a fold in a rug. A finger
// pulls the wave along. Carbon atoms hold it, and it takes a harder pull to get past them.
visual('chemistry-wave-in-iron', (stage) => {
  const S = 30, FIRST = 38, COLUMNS = 9, TOP = 104, START = 90, END = 332, MOST = 100, R = 11, WIDE = 54;
  // How hard the pull has to be to get past one of the carbon atoms, by how many there are. 100 is all that the finger has here.
  const NEEDS = [0, 45, 75, 125, 150], SPOTS = [[], [173], [143, 233], [113, 173, 233], [113, 143, 203, 263]];
  // shown: where the wave is drawn, which runs after it when it gets loose from a carbon atom.
  let carbon = 0, wave = START, shown = START, finger = START, tried = false, was = false;
  const spots = () => SPOTS[carbon], pull = () => finger - wave;
  /** The wave goes after the finger. At a carbon atom it stays, until the pull is hard enough. */
  function follow() {
    const way = Math.sign(pull());
    while (way && wave !== finger) {
      const next = spots().filter((x) => (x - wave) * way >= 0 && (finger - x) * way > 0).sort((a, b) => (a - b) * way)[0];
      if (next === undefined) { wave = finger; break; }
      wave = next;
      if (Math.min(Math.abs(pull()), MOST) < NEEDS[carbon]) break;
      wave = next + way * 0.5; // past it
    }
    if (Math.abs(pull()) > MOST) finger = wave + way * MOST;
    if (Math.abs(pull()) >= MOST - 1) tried = true;
  }
  /** How far an atom of the upper half has slipped: one whole place behind the wave, nothing in front of it, and in it a part. */
  const slipped = (x) => S * limit(0.5 - (x - shown) / WIDE / 2, 0, 1);

  const svg = stage.svg(360, 264, 'Rows of iron atoms. In the upper half a wave can be pulled from left to right');
  const pick = svg.add('path', { class: 'c bold dashed' });
  svg.add('line', { x1: 14, x2: 346, y1: TOP + 47, y2: TOP + 47, class: 'dashed' });
  const atoms = svg.group(), band = svg.arrow('e bold');
  const halo = svg.add('circle', { cy: 56, r: 14, class: 'e halo' }), grip = svg.add('circle', { cy: 56, r: 8, class: 'e grip' });
  svg.add('rect', { x: 62, y: 12, width: 236, height: 10, rx: 5, class: 'area plain' });
  const force = svg.add('rect', { x: 62, y: 12, height: 10, rx: 5, class: 'e solid plain' });
  svg.add('text', { x: 54, y: 22, class: 'end' }, 'pull');
  const need = svg.add('line', { y1: 8, y2: 26, class: 'c bold' });
  const run = stage.motion((s) => {
    shown += limit((wave - shown) * 14 * s, -900 * s, 900 * s);
    if (Math.abs(wave - shown) < 1) { shown = wave; run.rest(); }
    stage.draw();
  }, { go: false, held: false });
  stage.drawn(() => {
    if (was && !stage.held) finger = wave; // let go: the pull is gone, the wave stays
    was = stage.held;
    // Near by it is with the finger. Only a leap is shown as a run.
    if (stage.calm || Math.abs(wave - shown) < 12 && !run.on) shown = wave; else run.go();
    atoms.clear();
    for (let r = 0; r < 5; r++) for (let c = 0; c < COLUMNS; c++) {
      const x = FIRST + c * S, upper = r < 2, by = upper ? slipped(x) : 0, inWave = upper && by > 3 && by < S - 3;
      atoms.add('circle', { cx: x + by, cy: TOP + r * S + (r < 2 ? 0 : 4), r: R, class: `${inWave ? 'b' : 'f'} dot`, style: 'stroke-width:1.5' });
    }
    for (const x of spots()) {
      atoms.add('circle', { cx: x, cy: TOP + 47, r: 8, class: 'c dot' });
      atoms.add('text', { x, y: TOP + 51, class: 'middle on', style: 'font-size:11px' }, 'C');
    }
    svg.set(pick, { d: `M${round(shown, 1)} 78V${TOP + 47}` });
    band.to(shown, 78, finger, 78, 9);
    for (const e of [halo, grip]) svg.set(e, { cx: finger });
    svg.set(force, { width: limit(Math.abs(pull()) / MOST, 0, 1) * 236 });
    svg.show(force, Math.abs(pull()) > 2);
    svg.show(need, carbon > 0 && NEEDS[carbon] <= MOST);
    svg.set(need, { x1: 62 + NEEDS[carbon] / MOST * 236, x2: 62 + NEEDS[carbon] / MOST * 236 });
  });
  const to = (x) => { finger = limit(x, START, END); follow(); };
  stage.handle({ at: () => [finger, 56], way: 'sideways', to, axes: [{ label: 'Pull the wave', min: START, max: END, step: 2, get: () => finger, set: to, say: () => `wave at ${Math.round((wave - START) / (END - START) * 100)}%, pull ${Math.round(Math.abs(pull()))}` }] });
  const through = () => wave >= END - 4;
  stage.numbers(() => (through() ? 'The upper half has **slipped by one atom**' : spots().includes(wave) ? (NEEDS[carbon] > MOST && Math.abs(pull()) >= MOST - 1 ? 'The strongest pull, and it is **stuck**' : 'A [c:carbon] atom holds the [b:wave]') : 'Behind the [b:wave] the atoms have moved'));
  stage.stepper({ label: 'Carbon', color: 'c', min: 0, max: 4, get: () => carbon, set: (v) => { [carbon, wave, shown, finger, tried] = [v, START, START, START, false]; } });
  const put = (n) => { if (carbon !== n || through()) [carbon, wave, shown, finger, tried] = [n, START, START, START, false]; to(END); stage.update(); };
  const drag = (n) => async (film) => {
    if (carbon !== n) await film.set(1, n);
    await film.move([finger, 56], [END + 4, 56], 2.2);
    await film.wait(0.6);
  };
  return {
    checks: { iron: () => carbon === 0 && through() && !stage.held, one: () => carbon > 0 && carbon < 3 && through() && !stage.held, stuck: () => carbon >= 3 && tried && !through() },
    solve: { iron: () => put(0), one: () => put(1), stuck: () => put(3) },
    film: { iron: drag(0), one: drag(1), stuck: drag(3) },
  };
});
