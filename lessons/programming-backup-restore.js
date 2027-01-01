// Two days on a line: backups, a disk that breaks, the work since the last good backup, and how long the way back takes.
visual('programming-backup-restore', (stage) => {
  const W = 360, H = 236, END = 60, DAYS = 48, EVERY = [1, 2, 3, 4, 6, 8, 12, 24], AMOUNT = 360, SPEED = [10, 100], INK = 'stroke:none;fill:var(--text)';
  let every = 6, broke = 41.5, from = 0, looked = false, fault = true; // every: index in EVERY. broke: the hour. from: 0 over the internet, 1 from a disk at home. fault: backups after hour 12 are empty
  const gap = () => EVERY[every], times = () => Array.from({ length: Math.floor(broke / gap()) + 1 }, (_, k) => k * gap());
  const bad = (t) => fault && t > 12;
  /** The last backup that seems good: an empty one seems so until somebody has read it back. */
  const last = () => times().filter((t) => !(looked && bad(t))).at(-1), lost = () => broke - last();
  const back = () => AMOUNT * 1000 / SPEED[from] / 3600; // GB to MB, then seconds to hours
  const X = (h) => 14 + h * 5.5, LINE = 74, MARK = 118;
  const svg = stage.svg(W, H, 'A time line from Monday to Wednesday with backups, the moment a disk breaks, the work that is lost and the time until all is back');
  const g = svg.group();
  const text = (x, y, words, c = '', style = INK) => g.add('text', { x, y, class: c, style }, words);
  const hours = (n) => `${round(n, 1)} h`, clock = (h) => `${String(Math.floor(h) % 24).padStart(2, '0')}:30`;
  stage.drawn(() => {
    g.clear();
    for (let d = 0; d < 3; d++) {
      g.add('rect', { x: X(24 * d), y: 20, width: (d < 2 ? 24 : 12) * 5.5 - 2, height: 26, rx: 5, class: 'f area plain' });
      text(X(24 * d) + 8, 38, ['Monday', 'Tuesday', 'Wed.'][d]);
    }
    text(14, 62, 'Backups', '', null);
    g.add('path', { d: `M${X(0)} ${LINE + 8}H${X(END)}`, class: 'axis' });
    const big = gap() > 2;
    for (const t of times()) {
      const wrong = looked && bad(t);
      if (wrong) g.add('path', { d: `M${X(t) - 6} ${LINE + 2}l12 12m0 -12l-12 12`, class: 'c bold' });
      else g.add('circle', { cx: X(t), cy: LINE + 8, r: big ? 6 : 2.2, class: looked || !fault ? 'd solid' : 'd area bold' });
    }
    g.add('rect', { x: X(last()), y: MARK - 16, width: X(broke) - X(last()), height: 32, rx: 4, class: 'c area bold' });
    text(X(broke) + 16, MARK + 5, `${hours(lost())} lost`, 'strong');
    g.add('rect', { x: X(broke), y: 166, width: back() * 5.5, height: 32, rx: 4, class: 'b area bold' });
    text(X(broke) - 8, 187, `${hours(back())} until all is back`, 'end strong');
    g.add('path', { d: `M${X(broke)} 48V208`, class: 'e bold' });
    g.add('circle', { cx: X(broke), cy: MARK, r: 9, class: 'e grip' });
    text(X(broke), 226, `A disk breaks: ${clock(broke)}`, 'middle');
  });
  const go = (h) => { broke = limit(Math.floor(h) + 0.5, 25.5, 46.5); };
  stage.handle({
    at: () => [X(broke), MARK], way: 'sideways', to: (x) => go((x - 14) / 5.5),
    axes: [{ label: 'When the disk breaks', min: 25.5, max: 46.5, step: 1, get: () => broke, set: go, say: (v) => `Tuesday, ${clock(v)}` }],
  });
  stage.numbers(() => (looked && fault ? 'Backups on Tuesday: **empty**' : fault ? 'Nobody has read these backups back yet' : 'These backups have been read back'));
  stage.slider({ label: 'A backup every', color: 'd', min: 0, max: EVERY.length - 1, step: 1, get: () => every, set: (v) => { every = v; }, say: (v) => (v ? `${EVERY[v]} hours` : 'hour') });
  stage.choice({ label: 'Where the backup is', options: ['By internet', 'Disk at hand'], get: () => from, set: (v) => { from = v; } });
  stage.buttons([[() => (looked && fault ? 'Mend them' : fault ? 'Read them back' : 'Start again'), () => {
    if (!fault) [every, broke, from, looked, fault] = [6, 41.5, 0, false, true];
    else if (looked) fault = false;
    else looked = true;
  }]]);
  const to = (...list) => () => { [every, from, looked, fault] = list; stage.update(); };
  return {
    checks: { hope: () => looked && fault, hour: () => !fault && EVERY[every] === 1, quick: () => !fault && every < 2 && from === 1 },
    solve: { hope: to(6, 0, true, true), hour: to(0, 0, true, false), quick: to(0, 1, true, false) },
    film: {
      hope: (film) => film.press('Read them back', 0.6),
      hour: async (film) => { if (!looked) await film.press('Read them back', 0.3); await film.press('Mend them', 0.3); await film.set(1, 0); },
      quick: (film) => film.press('Disk at hand', 0.6),
    },
  };
});
