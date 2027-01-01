// Why an update wants a restart: what runs is a copy in memory. An update changes the files on the disk, and the copies stay as they are until they are
// closed and started again. The core carries all the others, so it can't be changed without taking them down.
visual('computers-own-restart', (stage) => {
  const BLOCKS = {
    mail: { name: 'Mail', w: 82, run: [55, 114], file: [292, 104] },
    music: { name: 'Music', w: 82, run: [145, 114], file: [292, 166] },
    core: { name: 'Core', w: 174, run: [100, 166], file: [292, 228] },
  };
  const IDS = Object.keys(BLOCKS), CUT = 212;
  let disk, runs, drag = null, led = false; // runs: the version that is in memory, or 0 when it is closed
  function again() { disk = 1; runs = { mail: 1, music: 1, core: 1 }; drag = null; }
  again();
  const place = (id) => (drag?.id === id ? [drag.x, drag.y] : runs[id] ? BLOCKS[id].run : BLOCKS[id].file);
  function close(id) { if (id === 'core') runs = { mail: 0, music: 0, core: 0 }; else runs[id] = 0; }
  function start(id) { if (!runs[id] && (id === 'core' || runs.core)) runs[id] = disk; }
  function settle() {
    if (!drag || stage.held || led) return;
    const { id, x } = drag;
    drag = null;
    if (x > CUT) close(id); else start(id);
  }

  const svg = stage.svg(360, 290, 'On the left the memory, where two apps stand on the core. On the right the disk with the files of all three');
  const mix = (part) => `fill:color-mix(in srgb, var(--c) ${part}%, var(--card))`;
  svg.add('rect', { x: 2, y: 30, width: 196, height: 196, rx: 16, class: 'a', style: `${mix(9)}` });
  svg.add('text', { x: 100, y: 20, class: 'middle strong' }, 'Running, in memory');
  svg.add('rect', { x: 226, y: 30, width: 132, height: 232, rx: 16, class: 'f', style: `${mix(12)}` });
  svg.add('text', { x: 292, y: 20, class: 'middle strong' }, 'Files on the disk');
  const note = svg.add('text', { x: 292, y: 56, class: 'middle', style: 'fill:var(--text)' });
  const empty = svg.group(), files = svg.group(), moving = svg.group();
  svg.add('path', { d: 'M12 200H188', class: 'f heavy' });
  svg.add('text', { x: 100, y: 219, class: 'middle' }, 'the computer');
  const C = (v) => (v === 2 ? 'd' : 'b');
  function block(g, id, x, y, v, look = 1) {
    const w = look === 1 ? BLOCKS[id].w : 104, c = C(v), b = g.group({ transform: `translate(${round(x, 1)} ${round(y, 1)})` });
    b.add('rect', { x: -w / 2, y: -25, width: w, height: 50, rx: look === 1 ? 10 : 5, class: c, style: `${mix(look === 1 ? 34 : 12)};stroke-width:${look === 1 ? 2.5 : 1.5}` });
    b.add('text', { x: 0, y: -3, class: 'middle strong', style: 'fill:var(--text);stroke:none' }, BLOCKS[id].name);
    b.add('text', { x: 0, y: 15, class: `${c} middle`, style: 'stroke:none;font-weight:600' }, `version ${v}`);
  }
  function draw() {
    settle();
    for (const g of [empty, files, moving]) g.clear();
    svg.set(note, {}, disk === 2 ? 'updated' : 'before the update');
    for (const id of IDS) {
      const { w, run, file } = BLOCKS[id];
      block(files, id, ...file, disk, 0);
      if (!runs[id] || drag?.id === id) { empty.add('rect', { x: run[0] - w / 2, y: run[1] - 25, width: w, height: 50, rx: 10, class: 'f dashed' }); if (!runs[id] && drag?.id !== id) empty.add('text', { x: run[0], y: run[1] + 4, class: 'middle' }, id !== 'core' && !runs.core ? 'needs the core' : 'closed'); }
    }
    for (const id of IDS) {
      if (!runs[id] && drag?.id !== id) continue;
      let [x, y] = place(id);
      // What stands on the core comes along.
      if (drag?.id === 'core' && runs.core && id !== 'core') [x, y] = [x + drag.x - BLOCKS.core.run[0], y + drag.y - BLOCKS.core.run[1]];
      block(moving, id, x, y, runs[id] || disk);
      moving.add('circle', { cx: x, cy: y - 25, r: 6.5, class: 'e grip' });
    }
    for (const id of IDS) if (!runs[id] && drag?.id !== id) { const [x, y] = BLOCKS[id].file; files.add('circle', { cx: x, cy: y - 25, r: 6.5, class: 'e grip' }); }
  }
  stage.drawn(draw);
  const old = () => IDS.filter((id) => runs[id] === 1);
  stage.numbers(() => (!runs.core ? 'Nothing runs: the screen is dark' : disk === 1 ? 'Everything is version 1' : old().length ? `Still running as [b:version 1]: ${old().map((id) => BLOCKS[id].name).join(', ')}` : '[d:Everything that runs is version 2]'));
  for (const id of IDS) {
    stage.handle({
      at: () => place(id), to: (x, y) => { drag = { id, x: limit(x, 44, 316), y: limit(y, 56, 236) }; },
      axes: [{ label: BLOCKS[id].name, min: 0, max: 1, step: 1, get: () => (runs[id] ? 1 : 0), set: (v) => { drag = null; if (v > 0.5) start(id); else close(id); }, say: () => (runs[id] ? `runs, version ${runs[id]}` : 'closed') }],
    });
  }
  stage.buttons([['Install the update', () => { disk = 2; }], ['Start over', again]]);
  const film = (...moves) => async (f) => {
    for (const m of moves) {
      if (m === 'install') { await f.press('Install the update', 0.8); continue; }
      const [id, up] = m, from = up ? BLOCKS[id].file : BLOCKS[id].run, to = up ? BLOCKS[id].run : BLOCKS[id].file;
      await f.move(from, to, 0.8, (x, y) => { led = true; drag = { id, x, y }; });
      led = false;
      drag = null;
      if (up) start(id); else close(id);
      stage.update();
      await f.wait(0.5);
    }
  };
  const still = () => !drag;
  return {
    checks: { files: () => still() && disk === 2 && old().length > 0, mail: () => still() && disk === 2 && runs.mail === 2, core: () => still() && disk === 2 && runs.core === 2 && runs.mail === 2 && runs.music === 2 },
    solve: {
      files: () => { again(); disk = 2; stage.update(); }, mail: () => { again(); disk = 2; runs.mail = 2; stage.update(); }, core: () => { disk = 2; runs = { mail: 2, music: 2, core: 2 }; drag = null; stage.update(); },
    },
    film: { files: film('install'), mail: film(['mail', 0], ['mail', 1]), core: film(['core', 0], ['core', 1], ['mail', 1], ['music', 1]) },
  };
});
