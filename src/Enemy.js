// ============================================================
// ENEMY - Enemigos normales
// ============================================================
class Enemy {
    constructor(scene, x, y, type) {
        this.scene = scene;
        this.type = type; // 'goblin', 'demon', 'knight'
        this.health = this.getMaxHealth();
        this.maxHealth = this.getMaxHealth();
        this.speed = CONFIG.ENEMY_SPEED + (type === 'knight' ? 20 : 0);
        this.attackPower = type === 'goblin' ? 5 : (type === 'demon' ? 8 : 10);
        this.attackRange = type === 'knight' ? 40 : 30;
        this.attackCooldown = 0;
        this.detectionRange = 200;
        this.patrolDir = Math.random() > 0.5 ? 1 : -1;
        this.patrolRange = 80 + Math.random() * 60;
        this.originX = x;
        this.state = 'patrol'; // patrol, chase, attack
        this.stateTimer = 0;

        // Determinar sprite key
        const prefix = type === 'goblin' ? 'goblin' : (type === 'demon' ? 'demon' : 'knight');
        this.sprite = scene.physics.add.sprite(x, y - 20, prefix + '_idle_0');
        this.sprite.setScale(type === 'knight' ? 1.6 : 1.4);
        this.sprite.setBounce(0.05);
        this.sprite.setCollideWorldBounds(false);
        this.sprite.setDepth(5);
        this.sprite.enemyData = this;

        // Ajustar hitbox
        this.sprite.body.setSize(18, 28);
        this.sprite.body.setOffset(8, 4);

        // Crear animaciones
        this.createAnimations(scene, prefix);

        // Health bar
        this.healthBar = scene.add.graphics();
        this.healthBar.setDepth(6);
        this.updateHealthBar();

        // Estado inicial
        this.sprite.play(prefix + '_idle');
    }

    getMaxHealth() {
        return this.type === 'goblin' ? 15 : (this.type === 'demon' ? 25 : 35);
    }

    createAnimations(scene, prefix) {
        if (scene.anims.exists(prefix + '_idle')) return;

        const idleFrames = [];
        for (let i = 0; i < 2; i++) idleFrames.push({ key: prefix + '_idle_' + i });
        scene.anims.create({
            key: prefix + '_idle',
            frames: idleFrames,
            frameRate: 3,
            repeat: -1,
        });

        if (prefix !== 'demon') {
            const walkFrames = [];
            for (let i = 0; i < 2; i++) walkFrames.push({ key: prefix + '_walk_' + i });
            scene.anims.create({
                key: prefix + '_walk',
                frames: walkFrames,
                frameRate: 6,
                repeat: -1,
            });
        }
    }

    update(delta, player) {
        if (!this.sprite.active || this.health <= 0) return;

        const dt = delta / 1000;
        if (this.attackCooldown > 0) this.attackCooldown -= dt;
        this.stateTimer += dt;

        const dx = player.sprite.x - this.sprite.x;
        const dy = Math.abs(player.sprite.y - this.sprite.y);
        const dist = Math.abs(dx);
        const onGround = this.sprite.body.blocked.down || this.sprite.body.touching.down;

        // Detección del jugador
        if (dist < this.detectionRange && dy < 100) {
            this.state = 'chase';
            this.stateTimer = 0;
        } else if (this.state === 'chase' && dist > this.detectionRange + 50) {
            this.state = 'patrol';
            this.stateTimer = 0;
        }

        switch (this.state) {
            case 'patrol':
                this.patrol(dt, onGround);
                break;
            case 'chase':
                this.chase(dx, dist, dt, onGround, player);
                break;
        }

        // Mirar hacia el jugador
        this.sprite.setFlipX(dx < 0);

        // Health bar position
        this.updateHealthBar();
    }

    patrol(dt, onGround) {
        const distFromOrigin = this.sprite.x - this.originX;
        if (distFromOrigin > this.patrolRange) this.patrolDir = -1;
        else if (distFromOrigin < -this.patrolRange) this.patrolDir = 1;

        this.sprite.setVelocityX(this.patrolDir * this.speed * 0.5);
        this.sprite.play(this.type + '_walk', true);

        if (Math.random() < 0.01 && onGround) {
            this.sprite.setVelocityY(CONFIG.PLAYER_JUMP * 0.6);
        }
    }

    chase(dx, dist, dt, onGround, player) {
        // Moverse hacia el jugador
        const dir = dx > 0 ? 1 : -1;
        this.sprite.setVelocityX(dir * this.speed);

        // Animación de caminar o idle
        if (this.sprite.body.velocity.x !== 0) {
            this.sprite.play(this.type + '_walk', true);
        } else {
            this.sprite.play(this.type + '_idle', true);
        }

        // Saltar si el jugador está arriba
        if (player.sprite.y < this.sprite.y - 40 && onGround && Math.random() < 0.02) {
            this.sprite.setVelocityY(CONFIG.PLAYER_JUMP * 0.7);
        }

        // Atacar si está en rango
        if (dist < this.attackRange && this.attackCooldown <= 0) {
            this.meleeAttack(player);
        }
    }

    meleeAttack(player) {
        this.attackCooldown = 0.8;

        // Efecto visual
        this.sprite.setTint(0xff0000);
        this.scene.time.delayedCall(200, () => {
            if (this.sprite && this.sprite.active) this.sprite.clearTint();
        });

        if (window.SoundManager) window.SoundManager.play('sfx_hit', { volume: 0.2, rate: 0.6 + Math.random() * 0.4 });

        // Aplicar daño al jugador si está cerca
        const dist = Phaser.Math.Distance.Between(this.sprite.x, this.sprite.y, player.sprite.x, player.sprite.y);
        if (dist < 40) {
            player.takeDamage(this.attackPower);
        }
    }

    takeDamage(amount, player) {
        this.health -= amount;

        // Flash rojo
        this.sprite.setTint(0xff0000);
        this.scene.time.delayedCall(100, () => {
            if (this.sprite && this.sprite.active) this.sprite.clearTint();
        });

        // Número flotante
        this.scene.showFloatingText(this.sprite.x, this.sprite.y - 20, '-' + amount, '#ff4444');

        // Knockback
        const kbDir = player && player.sprite ? (this.sprite.x > player.sprite.x ? 1 : -1) : 0;
        this.sprite.body.setVelocityX(kbDir * 150);
        this.sprite.body.setVelocityY(-100);

        if (this.health <= 0) {
            this.die(player);
        }
    }

    die(player) {
        // Sonido
        if (window.SoundManager) window.SoundManager.play('sfx_enemy_die', { volume: 0.3, rate: 0.8 + Math.random() * 0.4 });

        // Explosión pequeña
        for (let i = 0; i < 4; i++) {
            const particle = this.scene.add.image(
                this.sprite.x + (Math.random() - 0.5) * 30,
                this.sprite.y + (Math.random() - 0.5) * 30,
                'explosion_' + i
            );
            particle.setDepth(15);
            particle.setScale(0.8);
            this.scene.tweens.add({
                targets: particle,
                alpha: 0,
                scaleX: 1.5,
                scaleY: 1.5,
                duration: 400 + i * 100,
                onComplete: () => particle.destroy(),
            });
        }

        // Recompensa aleatoria
        const dropRoll = Math.random();
        if (dropRoll < 0.3) {
            // Moneda
            const coin = this.scene.createCoin(this.sprite.x, this.sprite.y - 10);
            this.scene.tweens.add({
                targets: coin,
                y: coin.y + 30,
                alpha: 1,
                duration: 300,
                ease: 'Quad.easeOut',
            });
        } else if (dropRoll < 0.35) {
            // Salud
            const healthDrop = this.scene.add.image(this.sprite.x, this.sprite.y, 'heart');
            healthDrop.setDepth(5);
            healthDrop.setScale(0.8);
            healthDrop.setInteractive();
            this.scene.tweens.add({
                targets: healthDrop,
                y: healthDrop.y - 30,
                alpha: 0,
                duration: 600,
                onComplete: () => healthDrop.destroy(),
            });
            if (player) player.heal(10);
        }

        // Experiencia
        const expValue = this.type === 'goblin' ? 10 : (this.type === 'demon' ? 20 : 30);
        if (player) player.addExp(expValue);

        // Desactivar
        this.healthBar.destroy();
        this.sprite.destroy();
    }

    updateHealthBar() {
        this.healthBar.clear();
        if (this.health <= 0 || !this.sprite.active) return;

        const barWidth = 30;
        const barHeight = 4;
        const x = this.sprite.x - barWidth / 2;
        const y = this.sprite.y - 30;

        this.healthBar.fillStyle(0x440000);
        this.healthBar.fillRect(x, y, barWidth, barHeight);
        this.healthBar.fillStyle(0xff3333);
        this.healthBar.fillRect(x, y, barWidth * (this.health / this.maxHealth), barHeight);
    }

    destroy() {
        if (this.healthBar) this.healthBar.destroy();
        if (this.sprite) this.sprite.destroy();
    }
}
