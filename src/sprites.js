// ============================================================
// GENERACIÓN PROCEDURAL DE SPRITES (no necesitamos assets externos)
// ============================================================
function generateSprites(scene) {
    generatePlayerSprites(scene);
    generateGoblinSprites(scene);
    generateDemonSprites(scene);
    generateKnightSprites(scene);
    generateBossSprites(scene);
    generateEnvironmentSprites(scene);
    generateEffectSprites(scene);
}

// --- PLAYER ---
function generatePlayerSprites(scene) {
    // Idle (2 frames)
    for (let f = 0; f < 2; f++) {
        const g = scene.make.graphics({ add: false });
        // Body
        g.fillStyle(COLORS.PLAYER);
        g.fillRect(4, 8, 24, 28);
        // Head
        g.fillStyle(0xffeecc);
        g.fillRect(8, 0, 16, 14);
        // Eyes
        g.fillStyle(0x000000);
        g.fillRect(12, 4, 4, 4);
        g.fillRect(18, 4, 4, 4);
        // Hair
        g.fillStyle(0x664422);
        g.fillRect(8, -2, 16, 6);
        // Legs
        g.fillStyle(COLORS.PLAYER_DARK);
        g.fillRect(8, 24+f, 6, 8);
        g.fillRect(18, 24+f, 6, 8);
        // Boots
        g.fillStyle(0x553322);
        g.fillRect(7, 30+f, 8, 4);
        g.fillRect(17, 30+f, 8, 4);
        // Sword
        g.fillStyle(0xaaaaaa);
        g.fillRect(28, 6+f*2, 12, 3);
        g.fillStyle(COLORS.SWORD);
        g.fillRect(28, 6+f*2, 4, 3);
        g.generateTexture('player_idle_' + f, 42, 36);
        g.destroy();
    }
    // Run (4 frames)
    for (let f = 0; f < 4; f++) {
        const g = scene.make.graphics({ add: false });
        const legOff = Math.sin(f * Math.PI / 2) * 4;
        const legPhase = f % 2;
        // Body
        g.fillStyle(COLORS.PLAYER);
        g.fillRect(4, 8, 24, 28);
        // Head
        g.fillStyle(0xffeecc);
        g.fillRect(8, 0, 16, 14);
        g.fillStyle(0x000000);
        g.fillRect(12, 4, 4, 4);
        g.fillRect(18, 4, 4, 4);
        g.fillStyle(0x664422);
        g.fillRect(8, -2, 16, 6);
        // Legs - animated
        g.fillStyle(COLORS.PLAYER_DARK);
        if (legPhase === 0) {
            g.fillRect(8 + legOff, 24, 6, 8);
            g.fillRect(18 - legOff, 24, 6, 8);
        } else {
            g.fillRect(8 - legOff, 24, 6, 8);
            g.fillRect(18 + legOff, 24, 6, 8);
        }
        g.fillStyle(0x553322);
        g.fillRect(7, 30, 8, 4);
        g.fillRect(17, 30, 8, 4);
        // Sword
        g.fillStyle(0xaaaaaa);
        g.fillRect(28, 6, 14, 3);
        g.fillStyle(COLORS.SWORD);
        g.fillRect(28, 6, 4, 3);
        g.generateTexture('player_run_' + f, 44, 36);
        g.destroy();
    }
    // Jump (1 frame)
    {
        const g = scene.make.graphics({ add: false });
        g.fillStyle(COLORS.PLAYER);
        g.fillRect(4, 4, 24, 28);
        g.fillStyle(0xffeecc);
        g.fillRect(8, -2, 16, 14);
        g.fillStyle(0x000000);
        g.fillRect(12, 2, 4, 4);
        g.fillRect(18, 2, 4, 4);
        g.fillStyle(0x664422);
        g.fillRect(8, -4, 16, 6);
        // Legs spread
        g.fillStyle(COLORS.PLAYER_DARK);
        g.fillRect(4, 28, 6, 8);
        g.fillRect(24, 28, 6, 8);
        g.fillStyle(0x553322);
        g.fillRect(3, 34, 8, 4);
        g.fillRect(23, 34, 8, 4);
        // Sword up
        g.fillStyle(0xaaaaaa);
        g.fillRect(28, 0, 3, 14);
        g.fillStyle(COLORS.SWORD);
        g.fillRect(28, 0, 3, 4);
        g.generateTexture('player_jump', 34, 40);
        g.destroy();
    }
    // Attack (2 frames)
    for (let f = 0; f < 2; f++) {
        const g = scene.make.graphics({ add: false });
        g.fillStyle(COLORS.PLAYER);
        g.fillRect(4, 8, 24, 28);
        g.fillStyle(0xffeecc);
        g.fillRect(8, 0, 16, 14);
        g.fillStyle(0x000000);
        g.fillRect(12, 4, 4, 4);
        g.fillRect(18, 4, 4, 4);
        g.fillStyle(0x664422);
        g.fillRect(8, -2, 16, 6);
        g.fillStyle(COLORS.PLAYER_DARK);
        g.fillRect(8, 24, 6, 8);
        g.fillRect(18, 24, 6, 8);
        g.fillStyle(0x553322);
        g.fillRect(7, 30, 8, 4);
        g.fillRect(17, 30, 8, 4);
        // Sword swing
        const swing = f * 60;
        g.fillStyle(COLORS.SWORD);
        g.fillRect(28 + swing, 6 - swing * 0.5, 20, 4);
        g.fillStyle(COLORS.SWORD_HIT);
        g.fillRect(46 + swing, 6 - swing * 0.5, 6, 6);
        g.generateTexture('player_attack_' + f, 56, 36);
        g.destroy();
    }
}

// --- ENEMIES ---
function generateGoblinSprites(scene) {
    // Idle (2 frames)
    for (let f = 0; f < 2; f++) {
        const g = scene.make.graphics({ add: false });
        g.fillStyle(COLORS.ENEMY_1);
        g.fillRect(4, 4, 20, 24);
        g.fillStyle(0x88cc44);
        g.fillRect(6, 0, 16, 10);
        g.fillStyle(0xff0000);
        g.fillRect(10, 3, 4, 3);
        g.fillRect(16, 3, 4, 3);
        g.fillStyle(0x664422);
        g.fillRect(4, 26, 6, 8);
        g.fillRect(18, 26, 6, 8);
        g.fillStyle(0x884422);
        g.fillRect(3, 32, 8, 4);
        g.fillRect(17, 32, 8, 4);
        // Club
        g.fillStyle(0x886644);
        g.fillRect(24, 6, 10, 4);
        g.fillStyle(0x664422);
        g.fillRect(26, 2, 6, 8);
        g.generateTexture('goblin_idle_' + f, 36, 36);
        g.destroy();
    }
    // Walk (2 frames)
    for (let f = 0; f < 2; f++) {
        const g = scene.make.graphics({ add: false });
        const legOff = f === 0 ? 3 : -3;
        g.fillStyle(COLORS.ENEMY_1);
        g.fillRect(4, 4, 20, 24);
        g.fillStyle(0x88cc44);
        g.fillRect(6, 0, 16, 10);
        g.fillStyle(0xff0000);
        g.fillRect(10, 3, 4, 3);
        g.fillRect(16, 3, 4, 3);
        g.fillStyle(0x664422);
        g.fillRect(4 + legOff, 26, 6, 8);
        g.fillRect(18 - legOff, 26, 6, 8);
        g.fillStyle(0x884422);
        g.fillRect(3, 32, 8, 4);
        g.fillRect(17, 32, 8, 4);
        g.fillStyle(0x886644);
        g.fillRect(24, 6, 10, 4);
        g.generateTexture('goblin_walk_' + f, 36, 36);
        g.destroy();
    }
}

function generateDemonSprites(scene) {
    for (let f = 0; f < 2; f++) {
        const g = scene.make.graphics({ add: false });
        g.fillStyle(COLORS.ENEMY_2);
        g.fillRect(2, 2, 24, 28);
        // Horns
        g.fillStyle(0x222222);
        g.fillRect(6, -4, 4, 8);
        g.fillRect(18, -4, 4, 8);
        // Eyes
        g.fillStyle(0xff6600);
        g.fillRect(8, 4, 6, 4);
        g.fillRect(16, 4, 6, 4);
        // Mouth
        g.fillStyle(0x330000);
        g.fillRect(10, 10, 10, 4);
        // Wings
        g.fillStyle(0x331111);
        g.fillRect(-2, 8, 6, 14);
        g.fillRect(26, 8, 6, 14);
        // Legs
        g.fillStyle(0x442222);
        g.fillRect(6, 28, 6, 8);
        g.fillRect(18, 28, 6, 8);
        // Tail
        g.fillStyle(0x442222);
        g.fillRect(12, 30 + f*2, 6, 4);
        // Fire aura
        g.fillStyle(0xff4400);
        g.fillRect(0, 30, 4, 4);
        g.fillRect(26, 30, 4, 4);
        g.generateTexture('demon_idle_' + f, 34, 38);
        g.destroy();
    }
}

function generateKnightSprites(scene) {
    for (let f = 0; f < 2; f++) {
        const g = scene.make.graphics({ add: false });
        // Armor
        g.fillStyle(0x888899);
        g.fillRect(4, 4, 22, 26);
        // Helmet
        g.fillStyle(0xaaaabb);
        g.fillRect(4, -2, 22, 14);
        g.fillStyle(0x222222);
        g.fillRect(6, 2, 6, 4);
        g.fillRect(18, 2, 6, 4);
        // Visor slit
        g.fillStyle(0xff4400);
        g.fillRect(12, 4, 6, 2);
        // Shield
        g.fillStyle(0x445566);
        g.fillRect(-2, 8, 8, 16);
        g.fillStyle(0x556677);
        g.fillRect(0, 10, 4, 12);
        // Sword
        g.fillStyle(0xcccccc);
        g.fillRect(26, 4, 12, 3);
        // Legs
        g.fillStyle(0x666677);
        g.fillRect(8, 28, 6, 8);
        g.fillRect(18, 28, 6, 8);
        g.fillStyle(0x555566);
        g.fillRect(7, 34, 8, 4);
        g.fillRect(17, 34, 8, 4);
        g.generateTexture('knight_idle_' + f, 40, 38);
        g.destroy();
    }
}

// --- BOSSES ---
function generateBossSprites(scene) {
    // OGRO (boss nivel 1)
    for (let f = 0; f < 2; f++) {
        const g = scene.make.graphics({ add: false });
        // Massive body
        g.fillStyle(COLORS.BOSS_1);
        g.fillRect(0, 8, 48, 48);
        // Head
        g.fillStyle(0x88aa44);
        g.fillRect(6, -4, 36, 22);
        // Eyes
        g.fillStyle(0xffff00);
        g.fillRect(12, 2, 8, 8);
        g.fillRect(28, 2, 8, 8);
        g.fillStyle(0x000000);
        g.fillRect(14, 4, 5, 5);
        g.fillRect(30, 4, 5, 5);
        // Mouth
        g.fillStyle(0x440000);
        g.fillRect(14, 12, 20, 6);
        g.fillStyle(0xffffff);
        g.fillRect(14, 12, 4, 4);
        g.fillRect(26, 12, 4, 4);
        // Arms
        g.fillStyle(COLORS.BOSS_1);
        g.fillRect(-8, 16, 10, 20);
        g.fillRect(46, 16, 10, 20);
        // Club
        g.fillStyle(0x886644);
        g.fillRect(48, 8, 16, 10);
        g.fillStyle(0x664422);
        g.fillRect(50, 4, 12, 16);
        // Legs
        g.fillStyle(0x553322);
        g.fillRect(6, 52, 12, 12);
        g.fillRect(30, 52, 12, 12);
        // Feet
        g.fillStyle(0x442211);
        g.fillRect(4, 60, 16, 6);
        g.fillRect(28, 60, 16, 6);
        g.generateTexture('boss_ogro_' + f, 66, 66);
        g.destroy();
    }
    // FIRE DEMON (boss nivel 2)
    for (let f = 0; f < 2; f++) {
        const g = scene.make.graphics({ add: false });
        // Body
        g.fillStyle(COLORS.BOSS_2);
        g.fillRect(2, 8, 44, 44);
        // Head
        g.fillStyle(0xcc4400);
        g.fillRect(8, -2, 32, 20);
        // Horns
        g.fillStyle(0x222222);
        g.fillRect(10, -10, 6, 14);
        g.fillRect(30, -10, 6, 14);
        // Eyes
        g.fillStyle(0xff0000);
        g.fillRect(14, 2, 8, 6);
        g.fillRect(26, 2, 8, 6);
        // Mouth - fire
        g.fillStyle(0xff6600);
        g.fillRect(16, 10, 16, 8);
        // Wings
        g.fillStyle(0x551111);
        g.fillRect(-6, 12, 10, 24);
        g.fillRect(44, 12, 10, 24);
        // Fire aura
        for (let i = 0; i < 5; i++) {
            const fx = Math.random() * 4;
            const fy = Math.random() * 4;
            g.fillStyle(0xff4400);
            g.fillRect(-4 - fx, 48 + fy, 6, 6);
            g.fillRect(46 + fx, 48 + fy, 6, 6);
        }
        // Legs
        g.fillStyle(0x662222);
        g.fillRect(8, 48, 10, 12);
        g.fillRect(30, 48, 10, 12);
        g.generateTexture('boss_fire_' + f, 58, 62);
        g.destroy();
    }
    // DARK LORD (boss nivel 3)
    for (let f = 0; f < 2; f++) {
        const g = scene.make.graphics({ add: false });
        // Body - tall
        g.fillStyle(COLORS.BOSS_3);
        g.fillRect(2, 4, 44, 52);
        // Cape
        g.fillStyle(0x220033);
        g.fillRect(-4, 8, 56, 40);
        // Head
        g.fillStyle(0x442266);
        g.fillRect(8, -4, 32, 18);
        // Crown
        g.fillStyle(0xffcc00);
        g.fillRect(10, -8, 28, 6);
        g.fillStyle(0xffaa00);
        g.fillRect(14, -12, 6, 6);
        g.fillRect(28, -12, 6, 6);
        // Eyes - glowing
        g.fillStyle(0xff00ff);
        g.fillRect(14, 2, 8, 6);
        g.fillRect(26, 2, 8, 6);
        // Staff
        g.fillStyle(0x886644);
        g.fillRect(46, 4, 4, 36);
        g.fillStyle(0xff00ff);
        g.fillRect(44, 0, 8, 8);
        // Aura glow
        g.fillStyle(0x660066);
        g.fillRect(-2, 40 + f*2, 4, 8);
        g.fillRect(46, 40 + f*2, 4, 8);
        // Legs
        g.fillStyle(0x221133);
        g.fillRect(8, 52, 12, 12);
        g.fillRect(28, 52, 12, 12);
        g.generateTexture('boss_darklord_' + f, 56, 64);
        g.destroy();
    }
}

// --- ENVIRONMENT ---
function generateEnvironmentSprites(scene) {
    // Ground tile
    {
        const g = scene.make.graphics({ add: false });
        g.fillStyle(COLORS.GROUND);
        g.fillRect(0, 0, 32, 32);
        g.fillStyle(COLORS.GROUND_TOP);
        g.fillRect(0, 0, 32, 4);
        // Texture
        g.fillStyle(0x3a2718);
        g.fillRect(4, 8, 6, 6);
        g.fillRect(18, 14, 8, 4);
        g.fillRect(10, 22, 4, 6);
        g.generateTexture('ground', 32, 32);
        g.destroy();
    }
    // Platform tile
    {
        const g = scene.make.graphics({ add: false });
        g.fillStyle(COLORS.PLATFORM);
        g.fillRect(0, 0, 32, 32);
        g.fillStyle(COLORS.PLATFORM_TOP);
        g.fillRect(0, 0, 32, 4);
        g.fillStyle(0x4a3a2a);
        g.fillRect(6, 10, 8, 4);
        g.fillRect(20, 18, 6, 8);
        g.generateTexture('platform', 32, 32);
        g.destroy();
    }
    // Coin
    {
        const g = scene.make.graphics({ add: false });
        g.fillStyle(COLORS.COIN);
        g.fillCircle(8, 8, 7);
        g.fillStyle(0xffed44);
        g.fillCircle(8, 8, 4);
        g.fillStyle(0x886600);
        g.fillRect(5, 7, 6, 2);
        g.generateTexture('coin', 16, 16);
        g.destroy();
    }
    // Gem (recompensa del boss)
    {
        const g = scene.make.graphics({ add: false });
        // Diamond shape
        g.fillStyle(COLORS.GEM);
        g.fillTriangle(12, 0, 0, 12, 24, 12);
        g.fillStyle(0x44ffaa);
        g.fillTriangle(12, 24, 0, 12, 24, 12);
        g.fillStyle(0xffffff);
        g.fillTriangle(12, 2, 4, 12, 12, 10);
        g.generateTexture('gem', 24, 24);
        g.destroy();
    }
    // Portal (entrada al siguiente nivel)
    {
        const g = scene.make.graphics({ add: false });
        // Portal glow
        g.fillStyle(COLORS.PORTAL);
        g.fillRect(4, 0, 24, 48);
        g.fillStyle(0x66ffcc);
        g.fillRect(8, 4, 16, 40);
        // Inner swirl
        g.fillStyle(0xffffff);
        g.fillRect(12, 8, 8, 32);
        // Particles
        g.fillStyle(0x88ffdd);
        g.fillRect(0, 6, 6, 4);
        g.fillRect(28, 14, 6, 4);
        g.fillRect(2, 28, 4, 4);
        g.fillRect(26, 38, 6, 4);
        g.generateTexture('portal', 32, 48);
        g.destroy();
    }
    // Bullet
    {
        const g = scene.make.graphics({ add: false });
        g.fillStyle(0xff4444);
        g.fillCircle(5, 5, 5);
        g.fillStyle(0xff8888);
        g.fillCircle(3, 3, 2);
        g.generateTexture('bullet', 10, 10);
        g.destroy();
    }
    // Background mountains
    {
        const g = scene.make.graphics({ add: false });
        g.fillStyle(COLORS.BG_MOUNTAIN);
        g.fillTriangle(0, 540, 200, 200, 400, 540);
        g.fillTriangle(300, 540, 500, 180, 700, 540);
        g.fillTriangle(600, 540, 800, 220, 1000, 540);
        g.fillTriangle(900, 540, 1100, 160, 1300, 540);
        g.generateTexture('bg_mountains', 1300, 540);
        g.destroy();
    }
    // Heart (health)
    {
        const g = scene.make.graphics({ add: false });
        g.fillStyle(COLORS.HEALTH);
        g.fillCircle(8, 6, 6);
        g.fillCircle(16, 6, 6);
        g.fillTriangle(2, 8, 22, 8, 12, 20);
        g.generateTexture('heart', 24, 22);
        g.destroy();
    }
}

// --- EFFECTS ---
function generateEffectSprites(scene) {
    // Explosion
    for (let f = 0; f < 4; f++) {
        const g = scene.make.graphics({ add: false });
        const size = 6 + f * 6;
        g.fillStyle(0xff6600);
        g.fillCircle(16, 16, size);
        g.fillStyle(0xffff00);
        g.fillCircle(16, 16, Math.max(1, size - 4));
        g.fillStyle(0xff4400);
        for (let i = 0; i < 4; i++) {
            const angle = (i / 4) * Math.PI * 2 + f * 0.5;
            const dx = Math.cos(angle) * (size + 4);
            const dy = Math.sin(angle) * (size + 4);
            g.fillCircle(16 + dx, 16 + dy, 3);
        }
        g.generateTexture('explosion_' + f, 32, 32);
        g.destroy();
    }
    // Boss explosion
    for (let f = 0; f < 6; f++) {
        const g = scene.make.graphics({ add: false });
        const size = Math.max(3, 8 + f * 8);
        g.fillStyle(0xff0000);
        g.fillCircle(32, 32, size);
        g.fillStyle(0xffaa00);
        g.fillCircle(32, 32, Math.max(1, size - 6));
        g.fillStyle(0xffff00);
        g.fillCircle(32, 32, Math.max(1, size - 10));
        g.fillStyle(0xff4400);
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2 + f * 0.3;
            const dx = Math.cos(angle) * (size + 4);
            const dy = Math.sin(angle) * (size + 4);
            g.fillCircle(32 + dx, 32 + dy, 4);
        }
        g.generateTexture('boss_explosion_' + f, 64, 64);
        g.destroy();
    }
    // Boss shield
    {
        const g = scene.make.graphics({ add: false });
        g.lineStyle(3, COLORS.BOSS_SHIELD, 0.7);
        g.strokeCircle(32, 32, 28);
        g.lineStyle(1, 0x88ccff, 0.4);
        g.strokeCircle(32, 32, 24);
        g.generateTexture('shield', 64, 64);
        g.destroy();
    }
    // Slash effect
    for (let f = 0; f < 3; f++) {
        const g = scene.make.graphics({ add: false });
        const spread = f * 8;
        const radius = Math.max(3, 15 + spread);
        g.lineStyle(3, COLORS.SWORD_HIT, 1 - f * 0.3);
        g.beginPath();
        g.arc(radius + 5, radius + 5, radius, -0.5, 1.2);
        g.strokePath();
        g.generateTexture('slash_' + f, (radius + 10) * 2, (radius + 10) * 2);
        g.destroy();
    }
}
