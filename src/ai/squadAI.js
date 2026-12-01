// ============================================================================
// AUTONOMOUS ROYAL FAMILY SQUAD AI (Vanguard, Striker, Support, Skirmisher)
// Makes non-controlled family members fight, flank, freeze, tank, rescue webs,
// and revive downed allies like a real heroic team!
// ============================================================================
import * as THREE from 'three';

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export class SquadAI {
  constructor(game) {
    this.game = game;
    this.stanceIndex = 0; // 0 = attack, 1 = protect, 2 = regroup
  }

  getStance() {
    return ['attack', 'protect', 'regroup'][this.stanceIndex];
  }

  cycleStance() {
    this.stanceIndex = (this.stanceIndex + 1) % 3;
    return this.stanceIndex;
  }

  /**
   * Computes autonomous movement direction & executes AI combat/support actions
   * for a non-player-controlled family member.
   */
  computeAction(hero, dt, leader) {
    const g = this.game;
    const moveDir = new THREE.Vector3();
    if (!leader || hero.downed || hero.trappedByWeb) return moveDir;

    hero.aiActionCd = Math.max(0, (hero.aiActionCd || 0) - dt);
    hero.aiStrafePhase = (hero.aiStrafePhase || hero.index * 1.7) + dt * 1.4;

    const stance = this.getStance();
    const distToLeader = hero.pos.distanceTo(leader.pos);

    // 0. If way behind across a chasm/ledge, catch up cleanly near leader
    if (distToLeader > 22) {
      hero.pos.copy(leader.pos).add(new THREE.Vector3((hero.index - 1.5) * 1.6, 0.4, 1.8));
      hero.vel.set(0, 0, 0);
      return moveDir;
    }

    // In REGROUP stance, prioritize sticking tight to leader (for platforming!)
    if (stance === 'regroup') {
      return this.followFormation(hero, leader, 2.5);
    }

    // 1. PRIORITY 1: REVIVE ANY DOWNED FAMILY MEMBER!
    const downedAlly = g.heroes.find((ally) => ally.downed && ally.pos.distanceTo(hero.pos) < 22);
    if (downedAlly && (hero.def.role === 'vanguard' || hero.def.role === 'support' || stance === 'protect')) {
      const toAlly = downedAlly.pos.clone().sub(hero.pos);
      toAlly.y = 0;
      const d = toAlly.length();
      if (d > 1.45) {
        moveDir.copy(toAlly.normalize());
        g.speech.say(hero.def.id, () => hero.pos, pickRandom(hero.def.barks.revive), hero.def.cssColor, 2.2, 6.5);
        return moveDir;
      } else {
        // Stand guard beside downed ally & smash/freeze nearby threats!
        if (hero.index === 3 && g.bondedDragons[3] && hero.armorTimer <= 0 && hero.aiActionCd <= 0) {
          hero.armorTimer = 3.5;
          hero.aiActionCd = 2.0;
        }
        return moveDir;
      }
    }

    // 2. PRIORITY 2: RESCUE A WEBBED FAMILY MEMBER (after a 2.0s window so player can still swap if they want!)
    const webbedAlly = g.heroes.find((ally) => !ally.downed && ally.trappedByWeb && (ally.webTrappedTime || 0) > 1.8);
    if (webbedAlly) {
      const toWeb = webbedAlly.pos.clone().sub(hero.pos);
      toWeb.y = 0;
      const d = toWeb.length();
      g.speech.say(hero.def.id, () => hero.pos, pickRandom(hero.def.barks.webRescue), hero.def.cssColor, 2.3, 5.5);

      // Daniel or Vanessa can shoot the web from range!
      if ((hero.index === 1 || hero.index === 2) && d < 12 && hero.aiActionCd <= 0) {
        hero.facing = Math.atan2(toWeb.x, toWeb.z);
        this.performAIAttack(hero, webbedAlly.pos, true);
        return moveDir;
      }
      if (d > 2.4) {
        moveDir.copy(toWeb.normalize());
        return moveDir;
      } else if (hero.aiActionCd <= 0) {
        hero.facing = Math.atan2(toWeb.x, toWeb.z);
        this.performAIAttack(hero, webbedAlly.pos, true);
        return moveDir;
      }
    }

    // 3. PRIORITY 3: ENGAGE ACTIVE THREATS (Enemies & Activated Boss)
    const searchRadius = stance === 'attack' ? 24 : 15;
    const target = this.pickBestTarget(hero, leader, searchRadius);

    if (target) {
      const toT = target.pos.clone().sub(hero.pos);
      toT.y = 0;
      const dist = toT.length();
      const dir = dist > 0.05 ? toT.clone().normalize() : new THREE.Vector3(0, 0, -1);
      const role = hero.def.role;
      const isBoss = !!target.isBoss;
      const engageReach = isBoss ? 4.4 : 2.7;

      // Avoid standing inside active boss telegraphed Danger Zones!
      const dodgeVec = this.getDangerDodgeVector(hero);
      if (dodgeVec) return dodgeVec;

      if (role === 'vanguard') {
        // KING MICHAEL: Charges straight to front line to tank & slam!
        if (dist > engageReach) {
          moveDir.copy(dir);
        } else if (hero.aiActionCd <= 0) {
          hero.facing = Math.atan2(dir.x, dir.z);
          this.performAIAttack(hero, target.pos, false);
        }
        return moveDir;
      }

      if (role === 'skirmisher') {
        // PRINCE JOSHUA: Fast hit-and-run flanker!
        if (hero.aiActionCd > 0.35 && dist < 4.5) {
          // Strafe / orbit out briefly after slashing
          const tangent = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(Math.sin(hero.aiStrafePhase) >= 0 ? 1 : -1);
          moveDir.copy(tangent.addScaledVector(dir, -0.35).normalize());
        } else if (dist > engageReach + 0.4) {
          // Approach at slight flank angle
          const flank = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(0.35);
          moveDir.copy(dir.clone().add(flank).normalize());
        } else if (hero.aiActionCd <= 0) {
          hero.facing = Math.atan2(dir.x, dir.z);
          this.performAIAttack(hero, target.pos, false);
        }
        return moveDir;
      }

      if (role === 'striker' || role === 'support') {
        // PRINCE DANIEL & QUEEN VANESSA: Hold smart mid-range (7–11 units) & fire Fireballs / Ice Blasts!
        const idealMin = isBoss ? 8.0 : 5.8;
        const idealMax = isBoss ? 14.0 : 11.5;
        if (dist < idealMin) {
          // Kite cleanly away while keeping line of sight
          const side = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(hero.index === 1 ? 0.5 : -0.5);
          moveDir.copy(dir.clone().negate().add(side).normalize());
        } else if (dist > idealMax) {
          moveDir.copy(dir);
        } else {
          // Gentle combat strafe
          const strafe = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(Math.sin(hero.aiStrafePhase) * 0.45);
          moveDir.copy(strafe);
        }
        if (dist <= idealMax + 2.5 && hero.aiActionCd <= 0) {
          hero.facing = Math.atan2(dir.x, dir.z);
          this.performAIAttack(hero, target.pos, false);
        }
        return moveDir;
      }
    }

    // 4. IDLE SCOUTING: Call out nearby Gold Berries if Joshua spots one!
    if (hero.index === 0) {
      const nearGold = g.goldBerries.find((gb) => !gb.collected && gb.pos.distanceTo(hero.pos) < 11);
      if (nearGold) {
        g.speech.say(hero.def.id, () => hero.pos, hero.def.barks.secret[0], hero.def.cssColor, 2.6, 14);
      }
    }

    return this.followFormation(hero, leader, 3.2);
  }

  followFormation(hero, leader, spacing = 3.0) {
    const moveDir = new THREE.Vector3();
    const angle = hero.index * 1.55 + 1.05;
    const targetPos = leader.pos.clone().add(new THREE.Vector3(Math.cos(angle) * spacing, 0, Math.sin(angle) * spacing + 1.3));
    const toTarget = targetPos.sub(hero.pos);
    toTarget.y = 0;
    if (toTarget.length() > 1.25) moveDir.copy(toTarget.normalize());
    return moveDir;
  }

  getDangerDodgeVector(hero) {
    for (const dz of this.game.dangerZones) {
      const dx = hero.pos.x - dz.pos.x;
      const dzDiff = hero.pos.z - dz.pos.z;
      const dist = Math.hypot(dx, dzDiff);
      if (dist < dz.radius + 1.1) {
        const out = new THREE.Vector3(dx || 0.5, 0, dzDiff || 0.5).normalize();
        return out;
      }
    }
    return null;
  }

  pickBestTarget(hero, leader, radius) {
    const g = this.game;
    let best = null;
    let bestScore = -Infinity;

    for (const en of g.enemies) {
      if (en.dead) continue;
      const dHero = hero.pos.distanceTo(en.pos);
      const dLead = leader.pos.distanceTo(en.pos);
      if (dHero > radius && dLead > radius) continue;

      let score = 40 - dHero * 1.5;
      // Vanessa prioritizes unfrozen fast/shielded threats!
      if (hero.def.role === 'support') {
        if (en.frozenTimer <= 0) score += 14;
        if (en.shielded) score += 22; // Counter Magma Golem armor!
      }
      // Joshua prioritizes spiders rushing webbed allies!
      if (hero.def.role === 'skirmisher' && en.type === 'spider') score += 12;
      // Michael prioritizes enemies closest to leader!
      if (hero.def.role === 'vanguard') score += Math.max(0, 15 - dLead);

      if (score > bestScore) { bestScore = score; best = { pos: en.pos, isBoss: false, ref: en }; }
    }

    if (g.boss && !g.boss.dead && g.boss.activated) {
      const dBoss = hero.pos.distanceTo(g.boss.pos);
      if (dBoss < radius + 8) {
        const bossScore = 36 - dBoss * 0.7;
        if (bossScore > bestScore) best = { pos: g.boss.pos, isBoss: true, ref: g.boss };
      }
    }
    return best;
  }

  performAIAttack(hero, targetPos, isWebRescue = false) {
    const g = this.game;
    const bonded = g.bondedDragons[hero.index];
    const dir = targetPos.clone().sub(hero.pos);
    dir.y = 0;
    if (dir.lengthSq() < 0.001) dir.set(0, 0, -1);
    dir.normalize();
    hero.facing = Math.atan2(dir.x, dir.z);

    if (!isWebRescue && Math.random() < 0.28) {
      g.speech.say(hero.def.id, () => hero.pos, pickRandom(hero.def.barks.engage), hero.def.cssColor, 2.0, 6.0);
    }

    // Always allow AI attack to free webbed teammates nearby
    g.tryBreakNearbyWebs(hero.pos, 4.4);

    if (hero.index === 0) {
      // Joshua AI Wind Slash
      hero.aiActionCd = 1.05;
      hero.vel.x += dir.x * 10;
      hero.vel.z += dir.z * 10;
      const strikePos = hero.pos.clone().addScaledVector(dir, 1.7);
      g.spawnSlashVfx(strikePos, hero.facing, 0x39e58c, bonded ? 2.7 : 2.1);
      g.dealAreaDamage(strikePos, 2.8, bonded ? 20 : 14, 'wind', true);
    } else if (hero.index === 1) {
      // Daniel AI Fireball (does NOT drain player's Royal Magic!)
      hero.aiActionCd = 1.45;
      g.spawnProjectile({
        kind: bonded ? 'inferno' : 'fire',
        fromAI: true,
        pos: hero.pos.clone().add(new THREE.Vector3(0, 1.15, 0)).addScaledVector(dir, 0.9),
        vel: dir.clone().multiplyScalar(bonded ? 22 : 18),
        radius: bonded ? 0.9 : 0.58,
        damage: bonded ? 24 : 15,
        color: bonded ? 0xff7b00 : 0xff4500,
        life: 1.9,
      });
    } else if (hero.index === 2) {
      // Vanessa AI Ice Blast (freezes threats without draining player's Royal Magic!)
      hero.aiActionCd = 1.7;
      g.spawnProjectile({
        kind: bonded ? 'glacial' : 'ice',
        fromAI: true,
        pos: hero.pos.clone().add(new THREE.Vector3(0, 1.15, 0)).addScaledVector(dir, 0.9),
        vel: dir.clone().multiplyScalar(19),
        radius: bonded ? 0.95 : 0.62,
        damage: bonded ? 18 : 12,
        color: 0x5ce1ff,
        life: 1.9,
      });
    } else if (hero.index === 3) {
      // Michael AI Heavy Ground Slam (draws aggro & knocks back enemies!)
      hero.aiActionCd = 1.35;
      const hitPos = hero.pos.clone().addScaledVector(dir, 1.8);
      g.spawnShockwaveVfx(hitPos, bonded ? 0xd8b4fe : 0xf5c953, 0.8);
      g.dealAreaDamage(hitPos, bonded ? 3.8 : 3.0, bonded ? 28 : 18, bonded ? 'titan' : 'strength', true);
    }
  }
}
