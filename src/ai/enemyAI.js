// ============================================================================
// PROACTIVE TACTICAL ENEMY AI (Patrols, Wolf Pack Flanking & Pounce,
// Spider Ranged Web-Spitting, Vine Burrow Ambush, Armored Golems, Swoop Gargoyles)
// ============================================================================
import * as THREE from 'three';

export class EnemyAI {
  constructor(game) {
    this.game = game;
  }

  update(dt) {
    const g = this.game;
    const t = g.clock.elapsedTime;
    const standingHeroes = g.heroes.filter((h) => !h.downed);
    if (standingHeroes.length === 0) return;

    g.enemies.forEach((en, idx) => {
      if (en.dead) return;

      // Update floating 3D HP bar, Ice Cube, & Shield Aura
      if (en.hpBg && en.hpFill) {
        const showHp = en.hp < en.maxHp;
        en.hpBg.visible = showHp;
        en.hpFill.visible = showHp;
        if (showHp) {
          const ratio = Math.max(0.01, en.hp / en.maxHp);
          en.hpFill.scale.x = ratio;
          en.hpFill.position.x = -(1 - ratio) * 0.71;
          en.hpBg.lookAt(g.camera.position);
          en.hpFill.lookAt(g.camera.position);
        }
      }
      if (en.iceCube) en.iceCube.visible = en.frozenTimer > 0;
      if (en.shieldMesh) en.shieldMesh.visible = !!en.shielded;

      if (en.frozenTimer > 0) {
        en.frozenTimer -= dt;
        en.mesh.scale.setScalar(1.0 + Math.sin(t * 24) * 0.02);
        return;
      }
      en.mesh.scale.setScalar(1.0);
      if (en.attackCd > 0) en.attackCd -= dt;
      if (en.specialCd > 0) en.specialCd -= dt;
      else if (en.specialCd === undefined) en.specialCd = 1.6 + (idx % 3) * 0.8;

      // Pick tactical target: Spiders love webbed heroes; others pick nearest standing hero (with Michael tank aggro bias!)
      let target = standingHeroes[0];
      let bestScore = Infinity;
      for (const h of standingHeroes) {
        let d = h.pos.distanceTo(en.pos);
        if (en.type === 'spider' && h.trappedByWeb && d < 24) d -= 14;
        if (h.index === 3 && d < 12) d -= 2.5; // King Michael draws aggro!
        if (d < bestScore) { bestScore = d; target = h; }
      }

      const dist = target.pos.distanceTo(en.pos);
      const aggroRange = en.alerted ? 32 : 24;

      // PROACTIVE PATROL when out of aggro range (never frozen statues!)
      if (dist > aggroRange) {
        en.patrolAngle = (en.patrolAngle || idx * 1.4) + dt * 0.85;
        const patrolTarget = new THREE.Vector3(
          en.home.x + Math.cos(en.patrolAngle) * 4.5,
          en.home.y,
          en.home.z + Math.sin(en.patrolAngle) * 3.0
        );
        const toP = patrolTarget.sub(en.pos);
        toP.y = 0;
        if (toP.length() > 0.25) {
          toP.normalize();
          en.pos.addScaledVector(toP, en.speed * 0.45 * dt);
          en.mesh.position.set(en.pos.x, en.pos.y + Math.abs(Math.sin(t * 6 + en.phase)) * 0.12, en.pos.z);
          en.mesh.rotation.y = Math.atan2(toP.x, toP.z);
        }
        return;
      }

      // First detection alert!
      if (!en.alerted) {
        en.alerted = true;
        if (en.type === 'wolf') {
          g.speech.say(`enemy_${idx}`, () => en.pos, '🐺 AWOOO! Pack attack!', '#ffd54f', 1.9, 9);
          // Alert nearby wolves to coordinate!
          g.enemies.forEach((mate) => {
            if (!mate.dead && mate.type === 'wolf' && mate.pos.distanceTo(en.pos) < 18) mate.alerted = true;
          });
        } else if (en.type === 'spider') {
          g.speech.say(`enemy_${idx}`, () => en.pos, '🕷️ Hehe! Sticky web!', '#e0aaff', 1.8, 9);
        }
      }

      const toTarget = target.pos.clone().sub(en.pos);
      toTarget.y = 0;
      const dir = toTarget.lengthSq() > 0.01 ? toTarget.clone().normalize() : new THREE.Vector3(0, 0, 1);

      // ===== ARCHETYPE-SPECIFIC PROACTIVE BEHAVIORS =====
      if (en.type === 'wolf') {
        this.updateWolf(en, target, dir, dist, dt, t);
      } else if (en.type === 'spider') {
        this.updateSpider(en, target, dir, dist, dt, t);
      } else if (en.type === 'vine_minion') {
        this.updateVineLasher(en, target, dir, dist, dt, t);
      } else if (en.type === 'golem_minion') {
        this.updateGolem(en, target, dir, dist, dt, t);
      } else if (en.type === 'gargoyle_minion') {
        this.updateGargoyle(en, target, dir, dist, dt, t);
      }
    });
  }

  // WILD WOLF: Flanks at an angle, telegraphs a crouch, then LUNGES!
  updateWolf(en, target, dir, dist, dt, t) {
    const g = this.game;
    if (en.lungeTelegraph > 0) {
      en.lungeTelegraph -= dt;
      en.mesh.rotation.y = Math.atan2(dir.x, dir.z);
      en.mesh.scale.set(1.12, 0.82, 1.18); // Crouch telegraph!
      if (en.lungeTelegraph <= 0) {
        en.lungeTimer = 0.42;
        en.lungeDir = dir.clone();
        g.audio.sfxSpeed();
      }
      return;
    }

    if (en.lungeTimer > 0) {
      en.lungeTimer -= dt;
      en.pos.addScaledVector(en.lungeDir, en.speed * 2.45 * dt);
      en.mesh.position.set(en.pos.x, en.pos.y + Math.sin((en.lungeTimer / 0.42) * Math.PI) * 1.1, en.pos.z);
      if (target.pos.distanceTo(en.pos) < 1.9 && en.attackCd <= 0) {
        en.attackCd = 1.1;
        g.hurtHero(target, 14);
      }
      return;
    }

    // Trigger pounce telegraph from mid-range!
    if (dist < 10.5 && dist > 3.2 && en.specialCd <= 0) {
      en.specialCd = 3.8;
      en.lungeTelegraph = 0.55;
      g.spawnFloatingText(en.pos.clone().add(new THREE.Vector3(0, 1.9, 0)), '⚠️ POUNCE!', '#ffca28');
      return;
    }

    // Flanking approach (circles slightly to the side!)
    if (dist > 1.5) {
      const sideSign = en.phase > 3 ? 1 : -1;
      const flank = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(dist > 4 ? sideSign * 0.45 : 0);
      const move = dir.clone().add(flank).normalize();
      en.pos.addScaledVector(move, en.speed * dt);
      en.mesh.position.set(en.pos.x, en.pos.y + Math.abs(Math.sin(t * 11 + en.phase)) * 0.2, en.pos.z);
      en.mesh.rotation.y = Math.atan2(move.x, move.z);
    }

    if (dist <= 1.85 && en.attackCd <= 0) {
      en.attackCd = 1.2;
      g.hurtHero(target, 11);
    }
  }

  // TICKLING SPIDER: Shoots ranged Sticky Webs & scurries to tickle trapped heroes!
  updateSpider(en, target, dir, dist, dt, t) {
    const g = this.game;

    // Shoot sticky web projectile from 6–17 units away!
    if (!target.trappedByWeb && dist < 17 && dist > 5.5 && en.specialCd <= 0) {
      en.specialCd = 4.6;
      en.mesh.rotation.y = Math.atan2(dir.x, dir.z);
      g.audio.sfxWebTrap();
      g.spawnProjectile({
        fromBoss: true,
        kind: 'web_spit',
        pos: en.pos.clone().add(new THREE.Vector3(0, 0.85, 0)),
        vel: dir.clone().multiplyScalar(11.5),
        radius: 0.65,
        damage: 5,
        color: 0xeef5ff,
        life: 1.9,
      });
      return;
    }

    if (dist > 1.55) {
      en.pos.addScaledVector(dir, en.speed * (target.trappedByWeb ? 1.25 : 0.95) * dt);
      en.mesh.position.set(en.pos.x, en.pos.y + Math.abs(Math.sin(t * 14 + en.phase)) * 0.16, en.pos.z);
      en.mesh.rotation.y = Math.atan2(dir.x, dir.z);
      en.mesh.rotation.z = Math.sin(t * 14 + en.phase) * 0.12;
    }

    if (dist <= 1.85 && en.attackCd <= 0) {
      en.attackCd = 1.2;
      if (target.trappedByWeb) {
        g.hurtHero(target, 7);
        g.spawnFloatingText(target.pos.clone().add(new THREE.Vector3(0, 2.3, 0)), 'HAHAHA! 🕷️', '#e0aaff');
      } else {
        g.hurtHero(target, 9);
      }
    }
  }

  // VINE LASHER: Spawns telegraphed Root Snare danger rings & spits thorn seeds!
  updateVineLasher(en, target, dir, dist, dt, t) {
    const g = this.game;
    en.mesh.rotation.y = Math.atan2(dir.x, dir.z);
    en.mesh.position.set(en.pos.x, en.pos.y + Math.sin(t * 4 + en.phase) * 0.08, en.pos.z);

    if (dist < 18 && en.specialCd <= 0) {
      en.specialCd = 3.8;
      // Telegraphed root eruption right under hero!
      g.spawnDangerZone(target.pos.x, target.pos.z, en.pos.y, 2.2, 1.0, 12, 0x69f0ae);
      g.spawnProjectile({
        fromBoss: true,
        kind: 'boss_blast',
        pos: en.pos.clone().add(new THREE.Vector3(0, 1.5, 0)),
        vel: dir.clone().multiplyScalar(11.5),
        radius: 0.55,
        damage: 10,
        color: 0xab47bc,
        life: 2.0,
      });
    } else if (dist > 4.5 && dist < 16) {
      en.pos.addScaledVector(dir, en.speed * dt);
    }
    if (dist <= 2.0 && en.attackCd <= 0) {
      en.attackCd = 1.35;
      g.hurtHero(target, 12);
    }
  }

  // ELEMENTAL GOLEM: Raises Molten Shield (countered by Vanessa's Ice!) & throws Lava Boulders!
  updateGolem(en, target, dir, dist, dt, t) {
    const g = this.game;
    if (en.specialCd <= 0 && dist < 18) {
      en.specialCd = 4.4;
      if (!en.shielded && en.hp < en.maxHp * 0.85) {
        en.shielded = true;
        g.spawnFloatingText(en.pos.clone().add(new THREE.Vector3(0, 2.3, 0)), '🔥 ARMOR UP! (Use Ice!)', '#ff9100');
      } else {
        g.spawnProjectile({
          fromBoss: true,
          kind: 'boss_blast',
          pos: en.pos.clone().add(new THREE.Vector3(0, 1.5, 0)),
          vel: dir.clone().multiplyScalar(12.0),
          radius: 0.72,
          damage: 13,
          color: 0xff5722,
          life: 2.2,
        });
      }
    }
    if (dist > 2.0) {
      en.pos.addScaledVector(dir, en.speed * dt);
      en.mesh.position.set(en.pos.x, en.pos.y + Math.abs(Math.sin(t * 5 + en.phase)) * 0.14, en.pos.z);
      en.mesh.rotation.y = Math.atan2(dir.x, dir.z);
    }
    if (dist <= 2.15 && en.attackCd <= 0) {
      en.attackCd = 1.4;
      g.hurtHero(target, 14);
    }
  }

  // STONE GARGOYLE SENTINEL: Aerial Swoop Raider!
  updateGargoyle(en, target, dir, dist, dt, t) {
    const g = this.game;
    if (en.specialCd <= 0 && dist < 20) {
      en.specialCd = 4.2;
      en.swoopAirTimer = 1.0;
      g.spawnDangerZone(target.pos.x, target.pos.z, en.pos.y, 2.6, 1.0, 14, 0xb388ff);
    }
    const hover = en.swoopAirTimer > 0 ? 4.2 : 1.0 + Math.sin(t * 4 + en.phase) * 0.35;
    if (en.swoopAirTimer > 0) en.swoopAirTimer -= dt;
    if (dist > 2.2) en.pos.addScaledVector(dir, en.speed * dt);
    en.mesh.position.set(en.pos.x, en.pos.y + hover, en.pos.z);
    en.mesh.rotation.y = Math.atan2(dir.x, dir.z);
    if (dist <= 2.0 && en.swoopAirTimer <= 0 && en.attackCd <= 0) {
      en.attackCd = 1.3;
      g.hurtHero(target, 12);
    }
  }
}
