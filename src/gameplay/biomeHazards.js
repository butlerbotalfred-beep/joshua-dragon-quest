// ============================================================================
// BIOME-SPECIFIC ENVIRONMENTAL HAZARDS & INTERACTIVE WORLD MECHANISMS
// - Timed Volcanic Geysers (Level 3: Scorched Caverns)
// - Periodic Blizzard Wind Gusts (Level 4: Frostpeak Ridge)
// - Lowerable Wooden Drawbridges & Ancient Ruin Gates (Levels 1 & 5)
// - Interactive Festival Fireworks Pad (Spring Mountain Festival Finale)
// ============================================================================
import * as THREE from 'three';

export class BiomeHazards {
  constructor(game) {
    this.game = game;
    this.geysers = [];
    this.bridges = [];
    this.blizzard = null;
    this.festivalPads = [];
  }

  clear() {
    this.geysers = [];
    this.bridges = [];
    this.blizzard = null;
    this.festivalPads = [];
  }

  // LEVEL 3: Timed erupting volcanic floor geyser (coolable by Vanessa's Ice!)
  addVolcanicGeyser(x, z, y = 0, period = 4.6, phase = 0) {
    const g = new THREE.Group();
    g.position.set(x, y + 0.06, z);
    const crater = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.5, 0.35, 12),
      new THREE.MeshStandardMaterial({ color: 0x2c1b18, roughness: 0.9 })
    );
    const glow = new THREE.Mesh(
      new THREE.CircleGeometry(1.05, 16),
      new THREE.MeshBasicMaterial({ color: 0xff6d00, transparent: true, opacity: 0.75 })
    );
    glow.rotation.x = -Math.PI / 2;
    glow.position.y = 0.2;

    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 1.05, 4.6, 10),
      new THREE.MeshStandardMaterial({
        color: 0xff7b00, emissive: 0xff3d00, emissiveIntensity: 0.95, transparent: true, opacity: 0.85,
      })
    );
    pillar.position.y = 2.3;
    pillar.visible = false;

    g.add(crater, glow, pillar);
    this.game.worldGroup.add(g);
    this.geysers.push({
      mesh: g, glow, pillar, pos: new THREE.Vector3(x, y, z),
      period, timer: phase, erupting: false, cooledTimer: 0,
    });
  }

  // LEVEL 4: Periodic Blizzard Wind Gusts that push light heroes (Michael anchors firm!)
  enableBlizzard() {
    this.blizzard = {
      timer: 4.5,
      activeTimer: 0,
      dirX: 1,
      warned: false,
    };
  }

  // LEVELS 1 & 5: Switch-activated Drawbridge across a river/chasm!
  addSwitchBridge(switchX, switchZ, bridgeX, bridgeZ, bridgeW, bridgeD, y = 0, label = 'Wooden Drawbridge') {
    const sw = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.7, 0.22, 16),
      new THREE.MeshStandardMaterial({ color: 0xffd740, emissive: 0xd48c1c, emissiveIntensity: 0.6 })
    );
    sw.position.set(switchX, y + 0.11, switchZ);
    this.game.worldGroup.add(sw);

    const beacon = new THREE.Mesh(
      new THREE.RingGeometry(1.7, 2.0, 20),
      new THREE.MeshBasicMaterial({ color: 0xffe57f, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })
    );
    beacon.rotation.x = -Math.PI / 2;
    beacon.position.set(switchX, y + 0.12, switchZ);
    this.game.worldGroup.add(beacon);

    // Bridge starts tilted vertically upright, lowers smoothly into place when triggered!
    const bridgePivot = new THREE.Group();
    bridgePivot.position.set(bridgeX, y, bridgeZ + bridgeD / 2);
    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(bridgeW, 0.55, bridgeD + 1.2),
      new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.78 })
    );
    plank.position.set(0, -0.2, -bridgeD / 2);
    plank.castShadow = true;
    plank.receiveShadow = true;
    bridgePivot.add(plank);
    bridgePivot.rotation.x = Math.PI * 0.46; // Raised!
    this.game.worldGroup.add(bridgePivot);

    this.bridges.push({
      sw, beacon, bridgePivot,
      switchPos: new THREE.Vector3(switchX, y, switchZ),
      bridgeX, bridgeZ, bridgeW, bridgeD, y, label,
      lowered: false, animT: 0,
    });
  }

  // FINALE: Interactive Fireworks Launcher Pad in the Spring Mountain Festival!
  addFestivalFireworksPad(x, z) {
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(1.8, 2.0, 0.2, 20),
      new THREE.MeshStandardMaterial({ color: 0xff5252, emissive: 0xffab00, emissiveIntensity: 0.65 })
    );
    pad.position.set(x, 0.1, z);
    this.game.worldGroup.add(pad);
    this.festivalPads.push({ mesh: pad, pos: new THREE.Vector3(x, 0, z), cd: 0 });
  }

  coolGeyserNear(pos, radius) {
    let cooled = false;
    this.geysers.forEach((gy) => {
      if (gy.pos.distanceTo(pos) < radius + 1.4) {
        gy.cooledTimer = 8.0;
        gy.erupting = false;
        gy.pillar.visible = false;
        cooled = true;
      }
    });
    return cooled;
  }

  update(dt) {
    const g = this.game;

    // 1. Update Volcanic Geysers
    this.geysers.forEach((gy) => {
      if (gy.cooledTimer > 0) {
        gy.cooledTimer -= dt;
        gy.glow.material.color.setHex(0x80e8ff);
        gy.pillar.visible = false;
        return;
      }
      gy.timer = (gy.timer + dt) % gy.period;
      const eruptPhase = gy.timer > gy.period - 1.5;
      const warnPhase = !eruptPhase && gy.timer > gy.period - 2.4;
      gy.erupting = eruptPhase;
      gy.pillar.visible = eruptPhase;
      gy.glow.material.color.setHex(eruptPhase ? 0xffea00 : warnPhase ? 0xff5722 : 0x7c2d12);
      if (eruptPhase) {
        gy.pillar.scale.y = 0.85 + Math.sin(g.clock.elapsedTime * 22) * 0.18;
        g.heroes.forEach((h) => {
          if (!h.downed && h.armorTimer <= 0 && h.pos.distanceTo(gy.pos) < 1.65) {
            g.hurtHero(h, 14);
          }
        });
      }
    });

    // 2. Update Blizzard Wind Gusts (Level 4)
    if (this.blizzard) {
      const bz = this.blizzard;
      if (bz.activeTimer > 0) {
        bz.activeTimer -= dt;
        const pushForce = 5.4 * bz.dirX;
        g.heroes.forEach((h) => {
          if (h.downed) return;
          // King Michael's Super Strength anchors him solidly against blizzard winds!
          const resistance = h.index === 3 ? 0.18 : 1.0;
          h.pos.x = THREE.MathUtils.clamp(h.pos.x + pushForce * resistance * dt, -19.5, 19.5);
        });
        if (Math.random() < dt * 16) {
          const leader = g.heroes[g.p1Hero];
          if (leader) {
            g.spawnParticles(
              leader.pos.clone().add(new THREE.Vector3(-bz.dirX * 10, 1 + Math.random() * 4, (Math.random() - 0.5) * 14)),
              0xeaf6ff,
              1
            );
          }
        }
      } else {
        bz.timer -= dt;
        if (bz.timer <= 1.5 && !bz.warned) {
          bz.warned = true;
          g.showAlert('🌬️ BLIZZARD GUST INCOMING! Swap to King Michael [4] to brace firmly!', 2.2);
        }
        if (bz.timer <= 0) {
          bz.activeTimer = 3.2;
          bz.timer = 9.0;
          bz.dirX = -bz.dirX;
          bz.warned = false;
          g.audio.sfxSpeed();
        }
      }
    }

    // 3. Update Switch-Activated Drawbridges
    this.bridges.forEach((br) => {
      if (!br.lowered) {
        br.beacon.scale.setScalar(1.0 + Math.sin(g.clock.elapsedTime * 5) * 0.1);
        const heroOnSwitch = g.heroes.some((h) => !h.downed && h.pos.distanceTo(br.switchPos) < 1.85);
        if (heroOnSwitch) {
          br.lowered = true;
          br.sw.material.color.setHex(0x2ecc71);
          br.sw.material.emissive.setHex(0x1b8a5a);
          br.beacon.visible = false;
          g.platforms.push({
            minX: br.bridgeX - br.bridgeW / 2,
            maxX: br.bridgeX + br.bridgeW / 2,
            minZ: br.bridgeZ - br.bridgeD / 2 - 0.8,
            maxZ: br.bridgeZ + br.bridgeD / 2 + 0.8,
            topY: br.y,
          });
          g.audio.sfxVictory();
          g.triggerShake(0.35, 0.25);
          g.spawnParticles(new THREE.Vector3(br.bridgeX, br.y + 0.8, br.bridgeZ), 0xffe57f, 28);
          g.showAlert(`🌉 Switch Activated! The ${br.label} lowered across the river!`, 3.2);
        }
      } else if (br.animT < 1) {
        br.animT = Math.min(1, br.animT + dt * 2.2);
        br.bridgePivot.rotation.x = THREE.MathUtils.lerp(Math.PI * 0.46, 0, br.animT);
      }
    });

    // 4. Interactive Festival Fireworks Pads!
    this.festivalPads.forEach((fp) => {
      if (fp.cd > 0) fp.cd -= dt;
      const h = g.heroes[g.p1Hero];
      if (h && fp.cd <= 0 && h.pos.distanceTo(fp.pos) < 2.0) {
        fp.cd = 1.6;
        g.audio.sfxGoldBerry();
        const cols = [0xff5252, 0xffd740, 0x40c4ff, 0x69f0ae, 0xe040fb];
        for (let k = 0; k < 4; k++) {
          const burst = new THREE.Vector3((Math.random() - 0.5) * 20, 8 + Math.random() * 5, -10 + (Math.random() - 0.5) * 10);
          g.spawnParticles(burst, cols[k % cols.length], 28);
        }
        g.spawnFloatingText(fp.pos.clone().add(new THREE.Vector3(0, 2.2, 0)), '🎆 FESTIVAL FIREWORKS!', '#ffe57f');
      }
    });
  }
}
