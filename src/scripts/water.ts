/**
 * A still pool that ripples when touched. Heights live on a coarse grid and
 * spread with the classic two-buffer wave equation; the canvas scales them up.
 */

const CELL = 5;
const DAMPING = 0.988;
/** Waves cross one cell a step, so more steps means faster ripples. */
const STEPS = 2;
const AMBIENT_MS = 2600;

/** Colour of the pool from top to bottom, matching the page below it. */
const TOP = [255, 255, 255];
const BOTTOM = [222, 233, 255];

export interface Water {
  /** Disturb the surface at a point in the viewport. */
  splash(clientX: number, clientY: number, strength: number, radius?: number): void;
}

export function startWater(canvas: HTMLCanvasElement): Water {
  const ctx = canvas.getContext('2d')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let cols = 0;
  let rows = 0;
  let now = new Float32Array();
  let before = new Float32Array();
  let image = ctx.createImageData(1, 1);
  let frame = 0;
  let visible = true;
  let lastAmbient = 0;

  function disturb(col: number, row: number, strength: number, radius: number) {
    for (let y = -radius; y <= radius; y++)
      for (let x = -radius; x <= radius; x++) {
        const c = Math.round(col) + x;
        const r = Math.round(row) + y;
        const distance = Math.hypot(x, y) / radius;
        if (distance > 1 || c < 1 || r < 1 || c >= cols - 1 || r >= rows - 1) continue;
        now[r * cols + c] -= strength * (0.5 + 0.5 * Math.cos(distance * Math.PI));
      }
  }

  function spread() {
    for (let r = 1; r < rows - 1; r++)
      for (let c = 1; c < cols - 1; c++) {
        const i = r * cols + c;
        before[i] =
          ((now[i - 1] + now[i + 1] + now[i - cols] + now[i + cols]) / 2 - before[i]) * DAMPING;
      }
    [now, before] = [before, now];
  }

  function draw() {
    const { data } = image;
    for (let r = 0; r < rows; r++) {
      const depth = r / rows;
      // Ripples settle near the bottom, so the section edge never cuts one off.
      const calm = Math.min(1, (1 - depth) * 3);
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        // Light falls from the top left, so slopes facing away from it go blue.
        const slope = c && r ? now[i - 1] - now[i] + (now[i - cols] - now[i]) : 0;
        // tanh keeps big waves soft instead of clipping them flat.
        const shade = 90 * calm * Math.tanh(slope * 0.07);
        data[i * 4] = TOP[0] + (BOTTOM[0] - TOP[0]) * depth - shade;
        data[i * 4 + 1] = TOP[1] + (BOTTOM[1] - TOP[1]) * depth - shade * 0.68;
        data[i * 4 + 2] = TOP[2] + (BOTTOM[2] - TOP[2]) * depth - shade * 0.14;
        data[i * 4 + 3] = 255;
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  function tick(time: number) {
    if (time - lastAmbient > AMBIENT_MS) {
      lastAmbient = time;
      disturb(Math.random() * cols, rows * (0.3 + Math.random() * 0.6), 34, 4);
    }
    for (let i = 0; i < STEPS; i++) spread();
    draw();
    frame = requestAnimationFrame(tick);
  }

  function update() {
    cancelAnimationFrame(frame);
    if (visible && !reduced.matches) frame = requestAnimationFrame(tick);
  }

  const splash: Water['splash'] = (clientX, clientY, strength, radius = 3) => {
    const box = canvas.getBoundingClientRect();
    disturb((clientX - box.left) / CELL, (clientY - box.top) / CELL, strength, radius);
  };

  new ResizeObserver(() => {
    const nextCols = Math.ceil(canvas.clientWidth / CELL);
    const nextRows = Math.ceil(canvas.clientHeight / CELL);
    if (!nextCols || !nextRows || (nextCols === cols && nextRows === rows)) return;
    [cols, rows] = [nextCols, nextRows];
    canvas.width = cols;
    canvas.height = rows;
    now = new Float32Array(cols * rows);
    before = new Float32Array(cols * rows);
    image = ctx.createImageData(cols, rows);
    draw();
  }).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(canvas);
  reduced.addEventListener('change', update);
  canvas.parentElement!.addEventListener('pointermove', (e) => {
    if (!reduced.matches) splash(e.clientX, e.clientY, 4);
  });

  return { splash };
}
