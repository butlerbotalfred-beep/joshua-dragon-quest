// The name of the book in gold, as it stands before the first page and after the last.
import * as THREE from 'three';
export function bookTitle() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 640; const x = c.getContext('2d'); x.textAlign = 'center'; const G = x.createLinearGradient(0, 60, 0, 600); G.addColorStop(0, '#fff2c4'); G.addColorStop(.55, '#f3c25c'); G.addColorStop(1, '#c98a2e'); x.fillStyle = G; x.shadowColor = 'rgba(20,16,50,.55)'; x.shadowBlur = 26; const face = getComputedStyle(document.documentElement).getPropertyValue('--title') || 'Georgia, "Times New Roman", serif'; x.font = `italic 92px ${face}`; x.fillText('Joshua and', 1024, 130); x.font = `bold 218px ${face}`; x.fillText('The Royal', 1024, 342); x.fillText('Dragon Rescue', 1024, 566);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
