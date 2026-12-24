// The seventh garden, as somebody left it: the lines that were drawn on it, small, for whoever looks at the mountain from far away and for the corner of the painting.
import * as THREE from 'three';

// strokes: rows of x, z in tenths of a meter from the middle of a bed 8 meters round. Null when nobody has drawn anything
export function keptGarden(strokes, { size = 512, snow = '#dfe8f6', line = '#5d74a4', tines = 5, wide = 1.4, turn = 0 } = {}) {
  if (!Array.isArray(strokes) || !strokes.some((l) => Array.isArray(l) && l.length > 3)) return null;
  const c = document.createElement('canvas'); c.width = c.height = size; const x = c.getContext('2d'), k = size / 17.6, half = size / 2;
  x.translate(half, half); x.rotate(turn); x.fillStyle = snow; x.beginPath(); x.arc(0, 0, half * .97, 0, 7); x.fill(); x.save(); x.beginPath(); x.arc(0, 0, half * .9, 0, 7); x.clip(); x.lineJoin = 'round';
  for (const l of strokes) {
    const P = []; for (let j = 0; j + 1 < l.length; j += 2) P.push([l[j] / 10 * k, l[j + 1] / 10 * k]); if (P.length < 2) continue;
    const path = (o) => { x.beginPath(); P.forEach((p, j) => { const a = P[Math.max(0, j - 1)], b = P[Math.min(P.length - 1, j + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; x[j ? 'lineTo' : 'moveTo'](p[0] + (b[1] - a[1]) / d * o, p[1] - (b[0] - a[0]) / d * o); }); x.stroke(); };
    x.strokeStyle = snow; x.lineWidth = wide * k * 1.1; path(0); x.strokeStyle = line; x.lineWidth = Math.max(1.4, wide * k / tines * .42); for (let j = 0; j < tines; j++) path((j - (tines - 1) / 2) * wide * k / tines);
  }
  x.restore(); x.strokeStyle = '#2f3646'; x.lineWidth = half * .045; x.setLineDash([half * .07, half * .022]); x.beginPath(); x.arc(0, 0, half * .945, 0, 7); x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
