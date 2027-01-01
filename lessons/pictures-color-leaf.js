// Three numbers for a color: turn the ring for the hue, and pull on the page of this hue for lightness (up) and strength (to the right). Only colors that a screen can show are there.
visual('pictures-color-leaf', (stage) => {
  const W = 360, H = 306, CX = 74, CY = 82, R = 52, LEFT = 172, TOP = 10, CELL = [20, 27], ROWS = 10, COLS = 9, STEP = 0.04;
  let hue = 200, row = 4, col = 3, turned = 0;
  /** The color with these three numbers (Oklch), as light of a screen: red, green, blue, each from 0 to 1 if the screen has it. */
  function light(l, c, h) {
    const a = c * Math.cos(h * TAU / 360), b = c * Math.sin(h * TAU / 360), [p, q, r] = [l + 0.3963377774 * a + 0.2158037573 * b, l - 0.1055613458 * a - 0.0638541728 * b, l - 0.0894841775 * a - 1.291485548 * b].map((v) => v ** 3);
    return [4.0767416621 * p - 3.3077115913 * q + 0.2309699292 * r, -1.2684380046 * p + 2.6097574011 * q - 0.3413193965 * r, -0.0041960863 * p - 0.7034186147 * q + 1.707614701 * r];
  }
  const there = (c) => c.every((v) => v > -0.001 && v < 1.001);
  const css = (c) => `rgb(${c.map((v) => Math.round(255 * (v <= 0.0031308 ? 12.92 * Math.max(0, v) : 1.055 * Math.min(1, v) ** (1 / 2.4) - 0.055))).join(' ')})`;
  const level = (r) => 0.95 - 0.085 * r, chip = (r, c, h = hue) => light(level(r), c * STEP, h);
  /** How far a row goes: the strongest chip in it. */
  const last = (r, h = hue) => { let c = 0; while (c + 1 < COLS && there(chip(r, c + 1, h))) c++; return c; };
  const best = (h = hue) => Math.max(...Array.from({ length: ROWS }, (_, r) => last(r, h)));
  const svg = stage.svg(W, H, 'A ring of hues, and beside it a page with all colors of the chosen hue, light ones at the top and strong ones on the right');
  const spot = (h, r) => [CX + r * Math.cos((h - 90) * TAU / 360), CY + r * Math.sin((h - 90) * TAU / 360)].map((v) => round(v, 1));
  for (let h = 0; h < 360; h += 5) {
    const l = [0.9, 0.82, 0.74, 0.66, 0.58, 0.5].find((v) => there(light(v, 0.13, h))) ?? 0.66, fill = css(light(l, 0.13, h));
    svg.add('path', { d: `M${spot(h - 2.5, R + 10)}L${spot(h + 2.5, R + 10)}L${spot(h + 2.5, R - 10)}L${spot(h - 2.5, R - 10)}Z`, style: `fill:${fill};stroke:${fill};stroke-width:.6` });
  }
  svg.add('text', { x: CX, y: CY + 5, class: 'strong middle' }, 'hue');
  const chips = Array.from({ length: ROWS * COLS }, (_, i) => svg.add('rect', { x: LEFT + (i % COLS) * CELL[0], y: TOP + Math.floor(i / COLS) * CELL[1], width: CELL[0] - 1.5, height: CELL[1] - 1.5, rx: 2 }));
  svg.add('text', { x: LEFT, y: H - 8 }, 'gray');
  svg.add('text', { x: W - 8, y: H - 8, class: 'end' }, 'stronger');
  const swatch = svg.add('rect', { x: 12, y: 172, width: 124, height: 106, rx: 16 });
  svg.add('text', { x: CX, y: H - 8, class: 'middle' }, 'your color');
  const frame = svg.add('rect', { width: CELL[0] + 3, height: CELL[1] + 3, rx: 4, style: 'stroke:var(--text);stroke-width:3' });
  const halos = [0, 1].map(() => svg.add('circle', { r: 14, style: 'stroke:var(--text);stroke-width:2' })), grips = [0, 1].map(() => svg.add('circle', { r: 8, style: 'fill:#3b3750;stroke:#ffffff;stroke-width:3' }));
  const at = () => [LEFT + (col + 0.5) * CELL[0] - 0.75, TOP + (row + 0.5) * CELL[1] - 0.75];
  function draw() {
    chips.forEach((e, i) => { const r = Math.floor(i / COLS), c = i % COLS, on = c <= last(r); svg.show(e, on); if (on) svg.set(e, { style: `fill:${css(chip(r, c))};stroke:none` }); });
    svg.set(swatch, { style: `fill:${css(chip(row, col))};stroke:none` });
    const [x, y] = at();
    svg.set(frame, { x: x - CELL[0] / 2 - 1.5, y: y - CELL[1] / 2 - 1.5 });
    [spot(hue, R), [x, y]].forEach(([px, py], i) => { for (const e of [halos[i], grips[i]]) svg.set(e, { cx: px, cy: py }); });
  }
  stage.drawn(draw);
  const pick = (r, c) => { row = limit(Math.round(r), 0, ROWS - 1); col = limit(Math.round(c), 0, last(row)); if (col) turned = 0; };
  const turn = (h) => { const to = (Math.round(h / 5) * 5 % 360 + 360) % 360, by = Math.abs(to - hue); if (!col) turned += Math.min(by, 360 - by); hue = to; col = Math.min(col, last(row)); };
  stage.handle({ at: () => spot(hue, R), to: (x, y) => turn(Math.atan2(y - CY, x - CX) * 360 / TAU + 90), axes: [{ label: 'Hue', min: 0, max: 355, step: 5, get: () => hue, set: turn, say: (v) => `${v} degrees` }] });
  stage.handle({
    at, to: (x, y) => pick((y - TOP) / CELL[1] - 0.5, (x - LEFT) / CELL[0] - 0.5), axes: [
      { label: 'Strength', min: 0, max: COLS - 1, step: 1, get: () => col, set: (v) => pick(row, v) },
      { label: 'Lightness', min: 0, max: ROWS - 1, step: 1, get: () => ROWS - 1 - row, set: (v) => pick(ROWS - 1 - v, col) }],
  });
  stage.numbers(() => `Hue: ${hue}° | Lightness: ${say(round(level(row) * 100))}% | Strength: ${col}`);
  const go = (h, r, c) => () => { hue = h; pick(r, c); stage.update(); }, top = (h) => { let r = 0; for (let k = 1; k < ROWS; k++) if (last(k, h) > last(r, h)) r = k; return r; };
  const strongest = (from, to) => () => !stage.held && hue >= from && hue <= to && col > 0 && col === best();
  return {
    checks: { gray: () => !stage.held && col === 0 && turned >= 90, yellow: strongest(95, 110), blue: strongest(265, 275), brown: () => !stage.held && hue >= 45 && hue <= 75 && row >= 5 && row <= 7 && col >= 2 && col <= 4 },
    solve: { gray: () => { pick(row, 0); turn(290); turned = 90; stage.update(); }, yellow: () => go(105, top(105), COLS)(), blue: () => go(265, top(265), COLS)(), brown: go(60, 6, 2) },
    film: { gray: async (film) => { await film.set(1, 0, ROWS - 1 - row); await film.wait(0.4); await film.set(0, 290); } },
  };
});
