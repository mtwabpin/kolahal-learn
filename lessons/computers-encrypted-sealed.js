// A number of four digits that is locked digit by digit, and can be changed on the way without the key. With a seal the change is noticed.
// A finger turns the locked digits.
visual('computers-encrypted-sealed', (stage) => {
  const SENT = [0, 1, 5, 0], KEY = [7, 3, 8, 4], LOCKED = SENT.map((d, i) => (d + KEY[i]) % 10), STEP = 12;
  const way = [...LOCKED];
  let sealed = false, from = null, turned = -1;
  /** A seal of five digits from the locked digits and a second key. With these numbers no two of the 10 000 messages have the same one. A toy: real seals are built in other ways. */
  const SECRET = [38153, 71909, 15271, 52837, 90017];
  const seal = (list) => list.reduce((s, d, i) => s + d * SECRET[i], SECRET[4]) % 99991, shown = (list) => String(seal(list)).padStart(5, '0');
  const fits = () => seal(way) === seal(LOCKED), arrives = () => way.map((d, i) => (d - KEY[i] + 10) % 10), same = () => way.every((d, i) => d === LOCKED[i]), taken = () => !sealed || fits();

  const W = 360, H = 292, X = (i) => 102 + i * 58, ROW = [34, 80, 132, 184, 230], SEAL = 331, CALM = 'stroke:none;fill:var(--text)';
  const svg = stage.svg(W, H, 'A number of four digits as it is sent, as it is locked on the way, and as it arrives');
  const g = svg.group();
  function box(x, y, words, color, { wide = 38, high = 34, bold = false, size = 19 } = {}) {
    g.add('rect', { x: x - wide / 2, y: y - high / 2, width: wide, height: high, rx: 9, style: 'fill:var(--card);stroke:none' });
    g.add('rect', { x: x - wide / 2, y: y - high / 2, width: wide, height: high, rx: 9, class: `${color} area${bold ? ' bold' : ''}`, style: 'fill-opacity:.2' });
    g.add('text', { x, y: y + (size > 15 ? 7 : 5), class: 'middle', style: `${CALM};font-weight:600;font-size:${size}px` }, words);
  }
  function draw() {
    if (!stage.held) { from = null; turned = -1; }
    g.clear();
    const ok = taken(), got = arrives();
    g.add('rect', { x: 0, y: ROW[2] - 29, width: W, height: 58, rx: 14, class: 'f area plain', style: 'fill-opacity:.12' });
    for (const [i, name] of ['you send', 'key', 'on the way', 'key', 'arrives'].entries()) g.add('text', { x: 6, y: ROW[i] + 5, class: i === 2 ? 'strong' : '', style: i === 2 ? 'font-size:13px' : null }, name);
    for (let i = 0; i < 4; i++) {
      const x = X(i), moved = way[i] !== LOCKED[i];
      g.add('line', { x1: x, x2: x, y1: ROW[0], y2: ROW[4], class: 'f', style: 'stroke-opacity:.5' });
      box(x, ROW[0], SENT[i], 'a');
      for (const [r, sign] of [[1, '+'], [3, '−']]) {
        g.add('circle', { cx: x, cy: ROW[r], r: 14, class: 'd', style: 'fill:var(--card)' });
        g.add('text', { x, y: ROW[r] + 5, class: 'middle d', style: 'stroke:none;font-weight:600' }, `${sign}${KEY[i]}`);
      }
      box(x, ROW[2], way[i], moved ? 'c' : 'e', { bold: true });
      g.add('path', { d: `M${x - 5} ${ROW[2] - 21}l5 -4.5l5 4.5M${x - 5} ${ROW[2] + 21}l5 4.5l5 -4.5`, class: 'e bold' });
      box(x, ROW[4], ok ? got[i] : '?', !ok ? 'f' : moved ? 'c' : 'a');
    }
    if (sealed) {
      g.add('text', { x: SEAL, y: ROW[1] + 5, class: 'middle strong b' }, 'seal');
      box(SEAL, ROW[2], shown(LOCKED), 'b', { wide: 54, size: 15 });
      g.add('text', { x: SEAL, y: ROW[3] + 5, class: `middle strong ${ok ? 'd' : 'c'}` }, ok ? '=' : '≠');
      box(SEAL, ROW[4], shown(way), ok ? 'd' : 'c', { wide: 54, size: 15 });
    }
    g.add('text', { x: W / 2, y: 277, class: `middle strong ${!ok || same() ? (ok ? 'd' : 'c') : 'c'}` },
      !ok ? 'The seal doesn\'t fit: thrown away' : same() ? `Taken: ${got.join('')}, as it was sent` : `Taken: ${got.join('')}, and nobody notices`);
  }
  stage.drawn(draw);
  const turn = (i, v) => { way[i] = ((Math.round(v) % 10) + 10) % 10; };
  LOCKED.forEach((_, i) => stage.handle({
    at: () => [X(i), ROW[2]], way: 'upright',
    to: (x, y) => { if (turned !== i) { turned = i; from = way[i]; } turn(i, from + Math.round((ROW[2] - y) / STEP)); },
    axes: [{ label: `Locked digit ${i + 1}`, min: 0, max: 9, step: 1, get: () => way[i], set: (v) => turn(i, v) }],
  }));
  stage.choice({ label: 'How it is protected', options: ['Only locked', 'Locked and sealed'], get: () => Number(sealed), set: (i) => { sealed = i === 1; } });
  const rest = () => !stage.held, set = (list, s) => () => { list.forEach((d, i) => { way[i] = d; }); sealed = s; stage.update(); };
  const NINE = [LOCKED[0] - 1, ...LOCKED.slice(1)];
  return {
    checks: { nine: () => rest() && !sealed && arrives().join('') === '9150', sealed: () => rest() && sealed && !fits(), back: () => rest() && sealed && same() },
    solve: { nine: set(NINE, false), sealed: set(NINE, true), back: set(LOCKED, true) },
    film: {
      nine: async (film) => { await film.move([X(0), ROW[2]], [X(0), ROW[2] + STEP], 1); },
      back: async (film) => { await film.move([X(0), ROW[2]], [X(0), ROW[2] - STEP], 1); },
    },
  };
});
