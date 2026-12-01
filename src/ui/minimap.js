// ============================================================================
// TACTICAL CORNER MINIMAP (Terrain, Waypoint, Family Squad, Enemies, Gold Berries)
// ============================================================================
export class MinimapRenderer {
  constructor(canvasEl, game) {
    this.canvas = canvasEl;
    this.ctx = canvasEl ? canvasEl.getContext('2d') : null;
    this.game = game;
  }

  render() {
    if (!this.ctx || !this.canvas) return;
    const g = this.game;
    const leader = g.heroes[g.p1Hero];
    if (!leader) return;

    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const scale = 2.15; // pixels per world unit

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(10, 14, 28, 0.88)';
    ctx.fillRect(0, 0, w, h);

    const toMap = (wx, wz) => [
      cx + (wx - leader.pos.x) * scale,
      cy + (wz - leader.pos.z) * scale,
    ];

    // Draw platforms
    ctx.fillStyle = 'rgba(78, 128, 92, 0.55)';
    g.platforms.forEach((p) => {
      const [x1, y1] = toMap(p.minX, p.minZ);
      const [x2, y2] = toMap(p.maxX, p.maxZ);
      ctx.fillRect(x1, y1, x2 - x1, y2 - y1);
    });

    // Draw rivers / chasms
    g.chasmZones.forEach((cz) => {
      ctx.fillStyle = cz.frozen ? 'rgba(130, 232, 255, 0.7)' : cz.hazardType === 'lava' ? 'rgba(255, 87, 34, 0.65)' : 'rgba(30, 136, 229, 0.65)';
      const [x1, y1] = toMap(cz.x - cz.w / 2, cz.z - cz.d / 2);
      ctx.fillRect(x1, y1, cz.w * scale, cz.d * scale);
    });

    // Draw Berry Bushes
    g.bushes.forEach((b) => {
      if (b.harvested) return;
      const [mx, my] = toMap(b.pos.x, b.pos.z);
      ctx.fillStyle = b.berryType === 'red' ? '#ff5252' : '#4cff88';
      ctx.fillRect(mx - 2, my - 2, 4, 4);
    });

    // Draw Gold Berries
    g.goldBerries.forEach((gb) => {
      if (gb.collected) return;
      const [mx, my] = toMap(gb.pos.x, gb.pos.z);
      ctx.fillStyle = '#ffd740';
      ctx.beginPath();
      ctx.arc(mx, my, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw Enemies
    g.enemies.forEach((en) => {
      if (en.dead) return;
      const [mx, my] = toMap(en.pos.x, en.pos.z);
      ctx.fillStyle = en.frozenTimer > 0 ? '#80e8ff' : '#ff4757';
      ctx.beginPath();
      ctx.arc(mx, my, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Draw Boss
    if (g.boss && !g.boss.dead) {
      const [mx, my] = toMap(g.boss.pos.x, g.boss.pos.z);
      ctx.fillStyle = '#ff1744';
      ctx.beginPath();
      ctx.arc(mx, my, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffd740';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Draw Objective Waypoint Beacon (clamped to radar edge if far!)
    const objPos = g.objectives?.getActiveTargetPos();
    if (objPos) {
      let [mx, my] = toMap(objPos.x, objPos.z);
      const dx = mx - cx;
      const dy = my - cy;
      const dist = Math.hypot(dx, dy);
      const maxR = w / 2 - 9;
      if (dist > maxR) {
        mx = cx + (dx / dist) * maxR;
        my = cy + (dy / dist) * maxR;
      }
      ctx.fillStyle = '#ffe57f';
      ctx.beginPath();
      ctx.arc(mx, my, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ff8f00';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    // Draw 4 Royal Family Heroes
    const colors = ['#2ecc71', '#ff5252', '#38b6ff', '#c084fc'];
    g.heroes.forEach((hero, i) => {
      const [mx, my] = toMap(hero.pos.x, hero.pos.z);
      ctx.fillStyle = hero.downed ? '#666' : colors[i];
      ctx.beginPath();
      ctx.arc(mx, my, i === g.p1Hero ? 4.4 : 3.3, 0, Math.PI * 2);
      ctx.fill();
      if (i === g.p1Hero || (g.isCoop && i === g.p2Hero)) {
        ctx.strokeStyle = i === g.p1Hero ? '#ffffff' : '#4de3ff';
        ctx.lineWidth = 1.8;
        ctx.stroke();
      }
    });

    // Subtle North indicator
    ctx.fillStyle = 'rgba(255, 235, 160, 0.75)';
    ctx.font = 'bold 10px Fredoka, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('N', cx, 11);
  }
}
