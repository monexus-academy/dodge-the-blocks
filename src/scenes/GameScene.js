// ============================================================
// GAME SCENE - Escena principal del juego
// ============================================================
class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    init(data) {
        this.currentLevel = data.level || 0;
        this.playerCoins = data.coins || 0;
        this.levelStarted = false;
        this.levelTransitioning = false;
        this.gamePaused = false;
        this.collidersSetup = false;
    }

    create() {
        // Generar sprites (solo una vez)
        if (!this.game.spritesGenerated) {
            generateSprites(this);
            this.game.spritesGenerated = true;
        }

        // Física
        this.physics.world.gravity.y = CONFIG.GRAVITY;

        // Level Manager
        this.levelManager = new LevelManager(this);

        // Construir nivel
        this.levelManager.buildLevel(this.currentLevel);

        // Player
        const playerStartX = 60;
        const playerStartY = CONFIG.HEIGHT - 80;
        this.player = new Player(this, playerStartX, playerStartY);
        this.player.coins = this.playerCoins;

        // Cámara sigue al jugador
        this.cameras.main.startFollow(this.player.sprite, true, 0.1, 0.1);
        this.cameras.main.setBounds(0, 0, CONFIG.LEVEL_WIDTH, CONFIG.HEIGHT);
        this.cameras.main.fadeIn(300);

        // HUD
        this.hud = new HUD(this);

        // Mostrar intro del nivel
        this.hud.showLevelIntro(this.currentLevel);

        // Input para pausa
        this.input.keyboard.on('keydown-P', () => this.togglePause());
        this.input.keyboard.on('keydown-ESC', () => this.togglePause());

        // Zona de muerte por caída
        this.physics.world.setBounds(0, -200, CONFIG.LEVEL_WIDTH, CONFIG.HEIGHT + 400);

        // Configurar colisiones (una sola vez)
        this.time.delayedCall(100, () => this.setupCollisions());
    }

    setupCollisions() {
        if (this.collidersSetup) return;
        this.collidersSetup = true;

        if (!this.player || !this.groundGroup) return;

        const playerSprite = this.player.sprite;

        // Player colisiona con suelo y plataformas
        this.physics.add.collider(playerSprite, this.groundGroup);
        if (this.platformGroup) {
            this.physics.add.collider(playerSprite, this.platformGroup);
        }

        // Enemigos colisionan con suelo y plataformas
        if (this.enemies) {
            this.enemies.getChildren().forEach(e => {
                if (e.active && e.body) {
                    if (this.groundGroup) this.physics.add.collider(e, this.groundGroup);
                    if (this.platformGroup) this.physics.add.collider(e, this.platformGroup);
                }
            });
        }

        // Boss colisiona con suelo y plataformas
        if (this.boss && this.boss.sprite) {
            if (this.groundGroup) this.physics.add.collider(this.boss.sprite, this.groundGroup);
            if (this.platformGroup) this.physics.add.collider(this.boss.sprite, this.platformGroup);
        }

        // Overlap monedas - jugador
        if (this.coinGroup) {
            this.physics.add.overlap(playerSprite, this.coinGroup, (_, coin) => {
                if (!coin.active) return;
                this.collectCoin(coin);
            });
        }

        // Overlap portal - jugador (se configura cuando aparece)
    }

    update(time, delta) {
        if (this.gamePaused || !this.levelStarted) return;
        if (!this.player || !this.player.sprite.active) return;

        // Actualizar jugador
        this.player.update(delta);

        // Actualizar enemigos
        if (this.enemies) {
            this.enemies.getChildren().forEach(enemy => {
                if (enemy.active && enemy.enemyData) {
                    enemy.enemyData.update(delta, this.player);
                }
            });
        }

        // Actualizar boss
        if (this.boss && this.boss.sprite && this.boss.sprite.active) {
            this.boss.update(delta, this.player);
        }

        // Colisiones enemigos con jugador (daño por contacto)
        if (!this.player.invulnerable && this.enemies) {
            this.enemies.getChildren().forEach(enemy => {
                if (!enemy.active) return;
                const dist = Phaser.Math.Distance.Between(
                    this.player.sprite.x, this.player.sprite.y,
                    enemy.x, enemy.y
                );
                if (dist < 30) {
                    const damage = enemy.enemyData ? enemy.enemyData.attackPower : 5;
                    this.player.takeDamage(damage);
                }
            });
        }

        // Colisiones boss con jugador
        if (this.boss && this.boss.sprite && this.boss.sprite.active && !this.player.invulnerable) {
            const dist = Phaser.Math.Distance.Between(
                this.player.sprite.x, this.player.sprite.y,
                this.boss.sprite.x, this.boss.sprite.y
            );
            if (dist < 40 && this.boss.stunDuration <= 0) {
                this.player.takeDamage(Math.floor(this.boss.attackPower * 0.5));
            }
        }

        // Límite de caída
        if (this.player.sprite.y > CONFIG.HEIGHT + 50) {
            this.player.takeDamage(50);
            this.player.sprite.setPosition(60, CONFIG.HEIGHT - 80);
            this.player.sprite.body.setVelocity(0, 0);
        }

        // Actualizar HUD
        if (this.hud) {
            this.hud.update(this.player, this.currentLevel);
        }

        // Configurar colisions con portal si existe
        if (this.bossPortal && this.bossPortal.active && !this.bossPortal._overlapSetup) {
            this.bossPortal._overlapSetup = true;
            this.physics.add.overlap(this.player.sprite, this.bossPortal, () => {
                if (this.levelTransitioning) return;
                this.levelTransitioning = true;
                this.nextLevel();
            });
        }
    }

    collectCoin(coin) {
        if (window.SoundManager) window.SoundManager.play('sfx_coin', { volume: 0.3 });
        this.player.addCoin(1);
        this.player.addExp(2);

        // Efecto visual
        const text = this.add.text(coin.x, coin.y - 20, '+1', {
            fontSize: '12px',
            color: '#ffd700',
            fontFamily: 'monospace',
            stroke: '#000000',
            strokeThickness: 2,
        }).setDepth(20);

        this.tweens.add({
            targets: text,
            y: text.y - 20,
            alpha: 0,
            duration: 500,
            onComplete: () => text.destroy(),
        });

        coin.destroy();
    }

    showFloatingText(x, y, text, color = '#ffffff') {
        const floatText = this.add.text(x, y, text, {
            fontSize: '16px',
            fontFamily: 'monospace',
            color: color,
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5).setDepth(50);

        this.tweens.add({
            targets: floatText,
            y: y - 30,
            alpha: 0,
            duration: 800,
            ease: 'Quad.easeOut',
            onComplete: () => floatText.destroy(),
        });
    }

    nextLevel() {
        if (this.currentLevel >= LEVELS.length - 1) {
            // ¡Juego completado!
            this.cameras.main.fadeOut(500, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start('LevelCompleteScene', {
                    coins: this.player.coins,
                    level: this.player.level,
                    completed: true,
                });
            });
            return;
        }

        // Transición al siguiente nivel
        this.cameras.main.fadeOut(500, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('GameScene', {
                level: this.currentLevel + 1,
                coins: this.player.coins,
            });
        });
    }

    onBossDefeated() {
        // El boss maneja todo
    }

    createCoin(x, y) {
        const coin = this.physics.add.image(x, y, 'coin');
        coin.setScale(0.8);
        coin.setAlpha(0);
        coin.body.setAllowGravity(false);
        if (this.coinGroup) this.coinGroup.add(coin);
        return coin;
    }

    togglePause() {
        this.gamePaused = !this.gamePaused;
        if (this.gamePaused) {
            this.physics.pause();
            this.showPauseMenu();
        } else {
            this.physics.resume();
            if (this.pauseOverlay) {
                this.pauseOverlay.forEach(o => { if (o && o.destroy) o.destroy(); });
                this.pauseOverlay = null;
            }
        }
    }

    showPauseMenu() {
        const cam = this.cameras.main;
        const overlay = this.add.graphics();
        overlay.setScrollFactor(0);
        overlay.setDepth(200);
        overlay.fillStyle(0x000000, 0.6);
        overlay.fillRect(0, 0, cam.width, cam.height);
        this.pauseOverlay = [overlay];

        const pauseText = this.add.text(cam.width / 2, cam.height / 2 - 30, 'PAUSA', {
            fontSize: '40px',
            fontFamily: 'monospace',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 5,
        }).setOrigin(0.5).setScrollFactor(0).setDepth(201);
        this.pauseOverlay.push(pauseText);

        const resumeText = this.add.text(cam.width / 2, cam.height / 2 + 20, 'Presiona P para continuar', {
            fontSize: '16px',
            fontFamily: 'monospace',
            color: '#aaaaaa',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5).setScrollFactor(0).setDepth(201);
        this.pauseOverlay.push(resumeText);

        const menuText = this.add.text(cam.width / 2, cam.height / 2 + 60, '[ MENU PRINCIPAL ]', {
            fontSize: '18px',
            fontFamily: 'monospace',
            color: '#ff8844',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5).setScrollFactor(0).setDepth(201).setInteractive({ useHandCursor: true });

        menuText.on('pointerdown', () => {
            this.scene.start('MenuScene');
        });
        this.pauseOverlay.push(menuText);
    }
}
