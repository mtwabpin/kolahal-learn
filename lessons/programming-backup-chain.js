// A week of backups: a full one on Sunday and a piece for each day after it. A finger pulls to a day, and the pieces that it needs light up.
visual('programming-backup-chain', (stage) => {
  const W = 360, H = 276, DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], FULL = 60, DAILY = 10, BASE = 168, INK = 'stroke:none;fill:var(--text)';
  let kind = 0, day = 0, bad = Array(7).fill(false); // kind: 1 when each piece has all changes since Sunday
  const size = (k) => (!k ? FULL : kind ? DAILY * k : DAILY);
  /** The pieces that are needed for a day. */
  const needs = (d = day) => (!d ? [0] : kind ? [0, d] : Array.from({ length: d + 1 }, (_, k) => k));
  const broken = () => needs().find((k) => bad[k]), sum = (list) => list.reduce((s, k) => s + size(k), 0);
  const X = (k) => 36 + 48 * k, TRACK = 244;
  const svg = stage.svg(W, H, 'Seven pieces of a backup, one for each day from Sunday to Saturday, and which of them are needed for the chosen day');
  stage.view.root.setAttribute('role', 'group');
  const g = svg.group(), arrows = DAYS.map(() => svg.arrow('e bold')), over = svg.group();
  const hit = (k) => { bad[k] = !bad[k]; };
  const keys = DAYS.map((name, k) => {
    const e = svg.add('rect', { x: X(k) - 24, y: 20, width: 48, height: 176, class: 'plain', role: 'switch', tabindex: 0, 'aria-label': `Damage the piece of ${name}`, style: 'pointer-events:all;cursor:pointer' });
    e.addEventListener('keydown', (key) => { if (key.key === 'Enter' || key.key === ' ') { key.preventDefault(); hit(k); stage.update(); } });
    return e;
  });
  stage.drawn(() => {
    g.clear();
    over.clear();
    const list = needs(), stop = broken();
    g.add('text', { x: 12, y: 14 }, 'Pieces of the backup, in GB');
    DAYS.forEach((name, k) => {
      const tall = size(k) * 2, y = BASE - tall, on = list.includes(k);
      g.add('rect', { x: X(k) - 20, y, width: 40, height: tall, rx: 5, class: bad[k] ? 'c dashed bold' : on ? `${k ? 'd' : 'a'} area bold` : 'f area plain' });
      g.add('text', { x: X(k), y: y - 6, class: 'middle', style: on ? INK : null }, size(k));
      if (bad[k]) g.add('path', { d: `M${X(k) - 7} ${BASE - 17}l14 14m0 -14l-14 14`, class: 'c bold' });
      g.add('text', { x: X(k), y: BASE + 18, class: `middle ${k === day ? 'strong' : ''}`, style: on ? INK : null }, name.slice(0, 3));
      keys[k].setAttribute('aria-checked', bad[k]);
      // Each piece needs the one that it was compared with.
      const to = kind ? 0 : k - 1;
      if (k && on) arrows[k].to(X(k) - 6, BASE + 34, X(to) + 6, BASE + 34);
      else arrows[k].show(false);
    });
    g.add('path', { d: `M${X(0)} ${TRACK}H${X(6)}`, class: 'axis' });
    for (let k = 0; k < 7; k++) g.add('circle', { cx: X(k), cy: TRACK, r: 3, class: 'f solid' });
    over.add('path', { d: `M${X(day)} ${TRACK - 10}V${BASE + 40}`, class: 'e' });
    over.add('circle', { cx: X(day), cy: TRACK, r: 9, class: `${stop === undefined ? 'e' : 'c'} grip` });
  });
  const go = (d) => { day = limit(Math.round(d), 0, 6); };
  stage.handle({
    at: () => [X(day), TRACK], way: 'sideways', to: (x) => go((x - X(0)) / 48),
    axes: [{ label: 'Go back to the state of', min: 0, max: 6, step: 1, get: () => day, set: go, say: (v) => DAYS[v] }],
  });
  stage.tap((x, y) => { const k = Math.round((x - X(0)) / 48); if (y > 20 && y < BASE + 24 && k >= 0 && k < 7) { hit(k); stage.update(); } });
  stage.numbers(() => { const n = needs(), b = broken(); return b === undefined ? `${DAYS[day]} needs **${n.length}** piece${n.length > 1 ? 's' : ''}, **${sum(n)} GB**` : `${DAYS[day]} can't be read: **${DAYS[b]}** is damaged`; });
  stage.choice({ label: 'What each piece holds', options: ['Since yesterday', 'Since Sunday'], get: () => kind, set: (v) => { kind = v; } });
  const start = () => { [day, bad] = [0, Array(7).fill(false)]; };
  stage.buttons([['Start again', start]]);
  const to = (k, d, ...list) => () => { start(); kind = k; day = d; for (const b of list) hit(b); stage.update(); };
  const only = (k) => bad.every((b, i) => b === (i === k));
  return {
    checks: { thursday: () => !kind && day === 4 && broken() === undefined, last: () => !kind && only(2) && day === 1, since: () => kind === 1 && day === 4 && broken() === undefined },
    solve: { thursday: to(0, 4), last: to(0, 1, 2), since: to(1, 4, 2) },
    film: {
      thursday: (film) => film.set(0, 4),
      last: async (film) => { await film.tap(X(2), BASE - 10); await film.wait(0.6); await film.set(0, 1); },
      since: async (film) => { await film.press('Since Sunday', 0.3); await film.set(0, 4); },
    },
  };
});
