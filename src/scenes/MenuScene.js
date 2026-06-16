// ============================================================
// MENU SCENE - Pantalla de inicio / Game Over
// ============================================================
class MenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MenuScene' });
    }

    init(data) {
        this.gameOver = data && data.gameOver;
        this.lastLevel = data && data.level || 0;
        this.lastCoins = data && data.coins || 0;
    }

    create() {
        const w = this.cameras.main.width;
        const h = this.cameras.main.height;

        // Fondo
        this.cameras.main.setBackgroundColor(0x0a0a1a);

        // Estrellas de fondo
        for (let i = 0; i < 60; i++) {
            const star = this.add.graphics();
            const sx = Math.random() * w;
            const sy = Math.random() * h;
            const size = 1 + Math.random() * 2;
            star.fillStyle(0xffffff, 0.3 + Math.random() * 0.5);
            star.fillCircle(sx, sy, size);
            this.tweens.add({
                targets: star,
                alpha: { from: 0.2, to: 0.8 },
                duration: 1000 + Math.random() * 2000,
                yoyo: true,
                repeat: -1,
            });
        }

        // Título
        const title = this.add.text(w / 2, 120, 'PHASER QUEST', {
            fontSize: '56px',
            fontFamily: 'monospace',
            color: '#44aaff',
            stroke: '#004488',
            strokeThickness: 8,
        }).setOrigin(0.5);

        this.tweens.add({
            targets: title,
            y: 125,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });

        // Subtítulo
        this.add.text(w / 2, 185, 'UNA AVENTURA 2D', {
            fontSize: '18px',
            fontFamily: 'monospace',
            color: '#88ccff',
        }).setOrigin(0.5);

        // Decoración de espada (ASCII en texto)
        this.add.text(w / 2, 230, '⚔', {
            fontSize: '40px',
        }).setOrigin(0.5);

        // Game Over info
        if (this.gameOver) {
            const goText = this.add.text(w / 2, 280, 'GAME OVER', {
                fontSize: '32px',
                fontFamily: 'monospace',
                color: '#ff4444',
                stroke: '#440000',
                strokeThickness: 6,
            }).setOrigin(0.5);

            this.add.text(w / 2, 315, 'Nivel: ' + (this.lastLevel + 1) + ' | Monedas: ' + this.lastCoins, {
                fontSize: '16px',
                fontFamily: 'monospace',
                color: '#ffaa44',
            }).setOrigin(0.5);

            this.tweens.add({
                targets: goText,
                alpha: { from: 1, to: 0.5 },
                duration: 800,
                yoyo: true,
                repeat: -1,
            });
        }

        // Botón START
        const startBtn = this.add.text(w / 2, this.gameOver ? 370 : 310, '[ NUEVA PARTIDA ]', {
            fontSize: '24px',
            fontFamily: 'monospace',
            color: '#44ffaa',
            stroke: '#004422',
            strokeThickness: 4,
            padding: { x: 20, y: 10 },
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        this.tweens.add({
            targets: startBtn,
            alpha: { from: 1, to: 0.6 },
            duration: 800,
            yoyo: true,
            repeat: -1,
        });

        startBtn.on('pointerover', () => {
            startBtn.setColor('#ffffff');
            startBtn.setScale(1.1);
        });
        startBtn.on('pointerout', () => {
            startBtn.setColor('#44ffaa');
            startBtn.setScale(1);
        });
        startBtn.on('pointerdown', () => {
            this.startGame();
        });

        // Tecla ENTER para empezar
        this.input.keyboard.once('keydown-ENTER', () => {
            this.startGame();
        });
        this.input.keyboard.once('keydown-SPACE', () => {
            this.startGame();
        });

        // Controles info
        const controls = [
            '← → : MOVER',
            '↑ / SPACE : SALTAR (doble salto)',
            'SHIFT : ATACAR',
            '',
            'Objetivo: Derrota enemigos y jefes',
            'en 3 niveles para completar el juego',
        ];

        controls.forEach((line, i) => {
            this.add.text(w / 2, 430 + i * 22, line, {
                fontSize: '13px',
                fontFamily: 'monospace',
                color: '#667788',
            }).setOrigin(0.5);
        });

        // Versión
        this.add.text(w - 10, h - 10, 'v1.0', {
            fontSize: '10px',
            color: '#444444',
        }).setOrigin(1, 1);
    }

    startGame() {
        // Animación de salida
        this.cameras.main.fadeOut(300, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('GameScene', { level: 0, coins: 0 });
        });
    }
}
