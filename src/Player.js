// ============================================================
// PLAYER - Personaje principal
// ============================================================
class Player {
    constructor(scene, x, y) {
        this.scene = scene;
        this.health = 100;
        this.maxHealth = 100;
        this.mana = 50;
        this.maxMana = 50;
        this.level = 1;
        this.exp = 0;
        this.expToNext = 50;
        this.attackPower = 10;
        this.defense = 3;
        this.coins = 0;
        this.keys = 0;
        this.attackCooldown = 0;
        this.attackDuration = 0;
        this.isAttacking = false;
        this.invulnerable = false;
        this.invulnTimer = 0;
        this.facingRight = true;
        this.comboCount = 0;

        // Crear sprite animado
        this.sprite = scene.physics.add.sprite(x, y, 'player_idle_0');
        this.sprite.setCollideWorldBounds(false);
        this.sprite.setScale(1.5);
        this.sprite.setBounce(0.1);
        this.sprite.setSize(20, 30);
        this.sprite.setOffset(10, 4);
        this.sprite.setDepth(10);
        this.sprite.playerRef = this;

        // Crear animaciones
        this.createAnimations(scene);

        // Cursor keys
        this.cursors = scene.input.keyboard.createCursorKeys();
        this.keyW = scene.input.keyboard.addKey('W');
        this.keyA = scene.input.keyboard.addKey('A');
        this.keyD = scene.input.keyboard.addKey('D');
        this.keySpace = scene.input.keyboard.addKey('SPACE');
        this.keyShift = scene.input.keyboard.addKey('SHIFT');

        // Sword hitbox (se activa durante ataque)
        this.attackZone = scene.add.zone(0, 0, 50, 30);
        scene.physics.add.existing(this.attackZone, false);
        this.attackZone.body.setAllowGravity(false);
        this.attackZone.setVisible(false);
        this.attackZone.setDepth(11);

        // Estado de sonido (procedural)
        this.attackSound = 0;
    }

    createAnimations(scene) {
        // Idle animation
        const idleFrames = [];
        for (let i = 0; i < 2; i++) idleFrames.push({ key: 'player_idle_' + i });
        scene.anims.create({
            key: 'player_idle',
            frames: idleFrames,
            frameRate: 4,
            repeat: -1,
        });

        // Run animation
        const runFrames = [];
        for (let i = 0; i < 4; i++) runFrames.push({ key: 'player_run_' + i });
        scene.anims.create({
            key: 'player_run',
            frames: runFrames,
            frameRate: 10,
            repeat: -1,
        });

        // Jump animation
        scene.anims.create({
            key: 'player_jump',
            frames: [{ key: 'player_jump' }],
            frameRate: 1,
            repeat: -1,
        });

        // Attack animation
        const attackFrames = [];
        for (let i = 0; i < 2; i++) attackFrames.push({ key: 'player_attack_' + i });
        scene.anims.create({
            key: 'player_attack',
            frames: attackFrames,
            frameRate: 12,
            repeat: 0,
        });
    }

    update(delta) {
        const dt = delta / 1000;
        const body = this.sprite.body;

        if (!body || !body.enable) return;

        // Cooldowns
        if (this.attackCooldown > 0) this.attackCooldown -= dt;
        if (this.attackDuration > 0) {
            this.attackDuration -= dt;
            if (this.attackDuration <= 0) {
                this.isAttacking = false;
                this.attackZone.setActive(false);
                this.attackZone.body.enable = false;
            }
        }
        if (this.invulnTimer > 0) {
            this.invulnTimer -= dt;
            this.sprite.setAlpha(Math.sin(this.invulnTimer * 20) > 0 ? 1 : 0.4);
            if (this.invulnTimer <= 0) {
                this.invulnerable = false;
                this.sprite.setAlpha(1);
            }
        }

        // Movimiento horizontal
        let vx = 0;
        if (this.cursors.left.isDown || this.keyA.isDown) {
            vx = -CONFIG.PLAYER_SPEED;
            this.facingRight = false;
            this.sprite.setFlipX(true);
        } else if (this.cursors.right.isDown || this.keyD.isDown) {
            vx = CONFIG.PLAYER_SPEED;
            this.facingRight = true;
            this.sprite.setFlipX(false);
        }

        body.setVelocityX(vx);

        // Salto
        const onGround = body.blocked.down || body.touching.down;
        if ((this.cursors.up.isDown || this.keyW.isDown || this.keySpace.isDown) && onGround && !this.isAttacking) {
            body.setVelocityY(CONFIG.PLAYER_JUMP);
        }

        // Doble salto
        if ((this.cursors.up.isDown || this.keyW.isDown || this.keySpace.isDown) && !onGround && !this.hasDoubleJumped) {
            // Pequeño impulso extra
            body.setVelocityY(CONFIG.PLAYER_JUMP * 0.8);
            this.hasDoubleJumped = true;
        }
        if (onGround) {
            this.hasDoubleJumped = false;
        }

        // Ataque
        if (this.keyShift.isDown && this.attackCooldown <= 0 && !this.isAttacking) {
            this.attack();
        }

        // Animación
        this.updateAnimation(onGround);

        // Posicionar zona de ataque
        if (this.isAttacking) {
            const offsetX = this.facingRight ? 30 : -30;
            this.attackZone.setPosition(this.sprite.x + offsetX, this.sprite.y);
            this.attackZone.setActive(true);
            this.attackZone.body.enable = true;
        }
    }

    updateAnimation(onGround) {
        if (this.isAttacking) {
            this.sprite.play('player_attack', true);
        } else if (!onGround) {
            this.sprite.play('player_jump', true);
        } else if (Math.abs(this.sprite.body.velocity.x) > 10) {
            this.sprite.play('player_run', true);
        } else {
            this.sprite.play('player_idle', true);
        }
    }

    attack() {
        this.isAttacking = true;
        this.attackDuration = 0.3;
        this.attackCooldown = 0.4;
        this.comboCount++;
        if (this.comboCount > 3) this.comboCount = 1;

        if (window.SoundManager) window.SoundManager.play('sfx_sword', { volume: 0.3, detune: this.comboCount * 200 });

        // Efecto visual de slash
        const slashX = this.facingRight ? this.sprite.x + 25 : this.sprite.x - 25;
        const slash = this.scene.add.image(slashX, this.sprite.y, 'slash_0');
        slash.setDepth(12);
        slash.setFlipX(!this.facingRight);
        this.scene.tweens.add({
            targets: slash,
            alpha: 0,
            scaleX: 2,
            scaleY: 2,
            duration: 200,
            onComplete: () => slash.destroy(),
        });

        // Detectar enemigos en la zona de ataque
        const attackRange = 55;
        this.scene.enemies.getChildren().forEach(enemy => {
            const dx = enemy.x - this.sprite.x;
            if (this.facingRight ? (dx > 0 && dx < attackRange) : (dx < 0 && dx > -attackRange)) {
                const dy = Math.abs(enemy.y - this.sprite.y);
                if (dy < 50 && enemy.active && enemy.enemyData) {
                    const damage = this.attackPower + Math.floor(Math.random() * 5);
                    enemy.enemyData.takeDamage(damage, this);
                }
            }
        });

        // También golpear al boss
        if (this.scene.boss && this.scene.boss.active && this.scene.boss.bossData) {
            const dx = this.scene.boss.x - this.sprite.x;
            const dy = Math.abs(this.scene.boss.y - this.sprite.y);
            if (this.facingRight ? (dx > 0 && dx < attackRange) : (dx < 0 && dx > -attackRange)) {
                if (dy < 60) {
                    const damage = this.attackPower + Math.floor(Math.random() * 5);
                    this.scene.boss.bossData.takeDamage(damage);
                }
            }
        }

        this.sprite.play('player_attack', true);
    }

    takeDamage(amount) {
        if (this.invulnerable) return;
        const actualDamage = Math.max(1, amount - this.defense);
        this.health -= actualDamage;
        this.invulnerable = true;
        this.invulnTimer = 0.8;

        // Efecto visual de daño
        this.scene.cameras.main.shake(100, 0.01);
        this.sprite.setTint(0xff0000);
        this.scene.time.delayedCall(100, () => {
            if (this.sprite && this.sprite.active) this.sprite.clearTint();
        });

        // Generar sonido de daño
        if (window.SoundManager) window.SoundManager.play('sfx_hit', { volume: 0.3, rate: 0.8 });

        if (this.health <= 0) {
            this.die();
        }
    }

    die() {
        this.sprite.setVelocity(0, 0);
        this.sprite.body.enable = false;
        this.sprite.setAlpha(0.5);
        this.sprite.setTint(0xff0000);

        if (window.SoundManager) window.SoundManager.play('sfx_death', { volume: 0.5 });

        // Transition to game over
        this.scene.time.delayedCall(1500, () => {
            this.scene.scene.start('MenuScene', { gameOver: true, level: this.scene.currentLevel, coins: this.coins });
        });
    }

    addExp(amount) {
        this.exp += amount;
        while (this.exp >= this.expToNext) {
            this.exp -= this.expToNext;
            this.level++;
            this.expToNext = Math.floor(this.expToNext * 1.5);
            this.attackPower += 3;
            this.maxHealth += 20;
            this.health = Math.min(this.health + 20, this.maxHealth);
            this.defense += 1;
            this.scene.showFloatingText(this.sprite.x, this.sprite.y - 30, '¡NIVEL ' + this.level + '!', '#aa44ff');
            if (window.SoundManager) window.SoundManager.play('sfx_levelup', { volume: 0.5 });
        }
    }

    heal(amount) {
        this.health = Math.min(this.health + amount, this.maxHealth);
    }

    addCoin(amount) {
        this.coins += amount;
    }

    reset() {
        this.health = this.maxHealth;
        this.mana = this.maxMana;
        this.invulnerable = false;
        this.invulnTimer = 0;
        this.isAttacking = false;
        this.attackCooldown = 0;
        this.sprite.setAlpha(1);
        this.sprite.clearTint();
        this.sprite.body.enable = true;
    }
}
