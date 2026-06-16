// ============================================================
// BOSS - Jefes de nivel
// ============================================================
class Boss {
    constructor(scene, x, y, config) {
        this.scene = scene;
        this.type = config.type; // 'ogro', 'fire_demon', 'dark_lord'
        this.maxHealth = config.health;
        this.health = config.health;
        this.attackSpeed = config.attackSpeed;
        this.attackCooldown = 0;
        this.phase = 1; // 1, 2, 3 (más fases = más difícil)
        this.maxPhase = 3;
        this.speed = 60;
        this.isEnraged = false;
        this.state = 'idle'; // idle, pursuing, attacking, stunned
        this.stateTimer = 0;
        this.stunDuration = 0;
        this.originX = x;
        this.dir = -1;
        this.chargeTimer = 0;

        // Determinar sprite y stats según tipo
        const spriteKey = this.getSpriteKey();
        this.attackPower = this.getAttackPower();
        this.range = this.getRange();

        // Crear sprite
        this.sprite = scene.physics.add.sprite(x, y - 30, spriteKey + '_0');
        this.sprite.setScale(1.8);
        this.sprite.setCollideWorldBounds(false);
        this.sprite.setBounce(0.05);
        this.sprite.setDepth(8);
        this.sprite.bossData = this;
        this.sprite.body.setSize(32, 48);
        this.sprite.body.setOffset(14, 10);

        // Crear animaciones
        this.createAnimations(scene, spriteKey);

        // Escudo (aparece en fase 2+)
        this.shield = scene.add.image(x, y - 30, 'shield');
        this.shield.setDepth(9);
        this.shield.setScale(0.8);
        this.shield.setAlpha(0);

        // Health bar grande
        this.healthBg = scene.add.graphics();
        this.healthBar = scene.add.graphics();
        this.healthBar.setDepth(20);
        this.healthBg.setDepth(19);

        // Label del boss
        this.nameText = scene.add.text(x, y - 80, this.getBossName(), {
            fontSize: '14px',
            color: '#ffffff',
            fontFamily: 'monospace',
            stroke: '#000000',
            strokeThickness: 3,
        });
        this.nameText.setOrigin(0.5);
        this.nameText.setDepth(20);

        // Sonido de aparición
        if (window.SoundManager) window.SoundManager.play('sfx_boss_appear', { volume: 0.4 });

        this.updateHealthBar();
    }

    getSpriteKey() {
        switch (this.type) {
            case 'ogro': return 'boss_ogro';
            case 'fire_demon': return 'boss_fire';
            case 'dark_lord': return 'boss_darklord';
            default: return 'boss_ogro';
        }
    }

    getBossName() {
        switch (this.type) {
            case 'ogro': return 'OGRO DE MONTANA';
            case 'fire_demon': return 'DEMONIO DE FUEGO';
            case 'dark_lord': return 'SEÑOR OSCURO';
            default: return 'BOSS';
        }
    }

    getAttackPower() {
        switch (this.type) {
            case 'ogro': return 15;
            case 'fire_demon': return 20;
            case 'dark_lord': return 25;
            default: return 15;
        }
    }

    getRange() {
        switch (this.type) {
            case 'ogro': return 50;
            case 'fire_demon': return 60;
            case 'dark_lord': return 70;
            default: return 50;
        }
    }

    createAnimations(scene, key) {
        if (scene.anims.exists(key)) return;

        const frames = [];
        for (let i = 0; i < 2; i++) frames.push({ key: key + '_' + i });
        scene.anims.create({
            key: key,
            frames: frames,
            frameRate: 4,
            repeat: -1,
        });
    }

    update(delta, player) {
        if (!this.sprite.active || this.health <= 0) return;

        const dt = delta / 1000;
        const onGround = this.sprite.body.blocked.down || this.sprite.body.touching.down;

        // Cooldowns
        if (this.attackCooldown > 0) this.attackCooldown -= dt;
        if (this.stunDuration > 0) this.stunDuration -= dt;

        // Actualizar fases según salud
        const healthPercent = this.health / this.maxHealth;
        this.phase = healthPercent > 0.66 ? 1 : (healthPercent > 0.33 ? 2 : 3);

        // Escudo en fase 2+
        if (this.phase >= 2) {
            this.shield.setAlpha((0.3 + Math.sin(Date.now() * 0.003) * 0.2) * (this.stunDuration > 0 ? 0 : 1));
            this.shield.setPosition(this.sprite.x, this.sprite.y);
        }
        if (this.phase >= 3 && !this.isEnraged) {
            this.isEnraged = true;
            this.speed *= 1.5;
            this.attackPower *= 1.3;
            this.sprite.setTint(0xff6666);
            this.scene.showFloatingText(this.sprite.x, this.sprite.y - 40, '¡ENRAGE!', '#ff4444');
            if (window.SoundManager) window.SoundManager.play('sfx_boss_roar', { volume: 0.6 });
        }

        // Si está aturdido
        if (this.stunDuration > 0) {
            this.sprite.setVelocityX(0);
            this.sprite.setTint(0x888888);
            return;
        } else {
            this.sprite.clearTint();
            if (this.isEnraged) this.sprite.setTint(0xff6666);
        }

        const dx = player.sprite.x - this.sprite.x;
        const dist = Math.abs(dx);
        this.dir = dx > 0 ? 1 : -1;
        this.sprite.setFlipX(dx < 0);

        // Máquina de estados
        this.stateTimer += dt;

        switch (this.state) {
            case 'idle':
                this.sprite.setVelocityX(0);
                this.sprite.play(this.getSpriteKey(), true);
                if (this.stateTimer > 1.5) {
                    this.state = 'pursuing';
                    this.stateTimer = 0;
                }
                break;

            case 'pursuing':
                this.sprite.setVelocityX(this.dir * this.speed * (this.phase));
                this.sprite.play(this.getSpriteKey(), true);
                if (dist < this.range && this.attackCooldown <= 0) {
                    this.state = 'attacking';
                    this.stateTimer = 0;
                    this.executeAttack(player);
                }
                if (this.stateTimer > 3) {
                    this.state = 'idle';
                    this.stateTimer = 0;
                }
                break;

            case 'attacking':
                this.sprite.setVelocityX(0);
                this.stateTimer = 0;
                this.state = 'pursuing';
                break;
        }

        // Saltar sobre obstáculos
        if (onGround && this.sprite.body.blocked.left || this.sprite.body.blocked.right) {
            if (Math.random() < 0.03) {
                this.sprite.setVelocityY(CONFIG.PLAYER_JUMP * 0.8);
            }
        }

        // Movimiento en fase 3: cargas rápidas
        if (this.phase >= 3 && dist > 100 && dist < 300) {
            this.chargeTimer += dt;
            if (this.chargeTimer > 2) {
                this.chargeTimer = 0;
                this.sprite.setVelocityX(this.dir * this.speed * 3);
                if (window.SoundManager) window.SoundManager.play('sfx_boss_charge', { volume: 0.4 });
            }
        }

        this.updateHealthBar();
        this.nameText.setPosition(this.sprite.x, this.sprite.y - 60);
    }

    executeAttack(player) {
        this.attackCooldown = this.attackSpeed / 1000;

        // Animación de ataque
        this.scene.tweens.add({
            targets: this.sprite,
            scaleX: 2.0,
            scaleY: 1.7,
            duration: 200,
            yoyo: true,
        });

        // Diferentes ataques según tipo
        switch (this.type) {
            case 'ogro':
                // Slam de área
                if (window.SoundManager) window.SoundManager.play('sfx_boss_attack', { volume: 0.5, rate: 0.5 });
                const slamDist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
                if (slamDist < 80) {
                    player.takeDamage(this.attackPower);
                    // Empujón
                    player.sprite.body.setVelocityY(-150);
                    const knockDir = player.sprite.x > this.sprite.x ? 1 : -1;
                    player.sprite.body.setVelocityX(knockDir * 200);
                }
                // Efecto de área
                this.scene.cameras.main.shake(150, 0.008);
                break;

            case 'fire_demon':
                // Bola de fuego (proyectil)
                if (window.SoundManager) window.SoundManager.play('sfx_boss_attack', { volume: 0.5, rate: 0.7 });
                const bullet = this.scene.physics.add.image(this.sprite.x + this.dir * 30, this.sprite.y - 10, 'bullet');
                bullet.setScale(2);
                bullet.setDepth(8);
                bullet.body.setVelocityX(this.dir * CONFIG.BULLET_SPEED * 1.5);
                bullet.body.setAllowGravity(false);
                // Colisión con jugador
                this.scene.physics.add.overlap(bullet, player.sprite, () => {
                    player.takeDamage(this.attackPower);
                    bullet.destroy();
                });
                // Limpiar después de tiempo
                this.scene.time.delayedCall(3000, () => { if (bullet.active) bullet.destroy(); });
                break;

            case 'dark_lord':
                // Ataque de rayo (ráfaga de 3 proyectiles)
                if (window.SoundManager) window.SoundManager.play('sfx_boss_attack', { volume: 0.6, rate: 0.3 });
                for (let i = -1; i <= 1; i++) {
                    const bolt = this.scene.physics.add.image(this.sprite.x + this.dir * 30, this.sprite.y + i * 20, 'bullet');
                    bolt.setScale(1.5);
                    bolt.setTint(0xff00ff);
                    bolt.setDepth(8);
                    bolt.body.setVelocityX(this.dir * CONFIG.BULLET_SPEED * 2);
                    bolt.body.setVelocityY(i * 50);
                    bolt.body.setAllowGravity(false);
                    this.scene.physics.add.overlap(bolt, player.sprite, () => {
                        player.takeDamage(this.attackPower);
                        bolt.destroy();
                    });
                    this.scene.time.delayedCall(3000, () => { if (bolt.active) bolt.destroy(); });
                }
                break;
        }
    }

    takeDamage(amount) {
        const actualDamage = Math.max(1, amount - (this.phase * 2));
        this.health -= actualDamage;

        // Flash
        this.sprite.setTint(0xffffff);
        this.scene.time.delayedCall(80, () => {
            if (this.sprite && this.sprite.active) {
                this.sprite.clearTint();
                if (this.isEnraged) this.sprite.setTint(0xff6666);
            }
        });

        // Número flotante
        this.scene.showFloatingText(this.sprite.x, this.sprite.y - 40, '-' + actualDamage, '#ffaa00');

        // Aturdir brevemente si el daño es crítico
        if (actualDamage > 15) {
            this.stunDuration = 0.5;
        }

        if (this.health <= 0) {
            this.die();
        }
    }

    die() {
        if (window.SoundManager) window.SoundManager.play('sfx_boss_die', { volume: 0.7, rate: 0.5 });

        // Gran explosión
        for (let i = 0; i < 8; i++) {
            const particle = this.scene.add.image(
                this.sprite.x + (Math.random() - 0.5) * 80,
                this.sprite.y + (Math.random() - 0.5) * 80,
                'boss_explosion_' + (i % 6)
            );
            particle.setDepth(20);
            particle.setScale(1.5);
            this.scene.tweens.add({
                targets: particle,
                alpha: 0,
                scaleX: 2.5,
                scaleY: 2.5,
                duration: 600 + i * 150,
                onComplete: () => particle.destroy(),
            });
        }

        // Cámara shake
        this.scene.cameras.main.shake(300, 0.015);

        // Recompensas
        this.scene.time.delayedCall(500, () => {
            this.spawnRewards();
        });

        // Destruir
        this.sprite.body.enable = false;
        this.sprite.setAlpha(0.3);

        this.scene.time.delayedCall(1500, () => {
            this.healthBar.destroy();
            this.healthBg.destroy();
            this.nameText.destroy();
            this.shield.destroy();
            this.sprite.destroy();
            this.scene.onBossDefeated();
        });
    }

    spawnRewards() {
        const scene = this.scene;

        // Gema (pasar al siguiente nivel)
        const gem = scene.physics.add.image(this.sprite.x, this.sprite.y - 30, 'gem');
        gem.setScale(1.2);
        gem.setDepth(15);
        gem.body.setAllowGravity(true);
        gem.body.setBounce(0.4);

        scene.tweens.add({
            targets: gem,
            y: gem.y - 30,
            duration: 300,
            ease: 'Quad.easeOut',
        });

        // Portal de salida
        const portal = scene.physics.add.sprite(this.sprite.x + 60, scene.groundLevel - 60, 'portal');
        portal.setDepth(8);
        portal.setScale(1.2);
        portal.body.setAllowGravity(false);
        portal.body.setImmovable(true);

        scene.tweens.add({
            targets: portal,
            alpha: { from: 0.5, to: 1 },
            duration: 800,
            yoyo: true,
            repeat: -1,
        });

        scene.bossPortal = portal;

        // Overlap para recoger gema
        scene.physics.add.overlap(scene.player.sprite, gem, () => {
            if (!gem.active) return;
            gem.destroy();

            if (window.SoundManager) window.SoundManager.play('sfx_levelup', { volume: 0.6 });

            // Mostrar texto de recompensa
            scene.showFloatingText(scene.cameras.main.scrollX + scene.cameras.main.width / 2, 200,
                '¡BOSSE VENCIDO!', '#ffd700');

            scene.showFloatingText(scene.cameras.main.scrollX + scene.cameras.main.width / 2, 240,
                'Recoge la gema y pasa al portal', '#44ffaa');

            // Activar portal
            scene.physics.add.overlap(scene.player.sprite, portal, () => {
                if (scene.levelTransitioning) return;
                scene.levelTransitioning = true;
                scene.nextLevel();
            });

            // Recompensas
            scene.player.addExp(50 + scene.currentLevel * 20);
            scene.player.addCoin(20 + scene.currentLevel * 10);
            scene.player.heal(30);

            scene.showFloatingText(this.sprite.x, this.sprite.y - 60, '+Exp', '#aa44ff');
        });
    }

    updateHealthBar() {
        this.healthBg.clear();
        this.healthBar.clear();
        if (this.health <= 0 || !this.sprite.active) return;

        // Barra ancha arriba de la pantalla
        const barWidth = 300;
        const barHeight = 20;
        const x = this.scene.cameras.main.scrollX + (this.scene.cameras.main.width - barWidth) / 2;
        const y = this.scene.cameras.main.scrollY + 50;

        this.healthBg.fillStyle(0x220000);
        this.healthBg.fillRect(x, y, barWidth, barHeight);
        this.healthBg.lineStyle(2, 0x884444);
        this.healthBg.strokeRect(x, y, barWidth, barHeight);

        // Color dinámico según fase
        const color = this.phase >= 3 ? 0xff0000 : (this.phase >= 2 ? 0xff8800 : 0xff4444);
        this.healthBar.fillStyle(color);
        this.healthBar.fillRect(x + 2, y + 2, (barWidth - 4) * (this.health / this.maxHealth), barHeight - 4);
    }

    destroy() {
        if (this.healthBar) this.healthBar.destroy();
        if (this.healthBg) this.healthBg.destroy();
        if (this.nameText) this.nameText.destroy();
        if (this.shield) this.shield.destroy();
        if (this.sprite) this.sprite.destroy();
    }
}
