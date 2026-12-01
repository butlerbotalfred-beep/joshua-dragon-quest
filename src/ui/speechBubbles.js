// ============================================================================
// 3D-PROJECTED PERSONALITY SPEECH BUBBLES FOR HEROES & ENEMIES
// ============================================================================
import * as THREE from 'three';

export class SpeechSystem {
  constructor(layerEl) {
    this.layer = layerEl;
    this.bubbles = [];
    this.cooldowns = new Map(); // speakerId -> timestamp
  }

  say(speakerId, getWorldPosFn, text, borderColor = '#f5c953', duration = 2.4, minGap = 4.2) {
    const now = performance.now() * 0.001;
    const last = this.cooldowns.get(speakerId) || 0;
    if (now - last < minGap) return;
    this.cooldowns.set(speakerId, now);

    // Replace existing bubble for same speaker
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      if (this.bubbles[i].speakerId === speakerId) {
        this.bubbles[i].el.remove();
        this.bubbles.splice(i, 1);
      }
    }

    const el = document.createElement('div');
    el.className = 'speech-bubble';
    el.style.borderColor = borderColor;
    el.textContent = text;
    this.layer.appendChild(el);

    this.bubbles.push({
      speakerId,
      getWorldPosFn,
      el,
      life: duration,
      maxLife: duration,
    });
  }

  clear() {
    this.bubbles.forEach((b) => b.el.remove());
    this.bubbles = [];
  }

  update(dt, camera) {
    const tmp = new THREE.Vector3();
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i];
      b.life -= dt;
      if (b.life <= 0) {
        b.el.remove();
        this.bubbles.splice(i, 1);
        continue;
      }
      const pos = b.getWorldPosFn();
      if (!pos) continue;
      tmp.copy(pos);
      tmp.y += 2.65;
      tmp.project(camera);
      if (tmp.z > 1) {
        b.el.style.opacity = '0';
        continue;
      }
      const sx = (tmp.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-tmp.y * 0.5 + 0.5) * window.innerHeight;
      b.el.style.left = `${Math.max(90, Math.min(window.innerWidth - 90, sx))}px`;
      b.el.style.top = `${Math.max(76, Math.min(window.innerHeight - 130, sy))}px`;
      b.el.style.opacity = Math.min(1, b.life * 2.5);
    }
  }
}
