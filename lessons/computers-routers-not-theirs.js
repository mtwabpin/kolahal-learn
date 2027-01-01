// A map of networks as six-sided cells. The owner of an address block says so, and one network says by mistake that the block is there. Each network believes the nearer one. A tap lets a network check.
visual('computers-routers-not-theirs', (stage) => {
  // o: the owner, x: the one with the mistake, a point: no network there.
  const MAP = ['##.##x', '######', '#.###.', 'o##.##', '###.##', '.####.'], R = 31, DX = R * Math.sqrt(3), DY = R * 1.5, MOST = 3;
  const cells = MAP.flatMap((row, j) => [...row].map((kind, i) => ({ kind, i, j, x: 33 + i * DX + (j % 2) * DX / 2, y: 35 + j * DY }))).filter((c) => c.kind !== '.');
  for (const c of cells) c.beside = cells.filter((o) => o !== c && Math.hypot(o.x - c.x, o.y - c.y) < DX * 1.1);
  const owner = cells.find((c) => c.kind === 'o'), fault = cells.find((c) => c.kind === 'x');
  let signed = 0;
  const checks = new Set();
  /** Both messages go out at the same time, from network to network. Each network keeps the first it gets, and passes it on. One that checks doesn't take the wrong one, if there is a signed note to compare it with. */
  function spread() {
    const has = new Map([[owner, { right: true, steps: 0 }], [fault, { right: false, steps: 0 }]]);
    let edge = [owner, fault];
    while (edge.length) {
      const next = [];
      // The owner's message first: where both arrive at the same time, it is kept.
      for (const c of edge.sort((a, b) => has.get(b).right - has.get(a).right)) for (const o of c.beside) {
        const m = has.get(c);
        if (has.has(o) || (!m.right && signed && checks.has(o))) continue;
        has.set(o, { right: m.right, steps: m.steps + 1, from: c });
        next.push(o);
      }
      edge = next;
    }
    return has;
  }
  const wrong = () => cells.filter((c) => c !== fault && spread().get(c) && !spread().get(c).right).length;
  const svg = stage.svg(360, 302, 'A map of networks as cells. Some send to the owner of an address block, others to a network that announces it by mistake'), g = svg.group();
  const hex = (c, r) => `M${Array.from({ length: 6 }, (_, k) => `${round(c.x + r * Math.sin(k * TAU / 6), 1)} ${round(c.y - r * Math.cos(k * TAU / 6), 1)}`).join('L')}Z`;
  const turn = (c) => { if (c === owner || c === fault) return; if (checks.has(c)) checks.delete(c); else if (checks.size < MOST) checks.add(c); stage.update(); };
  const spots = cells.map((c) => {
    const e = svg.add('path', { d: hex(c, R - 3), style: 'fill:transparent;stroke:none', ...(c === owner || c === fault ? {} : { tabindex: 0, role: 'button' }) });
    e.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); turn(c); } });
    return e;
  });
  stage.tap((x, y) => { const c = cells.reduce((a, b) => (Math.hypot(b.x - x, b.y - y) < Math.hypot(a.x - x, a.y - y) ? b : a)); if (Math.hypot(c.x - x, c.y - y) < R) turn(c); });
  stage.drawn(() => {
    g.clear();
    const has = spread();
    cells.forEach((c, k) => {
      const m = has.get(c), color = !m ? 'f' : m.right ? 'd' : 'c', own = c === owner || c === fault, [x, y] = [c.x, c.y];
      g.add('path', { d: hex(c, R - 2), class: `${color} ${own ? 'solid' : 'area'} plain` });
      if (own) g.add('text', { x, y: y + 5, class: 'middle on' }, c === owner ? 'owner' : 'error');
      else if (!m) {
        // It takes nothing wrong, and no neighbor has anything right to tell.
        if (!checks.has(c)) g.add('path', { d: `M${x - 7} ${y}h14`, class: 'f bold' });
      } else {
        // The way it sends: toward the neighbor from which it has the message.
        const d = Math.hypot(m.from.x - x, m.from.y - y), [u, v] = [(m.from.x - x) / d, (m.from.y - y) / d];
        if (!checks.has(c)) g.arrow(`${color} bold`).to(x - u * 10, y - v * 10, x + u * 12, y + v * 12, 9);
      }
      if (checks.has(c)) {
        g.add('path', { d: hex(c, R - 4), class: 'e heavy' });
        g.add('path', { d: `M${x} ${y - 13}l11 4v8c0 7 -5 11 -11 14c-6 -3 -11 -7 -11 -14v-8z`, class: signed ? 'e solid plain' : 'e bold' });
        if (signed) g.add('path', { d: `M${x - 5} ${y}l4 4l7 -8`, style: 'stroke:var(--card);stroke-width:2.5;fill:none' });
      }
      if (!own) spots[k].setAttribute('aria-label', `Network ${k + 1}, ${!m ? 'has no way' : m.right ? 'sends to the owner' : 'sends to the wrong place'}${checks.has(c) ? ', checks' : ''}`);
    });
  });
  stage.numbers(() => { const n = wrong(), none = cells.length - spread().size; return `[c:wrong]: **${n}** of ${cells.length - 2} networks${none ? `, ${none} without a way` : ''} | [e:checks]: **${checks.size}** of ${MOST}${checks.size && !signed ? ', with nothing to compare' : ''}`; });
  stage.choice({ label: 'What the owner has done', options: ['Not signed', 'Owner has signed'], get: () => signed, set: (v) => { signed = v; } });
  const near = fault.beside, put = (list) => () => { signed = 1; checks.clear(); list.forEach((c) => checks.add(c)); stage.update(); };
  const one = cells.filter((c) => c !== owner && c !== fault).map((c) => { const was = signed; signed = 1; checks.add(c); const n = wrong(); checks.delete(c); signed = was; return [n, c]; }).sort((a, b) => a[0] - b[0])[0][1];
  return {
    checks: { fewer: () => signed === 1 && checks.size === 1 && wrong() <= 6, none: () => signed === 1 && wrong() === 0 },
    solve: { fewer: put([one]), none: put(near) },
    film: {
      fewer: async (f) => { if (!checks.has(one)) await f.tap(one.x, one.y); await f.wait(0.8); if (!signed) await f.press('Owner has signed'); await f.wait(0.8); },
      none: async (f) => { if (!signed) await f.press('Owner has signed'); for (const c of [...checks]) if (!near.includes(c)) { await f.tap(c.x, c.y); await f.wait(0.4); } for (const c of near) if (!checks.has(c)) { await f.tap(c.x, c.y); await f.wait(0.5); } await f.wait(0.6); },
    },
  };
});
