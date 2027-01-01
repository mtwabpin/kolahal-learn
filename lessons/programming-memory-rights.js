// Who may read this file: nine squares to tap, and for each of three people the arrows show what they can do. Or the same for two apps of a phone.
visual('programming-memory-rights', (stage) => {
  const W = 360, H = 264, X = [96, 142, 188], ROW = (r) => 46 + r * 60, SIZE = 40, LETTERS = 'rwx', INK = 'stroke:none;fill:var(--text)';
  const WHO = [[['Ann', 'a', 'owner'], ['Ben', 'b', 'group'], ['Cleo', 'd', 'others']], [['Music', 'a', 'owner'], ['its group', 'f', 'group'], ['Browser', 'b', 'others']]], FILE = ['notes.txt', 'songs.db'];
  const START = ['444', '644'];
  let apps = 0, rights = bits(START[0]);
  function bits(digits) { return [...digits].map((d) => [4, 2, 1].map((v) => (Number(d) & v) > 0)); }
  const digit = (r) => rights[r].reduce((s, on, k) => s + (on ? [4, 2, 1][k] : 0), 0), number = () => [0, 1, 2].map(digit).join('');
  const letters = () => rights.map((row) => row.map((on, k) => (on ? LETTERS[k] : '-')).join('')).join('');

  const svg = stage.svg(W, H, 'Three people at the left, for each of them three squares for read, write and run, and a file at the right');
  const g = svg.group(), reads = [0, 1, 2].map(() => svg.arrow('d bold')), writes = [0, 1, 2].map(() => svg.arrow('d bold'));
  const tap = (r, k) => { rights[r][k] = !rights[r][k]; };
  const keys = [0, 1, 2].map((r) => X.map((x, k) => {
    const e = svg.add('rect', { x: x - 23, y: ROW(r) - 27, width: 46, height: 54, rx: 8, class: 'plain', role: 'switch', tabindex: 0, style: 'pointer-events:all;cursor:pointer' });
    e.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); tap(r, k); stage.update(); } });
    return e;
  }));
  stage.tap((x, y) => {
    const k = X.findIndex((c) => Math.abs(x - c) < 23), r = [0, 1, 2].findIndex((i) => Math.abs(y - ROW(i)) < 30);
    if (k >= 0 && r >= 0) { tap(r, k); stage.update(); }
  });
  stage.drawn(() => {
    g.clear();
    X.forEach((x, k) => g.add('text', { x, y: 14, class: 'middle' }, ['read', 'write', 'run'][k]));
    g.add('path', { d: 'M292 26H334L352 44V186H292Z', class: 'f area' });
    g.add('path', { d: 'M334 26V44H352', class: 'f' });
    for (let k = 0; k < 7; k++) g.add('path', { d: `M302 ${64 + k * 16}H${k % 3 === 2 ? 328 : 342}`, class: 'f' });
    g.add('text', { x: 322, y: 204, class: 'middle', style: INK }, FILE[apps]);
    WHO[apps].forEach(([name, c, role], r) => {
      const y = ROW(r), [may, change] = rights[r];
      g.add('rect', { x: 4, y: y - 20, width: 66, height: 40, rx: 12, class: `${c} area` });
      g.add('text', { x: 37, y: y - 2, class: 'middle', style: `${INK};font-weight:600` }, name);
      g.add('text', { x: 37, y: y + 14, class: 'middle', style: 'stroke:none' }, role);
      X.forEach((x, k) => {
        const on = rights[r][k];
        g.add('rect', { x: x - SIZE / 2, y: y - SIZE / 2, width: SIZE, height: SIZE, rx: 8, class: on ? `${c} solid plain` : 'f' });
        g.add('text', { x, y: y + 7, class: on ? 'middle on' : 'middle', style: `font-size:19px;${on ? '' : 'stroke:none'}` }, on ? LETTERS[k] : '-');
        svg.set(keys[r][k], { 'aria-checked': on, 'aria-label': `${name}: ${['read', 'write', 'run'][k]}` });
      });
      g.add('text', { x: 224, y: y + 7, class: 'middle strong', style: `${INK};font-size:20px` }, digit(r));
      if (may) reads[r].to(288, y - 8, 242, y - 8, 10); else reads[r].show(false);
      if (change) writes[r].to(242, y + 9, 288, y + 9, 10); else writes[r].show(false);
      if (!may && !change) g.add('path', { d: `M258 ${y - 7}l14 14m0 -14l-14 14`, class: 'c bold' });
    });
    g.add('text', { x: 142, y: 236, class: 'middle', style: `${INK};font-family:var(--mono);font-variant-ligatures:none;font-size:20px` }, `-${letters()}`);
    g.add('text', { x: 142, y: 256, class: 'middle' }, 'what ls -l shows');
    g.add('text', { x: 322, y: 238, class: 'middle strong', style: `${INK};font-size:20px` }, number());
  });
  stage.choice({ label: 'Who', options: ['Three people', 'Two apps'], get: () => apps, set: (v) => { if (v !== apps) rights = bits(START[v]); apps = v; } });
  const go = (a, digits) => () => { [apps, rights] = [a, bits(digits)]; stage.update(); };
  const taps = (...list) => async (film) => { for (const [r, k] of list) await film.tap(X[k], ROW(r)); };
  return {
    checks: { share: () => !apps && number() === '640', locked: () => !apps && number() === '044', app: () => apps === 1 && number() === '600' },
    solve: { share: go(0, '640'), locked: go(0, '044'), app: go(1, '600') },
    film: {
      share: taps([0, 1], [2, 0]), locked: taps([0, 0], [0, 1], [2, 0]),
      app: async (film) => { await film.press('Two apps', 0.5); await taps([1, 0], [2, 0])(film); },
    },
  };
});
