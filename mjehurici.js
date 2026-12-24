/*
 * Mjehurići unutar boce gazirane vode (scroll priča i asortiman).
 * Koordinate su vezane za bocu: u ∈ [-1,1] po širini, v ∈ [0,1] od dna. Preko etikete su jedva vidljivi.
 */
export const BUBBLE_ZONE = {
  pet: { w: .34, top: .74, label: [.55, .72] },
  staklo075: { w: .3, top: .62, label: [.27, .45] },
  staklo025: { w: .5, top: .74, label: [.13, .36] },
};
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function makeBubbles(n) {
  return Array.from({ length: n }, () => ({ u: Math.random() * 2 - 1, v: Math.random(), s: .04 + Math.random() * .1, r: Math.random(), ph: Math.random() * 6.28 }));
}

/** b: { cx, bottom, w, h } boce u pikselima; z: jedan red iz BUBBLE_ZONE; alpha: 0–1 */
export function drawBubbles(ctx, bubbles, b, z, t, dt, alpha) {
  for (const q of bubbles) {
    q.v += q.s * dt * 0.6;
    if (q.v > z.top) { q.v = 0.04; q.u = Math.random() * 2 - 1; }
    const x = b.cx + (q.u * z.w / 2) * b.w + Math.sin(t * 2 + q.ph) * 1.2;
    const y = b.bottom - q.v * b.h;
    const inLabel = q.v > z.label[0] && q.v < z.label[1];
    const a = alpha * (inLabel ? 0.15 : 0.85) * sm(0.04, 0.12, q.v) * (1 - sm(z.top - 0.08, z.top, q.v));
    const rad = (0.8 + q.r * q.r * 2.6) * (b.h / 500);
    ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.lineWidth = 0.8; ctx.stroke();
    ctx.fillStyle = `rgba(255,255,255,${a * 0.25})`; ctx.fill();
  }
}
