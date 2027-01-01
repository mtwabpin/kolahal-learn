// Tracks side by side on a disk, each as wide as the head writes. They are pushed together until they overlap like tiles, and then one of them is written again.
visual('computers-disk-tiles', (stage) => {
  const W = 360, H = 272, LEFT = 14, WIDE = 66, ROOM = W - 2 * LEFT, NARROW = 22, TOP = 62, TALL = 96, PULL = 4, INK = 'stroke:none;fill:var(--text)';
  let pitch = WIDE, chosen = 2; // pitch: from the left edge of one track to that of the next. chosen: the track that is written again, or 0

  // ---- What fits, and what is destroyed ----

  const count = () => 1 + Math.floor((ROOM - WIDE) / pitch + 1e-9);
  /** Writing track k covers all up to k + 1, k + 2 …: the ones whose place begins under the head. */
  const hit = (k) => Array.from({ length: count() }, (_, i) => i + 1).filter((n) => n > k && (n - k) * pitch < WIDE - 1e-9);
  /** All that has to be written again: what was hit, and what is hit by writing that again. */
  const again = (k) => { const all = new Set(), todo = [...hit(k)]; while (todo.length) { const n = todo.shift(); if (!all.has(n)) { all.add(n); todo.push(...hit(n)); } } return all; };

  // ---- The picture ----

  const X = (n) => LEFT + (n - 1) * pitch;
  const svg = stage.svg(W, H, 'Tracks on a disk side by side, later ones over earlier ones, and under them the head that writes'), g = svg.group();
  stage.drawn(() => {
    g.clear();
    const n = count(), gone = again(chosen), first = new Set(hit(chosen));
    g.add('text', { x: LEFT, y: 16, class: 'strong' }, 'A piece of the disk, from above');
    g.add('rect', { x: LEFT, y: TOP, width: ROOM, height: TALL, rx: 4, class: 'f dashed', style: 'stroke-opacity:.6' });
    for (let k = 1; k <= n; k++) {
      const c = k === chosen ? 'd' : gone.has(k) ? 'c' : 'a', see = k === n ? WIDE : Math.min(pitch, WIDE);
      g.add('rect', { x: X(k), y: TOP, width: WIDE - 1, height: TALL, rx: 4, style: 'fill:var(--card);stroke:none' });
      g.add('rect', { x: X(k), y: TOP, width: WIDE - 1, height: TALL, rx: 4, class: `${c} area${k === chosen ? ' bold' : ''}` });
      g.add('text', { x: X(k) + see / 2, y: TOP + 54, class: `middle${k === chosen || gone.has(k) ? ' strong' : ''}`, style: INK }, k);
      if (first.has(k)) g.add('path', { d: `M${X(k) + see / 2 - 5} ${TOP + 70}l10 10m0 -10l-10 10`, class: 'c bold' });
    }
    const px = X(PULL + 1);
    g.add('path', { d: `M${px} 42V${TOP}`, class: 'e bold' });
    g.add('circle', { cx: px, cy: 40, r: 14, class: 'e halo' });
    g.add('circle', { cx: px, cy: 40, r: 8, class: 'e grip' });
    const hx = X(chosen) + WIDE / 2, y = TOP + TALL + 8;
    g.add('path', { d: `M${hx - WIDE / 2} ${y}H${hx + WIDE / 2}L${hx + 14} ${y + 20}H${hx - 14}Z`, class: 'd area bold' });
    g.add('path', { d: `M${hx} ${y + 20}V${y + 28}`, class: 'd bold' });
    g.add('circle', { cx: hx, cy: y + 38, r: 14, class: 'd halo' });
    g.add('circle', { cx: hx, cy: y + 38, r: 8, class: 'd grip' });
    const text = gone.size ? `Writing track ${chosen} again: ${gone.size} more to write` : `Writing track ${chosen} again: no other is touched`;
    g.add('text', { x: W / 2, y: 246, class: `middle strong ${gone.size ? 'c' : 'd'}` }, text);
    g.add('text', { x: W / 2, y: 264, class: 'middle' }, 'crosses: under the head, destroyed at once');
  });

  // ---- What can be moved ----

  const setPitch = (v) => { pitch = limit(v, NARROW, WIDE); chosen = Math.min(chosen, count()); };
  const setTrack = (v) => { chosen = limit(Math.round(v), 1, count()); };
  stage.handle({
    at: () => [X(PULL + 1), 40], way: 'sideways', to: (x) => setPitch((x - LEFT) / PULL),
    axes: [{ label: 'From one track to the next', min: NARROW, max: WIDE, step: 1, get: () => Math.round(pitch), set: setPitch }],
  });
  stage.handle({
    at: () => [X(chosen) + WIDE / 2, TOP + TALL + 46], way: 'sideways', to: (x) => setTrack((x - WIDE / 2 - LEFT) / pitch + 1),
    axes: [{ label: 'Track that is written again', min: 1, max: 13, step: 1, get: () => chosen, set: setTrack }],
  });
  stage.numbers(() => `Tracks **${count()}** | [c:to write again] **${again(chosen).size}**`);
  const go = (p, k) => () => { [pitch, chosen] = [p, k]; stage.update(); };
  return {
    checks: { more: () => count() >= 10, middle: () => count() >= 7 && chosen === 4, last: () => count() >= 7 && chosen === count() },
    solve: { more: go(NARROW, 2), middle: go(NARROW, 4), last: go(NARROW, 13) },
  };
});
