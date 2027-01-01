// Two programs need the same two locks. A finger pulls each along its steps; a lock that the other one has stops it, and so both can get stuck.
visual('programming-process-deadlock', (stage) => {
  const W = 360, H = 300, TOP = 66, GAP = 58, LEFT = 30, RIGHT = 330, INK = 'stroke:none;fill:var(--text)';
  const NAMES = ['Video call', 'Recorder'], PLACE = [TOP + GAP * 0.6, TOP + GAP * 2.1];
  const ORDERS = [[[0, 1], [1, 0]], [[0, 1], [0, 1]]]; // which lock each of them takes first and second
  let same = 0, at = [0, 0], asked = [false, false], met = false; // at: 0 before the first lock, 1 has one, 2 has both, 3 gave both back. asked: pulled on, but the other one had the lock. met: that happened

  const order = (i) => ORDERS[same][i];
  const has = (i, lock) => at[i] < 3 && order(i).indexOf(lock) < at[i];
  const holder = (lock) => [0, 1].find((i) => has(i, lock)) ?? -1;
  /** The lock that program i needs next and the other one has, or −1. */
  const blocked = (i) => { const l = order(i)[at[i]]; return l !== undefined && holder(l) === 1 - i ? l : -1; };
  /** One that has a lock wants the next at once. One that hasn't begun waits only when it was pulled. */
  const waits = (i) => (at[i] > 0 || asked[i] ? blocked(i) : -1);
  const stuck = () => blocked(0) >= 0 && blocked(1) >= 0;
  /** Pulls program i on to step v, as far as it gets. There is no way back. */
  function pull(i, v) {
    while (at[i] < Math.min(3, Math.round(v))) { if (blocked(i) >= 0) { asked[i] = met = true; break; } at[i]++; asked[i] = false; }
  }
  const again = () => { [at, asked, met] = [[0, 0], [false, false], false]; };

  const Y = (k) => TOP + k * GAP, railX = (i) => (i ? RIGHT : LEFT);
  const svg = stage.svg(W, H, 'Two programs at the sides with their steps, and two locks between them, camera and microphone');
  const g = svg.group(), holds = [0, 1].map(() => [svg.arrow('a bold'), svg.arrow('b bold')]), wants = [svg.arrow('c dashed bold'), svg.arrow('c dashed bold')], top = svg.group();
  stage.drawn(() => {
    g.clear();
    top.clear();
    [0, 1].forEach((i) => {
      const c = 'ab'[i], x = railX(i), side = i ? -1 : 1;
      g.add('rect', { x: i ? 246 : 6, y: 8, width: 108, height: 30, rx: 15, class: `${c} area bold` });
      g.add('text', { x: i ? 300 : 60, y: 28, class: 'strong middle', style: INK }, NAMES[i]);
      g.add('path', { d: `M${x} ${Y(0)}V${Y(3)}`, class: 'grid', style: 'stroke-width:6' });
      if (at[i]) g.add('path', { d: `M${x} ${Y(0)}V${Y(at[i])}`, class: c, style: 'stroke-width:6' });
      ['start', order(i)[0] ? 'mic' : 'camera', order(i)[1] ? 'mic' : 'camera', 'done'].forEach((words, k) => {
        g.add('circle', { cx: x, cy: Y(k), r: 5, class: k <= at[i] ? `${c} dot` : 'f dot' });
        g.add('text', { x: x + side * 20, y: Y(k) + 5, class: i ? 'end' : '', style: k === at[i] ? `${INK};font-weight:600` : null }, words);
      });
    });
    [0, 1].forEach((l) => {
      const y = PLACE[l], who = holder(l), c = who < 0 ? 'f' : 'ab'[who];
      g.add('path', { d: `M168 ${y - 16}v-9a12 12 0 0 1 24 0v${who < 0 ? 2 : 9}`, class: `${c} heavy` });
      g.add('rect', { x: 146, y: y - 16, width: 68, height: 38, rx: 8, class: `${c} area bold` });
      g.add('text', { x: 180, y: y + 8, class: 'middle', style: INK }, l ? 'Mic' : 'Camera');
      [0, 1].forEach((i) => {
        if (who !== i) return holds[l][i].show(false);
        const k = order(i).indexOf(l) + 1;
        holds[l][i].to(i ? 216 : 144, y + 3, i ? 264 : 97, Y(k), 10);
      });
    });
    [0, 1].forEach((i) => {
      const l = waits(i);
      if (l < 0) wants[i].show(false); else wants[i].to(i ? 264 : 97, Y(at[i] + 1), i ? 217 : 143, PLACE[l] + 3, 11);
      top.add('circle', { cx: railX(i), cy: Y(at[i]), r: 14, class: `${'ab'[i]} halo` });
      top.add('circle', { cx: railX(i), cy: Y(at[i]), r: 8, class: `${'ab'[i]} grip` });
    });
    const words = stuck() ? 'Each waits for what the other one has' : at[0] === 3 && at[1] === 3 ? 'Both are done' : [0, 1].filter((i) => waits(i) >= 0).map((i) => `${NAMES[i]} waits`)[0] ?? '';
    top.add('text', { x: 180, y: 280, class: `middle strong ${stuck() ? 'c' : ''}` }, words);
  });
  [0, 1].forEach((i) => stage.handle({
    at: () => [railX(i), Y(at[i])], way: 'upright', to: (x, y) => pull(i, (y - TOP) / GAP),
    axes: [{ label: `Steps of ${NAMES[i]}`, min: 0, max: 3, step: 1, get: () => at[i], set: (v) => pull(i, v) }],
  }));
  stage.choice({ label: 'Order of the locks', options: ['Different order', 'Same order'], get: () => same, set: (v) => { if (v !== same) again(); same = v; } });
  stage.buttons([['Start again', again]]);
  const go = (s, ...pulls) => () => { same = s; again(); for (const [i, v] of pulls) pull(i, v); stage.update(); };
  const both = () => at[0] === 3 && at[1] === 3;
  return {
    checks: { stuck, through: () => !same && both(), same: () => same === 1 && met && both() },
    solve: { stuck: go(0, [0, 1], [1, 1]), through: go(0, [0, 3], [1, 3]), same: go(1, [0, 1], [1, 1], [0, 3], [1, 3]) },
    film: {
      stuck: async (film) => { await film.set(0, 1); await film.set(1, 1); },
      through: async (film) => { await film.press('Start again'); await film.set(0, 3); await film.set(1, 3); },
      same: async (film) => { await film.press('Same order'); await film.set(0, 1); await film.move([RIGHT, Y(0)], [RIGHT, Y(1)], 0.8); await film.set(0, 3); await film.set(1, 3); },
    },
  };
});
