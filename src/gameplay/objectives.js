// ============================================================================
// MULTI-STEP QUEST OBJECTIVE TRACKER + 3D GLOWING WAYPOINT BEACON (All 6 Deep Biomes)
// ============================================================================
import * as THREE from 'three';

export class ObjectiveSystem {
  constructor(game) {
    this.game = game;
    this.steps = [];
    this.activeIdx = 0;
    this.beacon = null;
    this.listEl = document.getElementById('quest-checklist');
  }

  clear() {
    if (this.beacon) {
      this.game.worldGroup.remove(this.beacon);
      this.beacon = null;
    }
    this.steps = [];
    this.activeIdx = 0;
    if (this.listEl) this.listEl.innerHTML = '';
  }

  initForLevel(levelIdx) {
    this.clear();
    const g = this.game;

    const defs = {
      0: [
        {
          text: 'Burn the Thorn Bramble (Daniel [2]) & fight through the forest ambush',
          targetPos: () => new THREE.Vector3(0, 0, -22),
          check: () => {
            const bramble = g.obstacles.find((o) => o.type === 'bramble');
            return !bramble || !bramble.active;
          },
        },
        {
          text: 'Step on the Golden Bridge Switch (-X) to lower the Woodland Drawbridge',
          targetPos: () => new THREE.Vector3(-9.5, 0, -45),
          check: () => g.hazards.bridges.some((b) => b.lowered) || g.heroes[g.p1Hero]?.pos.z < -60,
        },
        {
          text: 'Clear the Wolf Pack & smash the Giant Boulder (Michael [4])',
          targetPos: () => new THREE.Vector3(0, 0, -112),
          check: () => {
            const b = g.obstacles.find((o) => o.type === 'boulder');
            return (!b || !b.active) && g.heroes[g.p1Hero]?.pos.z < -125;
          },
        },
        {
          text: 'Defeat the Giant Grizzly Bear & speak with the Keeper of the Forest',
          targetPos: () => (g.boss && !g.boss.dead ? g.boss.pos : (g.keeperObj ? g.keeperObj.pos : new THREE.Vector3(0, 0, -182))),
          check: () => !!g.levelGoalTriggered,
        },
      ],
      1: [
        {
          text: 'Burn the Canopy Bramble & ride the first Moving Canopy Platform',
          targetPos: () => new THREE.Vector3(0, 0, -48),
          check: () => g.heroes[g.p1Hero]?.pos.z < -56,
        },
        {
          text: 'Clear the Tangled Canopy Maze & cross the second Moving Platform',
          targetPos: () => new THREE.Vector3(0, 0, -124),
          check: () => g.heroes[g.p1Hero]?.pos.z < -132,
        },
        {
          text: 'Defeat the Giant Vine Monster at the Canopy Nest Spire',
          targetPos: () => (g.boss ? g.boss.pos : new THREE.Vector3(0, 0, -160)),
          check: () => !!(g.boss && g.boss.dead),
        },
        {
          text: 'Hold the Glowing Green Egg with Prince Joshua [1] to hatch Speedy!',
          targetPos: () => (g.eggObj ? g.eggObj.pos : new THREE.Vector3(0, 0, -184)),
          check: () => !!(g.eggObj && g.eggObj.hatched),
        },
      ],
      2: [
        {
          text: 'Dodge/cool Volcanic Geysers (Vanessa [3]) & smash the first Boulder',
          targetPos: () => new THREE.Vector3(0, 0, -45),
          check: () => {
            const b = g.obstacles.find((o) => o.type === 'boulder' && o.pos.z > -70);
            return !b || !b.active;
          },
        },
        {
          text: 'Charge up both Steep Ash Slopes with Joshua + Speedy [1 + Shift]',
          targetPos: () => new THREE.Vector3(0, 7.0, -138),
          check: () => g.heroes[g.p1Hero]?.pos.z < -136,
        },
        {
          text: 'Defeat the Magma Golem (Ice Blasts deal SUPER damage!)',
          targetPos: () => (g.boss ? g.boss.pos : new THREE.Vector3(0, 7.0, -166)),
          check: () => !!(g.boss && g.boss.dead),
        },
        {
          text: 'Hold the Glowing Red Egg with Prince Daniel [2] to hatch Ember!',
          targetPos: () => (g.eggObj ? g.eggObj.pos : new THREE.Vector3(0, 7.0, -188)),
          check: () => !!(g.eggObj && g.eggObj.hatched),
        },
      ],
      3: [
        {
          text: 'Brave the Blizzard Gusts (Michael anchors!) & melt the outer Ice Wall (Daniel)',
          targetPos: () => new THREE.Vector3(0, 0, -20),
          check: () => {
            const firstIce = g.obstacles.find((o) => o.type === 'ice_barrier' && o.pos.z > -40);
            return !firstIce || !firstIce.active;
          },
        },
        {
          text: 'Leap Frozen Gorge & melt the Heavy Ice Fortress barriers',
          targetPos: () => new THREE.Vector3(0, 0, -120),
          check: () => g.heroes[g.p1Hero]?.pos.z < -134,
        },
        {
          text: 'Defeat The Yeti at Avalanche Peak (Inferno Blasts deal SUPER damage!)',
          targetPos: () => (g.boss ? g.boss.pos : new THREE.Vector3(0, 0, -164)),
          check: () => !!(g.boss && g.boss.dead),
        },
        {
          text: 'Hold the Glowing Blue Egg with Queen Vanessa [3] to hatch Frosty!',
          targetPos: () => (g.eggObj ? g.eggObj.pos : new THREE.Vector3(0, 0, -186)),
          check: () => !!(g.eggObj && g.eggObj.hatched),
        },
      ],
      4: [
        {
          text: 'Melt the Seal & freeze 2 Ice Bridges across the Ruin Chasms (Vanessa [3 + K])',
          targetPos: () => new THREE.Vector3(0, 0, -84),
          check: () => g.heroes[g.p1Hero]?.pos.z < -92,
        },
        {
          text: 'Clear Twin Rune Courtyard, smash the Boulder & climb the Steep Ramp',
          targetPos: () => new THREE.Vector3(0, 3.0, -154),
          check: () => g.heroes[g.p1Hero]?.pos.z < -154,
        },
        {
          text: 'Defeat the swooping Stone Gargoyle at the Belfry',
          targetPos: () => (g.boss ? g.boss.pos : new THREE.Vector3(0, 3.0, -180)),
          check: () => !!(g.boss && g.boss.dead),
        },
        {
          text: 'Hold the Glowing Purple Egg with King Michael [4] to hatch Samson!',
          targetPos: () => (g.eggObj ? g.eggObj.pos : new THREE.Vector3(0, 3.0, -200)),
          check: () => !!(g.eggObj && g.eggObj.hatched),
        },
      ],
      5: [
        {
          text: 'Floor 1: Descend from the Castle & shatter the Obsidian Gate (Michael [4 + J])',
          targetPos: () => new THREE.Vector3(0, 1.0, -28),
          check: () => {
            const gate = g.obstacles.find((o) => o.type === 'obsidian_gate');
            return !gate || !gate.active;
          },
        },
        {
          text: 'Floor 2: Freeze the Subterranean River (Vanessa [3 + K]) & melt the Frost Seal (Daniel)',
          targetPos: () => new THREE.Vector3(0, 0.0, -88),
          check: () => {
            const ice = g.obstacles.find((o) => o.type === 'ice_barrier');
            return !ice || !ice.active;
          },
        },
        {
          text: 'Floor 3: Descend into the Deep Under-Cavern & defeat THE GREAT BLACK DRAGON!',
          targetPos: () => (g.boss ? g.boss.pos : new THREE.Vector3(0, -2.5, -172)),
          check: () => !!(g.boss && g.boss.dead),
        },
      ],
    };

    this.steps = (defs[levelIdx] || []).map((s) => ({ ...s, done: false }));
    this.activeIdx = 0;
    this.createBeacon();
    this.renderChecklist();
  }

  createBeacon() {
    const g = new THREE.Group();
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.55, 12, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffd740, transparent: true, opacity: 0.28, side: THREE.DoubleSide })
    );
    beam.position.y = 6.0;
    const diamond = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.65),
      new THREE.MeshStandardMaterial({ color: 0xffe57f, emissive: 0xffab00, emissiveIntensity: 0.9 })
    );
    diamond.position.y = 4.5;
    g.add(beam, diamond);
    g.userData = { diamond };
    this.game.worldGroup.add(g);
    this.beacon = g;
  }

  getActiveTargetPos() {
    const step = this.steps[this.activeIdx];
    return step ? step.targetPos() : null;
  }

  update(dt) {
    if (this.steps.length === 0) return;

    let changed = false;
    while (this.activeIdx < this.steps.length && this.steps[this.activeIdx].check()) {
      this.steps[this.activeIdx].done = true;
      this.activeIdx++;
      changed = true;
      this.game.audio.sfxBerry();
      if (this.activeIdx < this.steps.length) {
        this.game.showAlert(`✅ Objective Complete! Next: ${this.steps[this.activeIdx].text}`, 2.8);
      }
    }
    if (changed) this.renderChecklist();

    if (this.beacon) {
      const pos = this.getActiveTargetPos();
      if (pos) {
        this.beacon.visible = true;
        this.beacon.position.set(pos.x, pos.y, pos.z);
        const d = this.beacon.userData.diamond;
        if (d) {
          d.rotation.y += dt * 2.4;
          d.position.y = 4.2 + Math.sin(this.game.clock.elapsedTime * 3.5) * 0.45;
        }
      } else {
        this.beacon.visible = false;
      }
    }
  }

  renderChecklist() {
    if (!this.listEl) return;
    this.listEl.innerHTML = this.steps
      .map((s, idx) => {
        const cls = s.done ? 'q-done' : idx === this.activeIdx ? 'q-active' : 'q-pending';
        const icon = s.done ? '✅' : idx === this.activeIdx ? '▶' : '○';
        return `<li class="${cls}"><span>${icon}</span> ${s.text}</li>`;
      })
      .join('');
  }
}
