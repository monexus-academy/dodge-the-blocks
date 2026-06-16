// ============================================================
// LEVEL MANAGER - Construye y gestiona niveles
// ============================================================
class LevelManager {
    constructor(scene) {
        this.scene = scene;
    }

    buildLevel(levelIndex) {
        const scene = this.scene;
        const levelData = LEVELS[levelIndex];
        if (!levelData) return null;

        // Limpiar nivel anterior
        this.cleanupLevel();

        // Fondo
        this.createBackground(scene, levelData);

        // Suelo
        this.createGround(scene);

        // Plataformas
        this.createPlatforms(scene, levelData.platforms);

        // Monedas
        this.createCoins(scene, levelData.coins);

        // Enemigos
        this.createEnemies(scene, levelData.enemies);

        // Boss
        this.createBoss(scene, levelData);

        // Límites del mundo
        scene.physics.world.setBounds(0, 0, CONFIG.LEVEL_WIDTH, CONFIG.HEIGHT + 200);

        // Decoraciones
        this.createDecorations(scene, levelIndex);

        return levelData;
    }

    createBackground(scene, levelData) {
        // Cielo
        scene.cameras.main.setBackgroundColor(levelData.bgSky);

        // Capas parallax
        const bgGraphics = scene.add.graphics();
        bgGraphics.setDepth(-10);

        // Montañas lejanas (scroll lento)
        const mountainGrp = scene.add.group();
        for (let i = 0; i < 4; i++) {
            const m = scene.add.image(i * 1300, 400, 'bg_mountains');
            m.setOrigin(0, 0);
            m.setAlpha(0.3);
            m.setDepth(-8);
            m.setTint(levelData.bgMountain);
            m.scrollFactorX = 0.3;
            mountainGrp.add(m);
        }

        // Nubes procedurales
        for (let i = 0; i < 8; i++) {
            const cloud = scene.add.graphics();
            cloud.setDepth(-5);
            const cloudY = 50 + Math.random() * 200;
            const cloudX = Math.random() * CONFIG.LEVEL_WIDTH;
            const cloudSize = 30 + Math.random() * 50;
            cloud.fillStyle(COLORS.BG_CLOUD, 0.3);
            cloud.fillCircle(cloudX, cloudY, cloudSize);
            cloud.fillCircle(cloudX + cloudSize * 0.6, cloudY - 5, cloudSize * 0.7);
            cloud.fillCircle(cloudX + cloudSize * 1.2, cloudY, cloudSize * 0.5);
            cloud.scrollFactorX = 0.5 + Math.random() * 0.2;
        }
    }

    createGround(scene) {
        // Suelo principal de TODO el nivel
        scene.groundGroup = scene.physics.add.staticGroup();

        // Crear tiles de suelo a lo largo del nivel
        const tilesNeeded = Math.ceil(CONFIG.LEVEL_WIDTH / 32) + 2;
        for (let i = 0; i < tilesNeeded; i++) {
            const tile = scene.groundGroup.create(i * 32, CONFIG.HEIGHT - 32, 'ground');
            tile.setOrigin(0, 0);
            tile.refreshBody();
        }

        // Segmento extra del suelo entre -32 y 0 para transición
        const extraTile = scene.groundGroup.create(-32, CONFIG.HEIGHT - 32, 'ground');
        extraTile.setOrigin(0, 0);
        extraTile.refreshBody();

        scene.groundLevel = CONFIG.HEIGHT - 32;
    }

    createPlatforms(scene, platforms) {
        scene.platformGroup = scene.physics.add.staticGroup();

        platforms.forEach(p => {
            for (let i = 0; i < p.w; i++) {
                const tile = scene.platformGroup.create(
                    p.x + i * 32,
                    p.y,
                    'platform'
                );
                tile.setOrigin(0, 0);
                tile.refreshBody();
            }
        });
    }

    createCoins(scene, coins) {
        scene.coinGroup = scene.physics.add.group({
            allowGravity: false,
            immovable: true,
        });

        coins.forEach(c => {
            const coin = scene.coinGroup.create(c.x, c.y, 'coin');
            coin.setScale(1.2);
            coin.body.setAllowGravity(false);

            // Animación de flotación
            scene.tweens.add({
                targets: coin,
                y: coin.y - 3,
                duration: 600 + Math.random() * 400,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut',
            });
        });
    }

    createEnemies(scene, enemies) {
        scene.enemies = scene.physics.add.group();

        enemies.forEach(e => {
            const enemy = new Enemy(scene, e.x, e.y, e.type);
            scene.enemies.add(enemy.sprite);
        });
    }

    createBoss(scene, levelData) {
        if (!levelData.boss) return;
        const bossConfig = levelData.boss;
        scene.boss = new Boss(scene, bossConfig.x, bossConfig.y, bossConfig);
    }

    createDecorations(scene, levelIndex) {
        // Rocas decorativas
        for (let i = 0; i < 15; i++) {
            const rock = scene.add.graphics();
            rock.setDepth(2);
            const rx = Math.random() * CONFIG.LEVEL_WIDTH;
            const ry = CONFIG.HEIGHT - 36 - Math.random() * 10;
            const rsize = 4 + Math.random() * 8;
            rock.fillStyle(0x555555, 0.5);
            rock.fillCircle(rx, ry, rsize);
            rock.fillStyle(0x666666, 0.3);
            rock.fillCircle(rx - 1, ry - 1, rsize * 0.6);
        }

        // Arbustos
        for (let i = 0; i < 12; i++) {
            const bush = scene.add.graphics();
            bush.setDepth(2);
            const bx = Math.random() * CONFIG.LEVEL_WIDTH;
            const by = CONFIG.HEIGHT - 34;
            bush.fillStyle(0x2a5a2a, 0.6);
            bush.fillCircle(bx, by, 8 + Math.random() * 6);
            bush.fillCircle(bx + 6, by - 3, 6 + Math.random() * 4);
            bush.fillStyle(0x3a7a3a, 0.4);
            bush.fillCircle(bx + 3, by - 1, 5 + Math.random() * 3);
        }

        // Velas/fuegos en nivel 2
        if (levelIndex === 1) {
            for (let i = 0; i < 10; i++) {
                const fire = scene.add.graphics();
                fire.setDepth(3);
                const fx = Math.random() * CONFIG.LEVEL_WIDTH;
                const fy = CONFIG.HEIGHT - 32;
                fire.fillStyle(0xff4400, 0.5);
                fire.fillCircle(fx, fy - 5, 4);
                fire.fillStyle(0xffaa00, 0.3);
                fire.fillCircle(fx, fy - 5, 3);
                scene.tweens.add({
                    targets: fire,
                    alpha: { from: 0.3, to: 0.7 },
                    duration: 300 + Math.random() * 400,
                    yoyo: true,
                    repeat: -1,
                });
            }
        }

        // Efecto de neblina en nivel 3
        if (levelIndex === 2) {
            for (let i = 0; i < 15; i++) {
                const mist = scene.add.graphics();
                mist.setDepth(1);
                const mx = Math.random() * CONFIG.LEVEL_WIDTH;
                const my = Math.random() * CONFIG.HEIGHT;
                mist.fillStyle(0x442266, 0.08);
                mist.fillCircle(mx, my, 40 + Math.random() * 60);
                scene.tweens.add({
                    targets: mist,
                    alpha: { from: 0.05, to: 0.15 },
                    x: mist.x + (Math.random() - 0.5) * 20,
                    duration: 2000 + Math.random() * 3000,
                    yoyo: true,
                    repeat: -1,
                });
            }
        }
    }

    cleanupLevel() {
        const scene = this.scene;
        // Limpiar grupos
        if (scene.groundGroup) scene.groundGroup.clear(true, true);
        if (scene.platformGroup) scene.platformGroup.clear(true, true);
        if (scene.coinGroup) scene.coinGroup.clear(true, true);
        if (scene.enemies) {
            scene.enemies.getChildren().forEach(e => {
                if (e.enemyData) e.enemyData.destroy();
                else e.destroy();
            });
            scene.enemies.clear(true, true);
        }
        if (scene.boss) {
            scene.boss.destroy();
            scene.boss = null;
        }
        if (scene.bossPortal) {
            scene.bossPortal.destroy();
            scene.bossPortal = null;
        }

        // Limpiar todos los game objects con depth < 0 (fondos)
        scene.children.each(child => {
            if (child.depth < 0 || child.depth === 1 || child.depth === 2 || child.depth === 3) {
                if (child.type !== 'Text' && child.type !== 'Graphics') return;
                child.destroy();
            }
        });
    }
}
