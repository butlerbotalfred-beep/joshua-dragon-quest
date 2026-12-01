// ============================================================================
// SIX DEEP MULTI-ZONE BIOME BLUEPRINTS (200–240 Units Each, Distinct Mechanics!)
// ============================================================================

export function buildRichBiome(game, def) {
  const idx = def.index;
  const hz = game.hazards;

  if (idx === 0) {
    // ========================================================================
    // LEVEL 1: THE GREAT WOODS (3 Zones: Ambush Clearing -> Wolf Creek Drawbridge -> Bear Hollow)
    // ========================================================================
    // Zone 1: Berry-Gathering Clearing (z = +12..-50) + East Glade Push Puzzle
    game.addGroundSegment(0, -19, 26, 62, def.biome, 0);
    game.addGroundSegment(16, -24, 12, 16, def.biome, 0); // Secret East Glade!

    // River Chasm #1 with Switch-Activated Wooden Drawbridge! (z = -50..-60)
    game.addChasmZone(0, -55, 34, 10, 'water');
    hz.addSwitchBridge(-9.5, -45, 0, -55, 7.5, 10, 0, 'Woodland Drawbridge');

    // Zone 2: Wolf Creek Ravine (z = -60..-122) + West Berry Hollow
    game.addGroundSegment(0, -91, 26, 62, def.biome, 0);
    game.addGroundSegment(-16, -92, 10, 14, def.biome, 0); // Secret West Hollow!

    // Jumpable Forest Brook (z = -122..-128) -> Zone 3: Bear Hollow & Keeper's Glade (z = -128..-194)
    game.addChasmZone(0, -125, 34, 6, 'water');
    game.addGroundSegment(0, -161, 32, 66, def.biome, 0);

    // Lush framing pine trees across all 3 zones
    const trees = [];
    for (let z = 10; z >= -190; z -= 11) {
      if (!(z < -16 && z > -33)) trees.push([13.8, z, 1.15]);
      if (!(z < -85 && z > -100)) trees.push([-13.8, z, 1.15]);
      trees.push([-20.5, z + 4, 1.35], [20.5, z - 4, 1.3]);
    }
    game.addStylizedTrees(trees);

    // Friendly Woodland Wildlife (peaceful background ambience!)
    [
      ['deer', -8.5, -2], ['rabbit', 7.5, -10], ['owl', -11.5, -22],
      ['deer', 9.2, -74], ['rabbit', -15.5, -92], ['owl', 11.5, -138], ['deer', -11, -172],
    ].forEach(([k, wx, wz]) => game.addPeacefulAnimal(k, wx, wz));

    game.addCastleStructure(0, 0, -214, 1.35);

    // Zone 1 Encounters & Obstacles
    game.addSpiderWeb(-1.5, -11);
    game.addEnemy('spider', -5.5, -15);
    game.addEnemy('spider', 5.5, -17);
    game.addObstacle('bramble', 0, -22);
    game.addEnemy('wolf', -5, -34);
    game.addEnemy('wolf', 5, -36);
    game.addPushSwitchPuzzle(14.5, -21, 18.5, -27, 'l1_g1', 18.5, -22, 0);

    // Zone 2 Encounters & Obstacles (Wolf Pack + Spider Trap + Boulder)
    game.addEnemy('wolf', -6, -74);
    game.addEnemy('wolf', 0, -78);
    game.addEnemy('wolf', 6, -76);
    game.addSpiderWeb(0, -96);
    game.addEnemy('spider', 6.5, -98);
    game.addEnemy('spider', -6.5, -100);
    game.addObstacle('boulder', 0, -112);

    // Scarce Berry Bushes (multiple bushes needed for full recharge)
    game.addBerryBush(-8.5, -7, 'green');
    game.addBerryBush(8.5, -39, 'red');
    game.addBerryBush(-16.5, -90, 'green');
    game.addBerryBush(9.5, -106, 'red');
    game.addBerryBush(-11, -142, 'green');
    game.addBerryBush(11, -142, 'red');

    // 3 Hidden Gold Berries (l1_g1 spawns from East Glade switch puzzle!)
    game.addGoldBerry('l1_g2', -17.5, -94);
    game.addGoldBerry('l1_g3', 12.0, -174);

    // Zone 3 Boss & Keeper of the Forest
    game.addBoss(def.bossType, def.bossName, 0, -156);
    game.spawnKeeperOfTheForest(0, -182);
  } else if (idx === 1) {
    // ========================================================================
    // LEVEL 2: TREETOP CANOPY (Moving Bridges + Branching Canopy + Egg Race!)
    // ========================================================================
    game.addGroundSegment(0, -16, 22, 54, def.biome, 0);
    game.addChasmZone(0, -48, 30, 10, 'water');
    game.addMovingPlatform(0, -48, 8.0, 7.5, def.biome, 0.05, 'x', 5.4, 1.35);

    // Zone 2: Tangled Canopy Deck + West & East Lookouts
    game.addGroundSegment(0, -86, 22, 66, def.biome, 0);
    game.addGroundSegment(-15, -86, 10, 16, def.biome, 0); // West Lookout
    game.addGroundSegment(15, -102, 10, 14, def.biome, 0); // East Lookout

    game.addChasmZone(0, -124, 30, 10, 'water');
    game.addMovingPlatform(0, -124, 8.0, 7.5, def.biome, 0.05, 'x', -5.6, 1.55);

    // Zone 3: Canopy Nest Spire (Boss + Speedy's Green Egg!)
    game.addGroundSegment(0, -162, 30, 66, def.biome, 0);

    const trees = [];
    for (let z = 8; z >= -190; z -= 12) trees.push([-16.5, z, 1.45], [16.5, z, 1.45]);
    game.addStylizedTrees(trees);

    // Zone 1
    game.addObstacle('bramble', 0, -14);
    game.addEnemy('spider', -5, -24);
    game.addEnemy('vine_minion', 4.5, -28);
    game.addSpiderWeb(0, -34);
    game.addEnemy('wolf', -5, -36);

    // Zone 2
    game.addEnemy('vine_minion', -5, -68);
    game.addEnemy('vine_minion', 5, -72);
    game.addObstacle('bramble', 0, -86);
    game.addEnemy('spider', -14, -84);
    game.addEnemy('wolf', -4, -102);
    game.addEnemy('wolf', 4, -104);
    game.addSpiderWeb(0, -110);

    // Zone 3 Egg-Seekers + Giant Vine Monster Boss
    game.addEnemy('vine_minion', -7, -142);
    game.addEnemy('vine_minion', 7, -142);

    game.addBerryBush(-7, -6, 'green');
    game.addBerryBush(7, -36, 'red');
    game.addBerryBush(16, -100, 'green');
    game.addBerryBush(-8, -112, 'red');
    game.addBerryBush(-11, -148, 'green');
    game.addBerryBush(11, -148, 'red');

    game.addGoldBerry('l2_g1', -8.5, -20);
    game.addGoldBerry('l2_g2', -17.0, -88);
    game.addGoldBerry('l2_g3', 11.5, -180);

    game.addBoss(def.bossType, def.bossName, 0, -160);
    game.spawnDragonEgg(def.eggPropKey, 0x39e58c, 0, -184, 0);
  } else if (idx === 2) {
    // ========================================================================
    // LEVEL 3: SCORCHED CAVERNS (Timed Volcanic Geysers + Double Hyper-Speed Slopes!)
    // ========================================================================
    // Zone 1: Volcanic Vent Tunnels (y = 0)
    game.addGroundSegment(0, -22, 24, 66, def.biome, 0);
    game.addGroundSegment(16, -26, 10, 14, def.biome, 0); // Secret Lava Ledge
    hz.addVolcanicGeyser(-4, -14, 0, 4.4, 0.0);
    hz.addVolcanicGeyser(4, -22, 0, 4.4, 2.2);
    hz.addVolcanicGeyser(0, -34, 0, 4.2, 1.0);

    // Steep Ash Slope #1 (y = 0 -> 3.5) flanked by lava!
    game.addSteepSlope(0, -61, 11, 12, 0, 3.5);
    game.addChasmZone(-10, -61, 9, 12, 'lava');
    game.addChasmZone(10, -61, 9, 12, 'lava');

    // Zone 2: Mid-Cavern Obsidian Bridge (y = 3.5)
    game.addGroundSegment(0, -96, 24, 58, def.biome, 3.5);
    hz.addVolcanicGeyser(-5, -86, 3.5, 4.0, 0.5);
    hz.addVolcanicGeyser(5, -96, 3.5, 4.0, 2.5);

    // Steep Ash Slope #2 (y = 3.5 -> 7.0)
    game.addSteepSlope(0, -131, 11, 12, 3.5, 7.0);
    game.addChasmZone(-10, -131, 9, 12, 'lava');
    game.addChasmZone(10, -131, 9, 12, 'lava');

    // Zone 3: Obsidian Caldera Boss Arena (y = 7.0)
    game.addGroundSegment(0, -168, 32, 62, def.biome, 7.0);

    game.addObstacle('magma_vent', -3, -28, 0);
    game.addObstacle('magma_vent', 3, -28, 0);
    game.addObstacle('boulder', 0, -45, 0);
    game.addEnemy('golem_minion', -5, -18, 0);
    game.addEnemy('golem_minion', 5, -38, 0);

    game.addEnemy('spider', -5, -78, 3.5);
    game.addSpiderWeb(0, -82, 3.5);
    game.addEnemy('golem_minion', 5, -94, 3.5);
    game.addEnemy('golem_minion', -5, -108, 3.5);
    game.addObstacle('boulder', 0, -116, 3.5);

    game.addBerryBush(-8, -6, 'green', 0);
    game.addBerryBush(8, -40, 'red', 0);
    game.addBerryBush(-9, -76, 'green', 3.5);
    game.addBerryBush(9, -110, 'red', 3.5);
    game.addBerryBush(-12, -150, 'green', 7.0);
    game.addBerryBush(12, -150, 'red', 7.0);

    game.addGoldBerry('l3_g1', 17.5, -26, 1.1);
    game.addGoldBerry('l3_g2', -9.5, -102, 4.6);
    game.addGoldBerry('l3_g3', 11.5, -184, 8.1);

    game.addBoss(def.bossType, def.bossName, 0, -166, 7.0);
    game.spawnDragonEgg(def.eggPropKey, 0xff5238, 0, -188, 7.0);
  } else if (idx === 3) {
    // ========================================================================
    // LEVEL 4: FROSTPEAK RIDGE (Periodic Blizzard Gusts + Heavy Ice Fortress!)
    // ========================================================================
    hz.enableBlizzard();

    // Zone 1: Wind-Swept Cliffside
    game.addGroundSegment(0, -24, 24, 70, def.biome, 0);
    game.addGroundSegment(-16, -30, 10, 14, def.biome, 0); // Secret Frozen Alcove

    // Icy River Gorge (Jumpable with Joshua Hyper-Speed!)
    game.addChasmZone(0, -63, 30, 8, 'water');

    // Zone 2: Heavy Ice Fortress
    game.addGroundSegment(0, -98, 24, 62, def.biome, 0);
    game.addChasmZone(0, -132, 30, 6, 'water');

    // Zone 3: Yeti's Avalanche Peak
    game.addGroundSegment(0, -166, 32, 62, def.biome, 0);

    const trees = [];
    for (let z = 8; z >= -190; z -= 11) trees.push([-14.5, z, 1.25], [14.5, z, 1.2]);
    game.addStylizedTrees(trees, true);

    game.addObstacle('ice_barrier', 0, -20, 0);
    game.addEnemy('wolf', -5, -12);
    game.addEnemy('wolf', 5, -14);
    game.addEnemy('wolf', -5, -36);
    game.addEnemy('spider', 5, -44);
    game.addSpiderWeb(0, -48);

    game.addObstacle('ice_barrier', 0, -82, 0);
    game.addEnemy('wolf', -6, -94);
    game.addEnemy('wolf', 6, -96);
    game.addEnemy('golem_minion', 0, -108);
    game.addObstacle('ice_barrier', 0, -120, 0);

    game.addBerryBush(-8, -8, 'green');
    game.addBerryBush(8, -42, 'red');
    game.addBerryBush(-9, -76, 'green');
    game.addBerryBush(9, -114, 'red');
    game.addBerryBush(-12, -150, 'green');
    game.addBerryBush(12, -150, 'red');

    game.addGoldBerry('l4_g1', -17.5, -30);
    game.addGoldBerry('l4_g2', 9.5, -104);
    game.addGoldBerry('l4_g3', -12.0, -184);

    game.addBoss(def.bossType, def.bossName, 0, -164);
    game.spawnDragonEgg(def.eggPropKey, 0x5ce1ff, 0, -186, 0);
  } else if (idx === 4) {
    // ========================================================================
    // LEVEL 5: THE CRAGLANDS (Multi-Island Ice Bridges + Twin Ruin Switches!)
    // ========================================================================
    // Zone 1: Ruin Entrance & Multi-Island Chasm
    game.addGroundSegment(0, -14, 24, 48, def.biome, 0);
    game.addChasmZone(0, -44, 30, 12, 'water'); // Ice Bridge #1!
    game.addGroundSegment(0, -64, 22, 28, def.biome, 0);
    game.addChasmZone(0, -84, 30, 12, 'water'); // Ice Bridge #2!

    // Zone 2: Twin Rune Courtyard
    game.addGroundSegment(0, -116, 26, 52, def.biome, 0);
    game.addPushSwitchPuzzle(-8, -106, -8, -116, 'l5_g2', -4, -116, 0);

    // Steep Ruin Ramp -> Zone 3: Gargoyle Belfry (y = 3.0)
    game.addSteepSlope(0, -148, 12, 12, 0, 3.0);
    game.addGroundSegment(0, -182, 32, 56, def.biome, 3.0);

    game.addObstacle('ice_barrier', 0, -18, 0);
    game.addEnemy('gargoyle_minion', -5, -12, 0);
    game.addEnemy('wolf', 5, -28, 0);
    game.addEnemy('gargoyle_minion', -5, -62, 0);
    game.addEnemy('gargoyle_minion', 5, -66, 0);

    game.addEnemy('wolf', -6, -100, 0);
    game.addEnemy('spider', 6, -108, 0);
    game.addSpiderWeb(2, -112, 0);
    game.addEnemy('gargoyle_minion', 0, -124, 0);
    game.addObstacle('boulder', 0, -134, 0);

    game.addBerryBush(-8, -5, 'green', 0);
    game.addBerryBush(8, -32, 'red', 0);
    game.addBerryBush(-8, -66, 'green', 0);
    game.addBerryBush(8, -124, 'red', 0);
    game.addBerryBush(-12, -166, 'green', 3.0);
    game.addBerryBush(12, -166, 'red', 3.0);

    game.addGoldBerry('l5_g1', 9.5, -10, 1.1);
    game.addGoldBerry('l5_g3', 12.0, -198, 4.1);

    game.addBoss(def.bossType, def.bossName, 0, -180, 3.0);
    game.spawnDragonEgg(def.eggPropKey, 0xb76eff, 0, -200, 3.0);
  } else {
    // ========================================================================
    // LEVEL 6: ROYAL CASTLE & DEEP UNDER-CAVERN (True 3-Floor Dungeon Raid!)
    // ========================================================================
    // Floor 1: Castle Courtyard (y = 2.5) -> Descending Grand Stairs -> Obsidian Vault (y = 0.0)
    game.addCastleStructure(0, 2.5, 18, 1.25);
    game.addGroundSegment(0, 2, 26, 20, def.biome, 2.5);
    game.addSteepSlope(0, -12, 14, 8, 2.5, 0.0);
    game.addGroundSegment(0, -36, 26, 40, def.biome, 0.0);
    game.addObstacle('obsidian_gate', 0, -28, 0.0);

    // Floor 2: Subterranean River (Vanessa Ice Bridge at y=0.0) -> Frozen Crypt -> Ramp
    game.addChasmZone(0, -62, 30, 12, 'water');
    game.addGroundSegment(0, -96, 26, 56, def.biome, 0.0);
    game.addObstacle('ice_barrier', 0, -88, 0.0);
    game.addSteepSlope(0, -130, 14, 12, 0.0, -2.5);

    // Floor 3: Deep Under-Cavern Boss Lair (y = -2.5)
    game.addGroundSegment(0, -172, 36, 72, def.biome, -2.5);

    // Combined-Power Dungeon Guards
    game.addEnemy('golem_minion', -6, -20, 0.0);
    game.addEnemy('gargoyle_minion', 6, -22, 0.0);
    game.addEnemy('golem_minion', 0, -44, 0.0);

    game.addEnemy('gargoyle_minion', -6, -78, 0.0);
    game.addEnemy('wolf', 6, -80, 0.0);
    game.addEnemy('golem_minion', -6, -104, 0.0);
    game.addEnemy('gargoyle_minion', 6, -106, 0.0);
    game.addSpiderWeb(0, -112, 0.0);
    game.addEnemy('spider', 6, -114, 0.0);

    game.addBerryBush(-8, -2, 'green', 2.5);
    game.addBerryBush(8, -44, 'red', 0.0);
    game.addBerryBush(-9, -76, 'green', 0.0);
    game.addBerryBush(9, -114, 'red', 0.0);
    game.addBerryBush(-14, -154, 'red', -2.5);
    game.addBerryBush(14, -154, 'green', -2.5);

    game.addGoldBerry('l6_g1', -10.5, -42, 1.1);
    game.addGoldBerry('l6_g2', 10.5, -106, 1.1);
    game.addGoldBerry('l6_g3', 0, -198, -1.4);

    game.addBoss(def.bossType, def.bossName, 0, -172, -2.5);
  }
}
