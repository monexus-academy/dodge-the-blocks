// ============================================================
// LEVEL COMPLETE SCENE - Pantalla de victoria
// ============================================================
class LevelCompleteScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LevelCompleteScene' });
    }

    init(data) {
        this.coins = data.coins || 0;
        this.level = data.level || 1;
        this.completed = data.completed || false;
    }

    create() {
        const w = this.cameras.main.width;
        const h = this.cameras.main.height;

        this.cameras.main.setBackgroundColor(0x0a0a2a);

        // Fondo de estrellas animadas
        for (let i = 0; i < 80; i++) {
            const star = this.add.graphics();
            const sx = Math.random() * w;
            const sy = Math.random() * h;
            const size = 1 + Math.random() * 2;
            star.fillStyle(0xffffff, 0.2 + Math.random() * 0.6);
            star.fillCircle(sx, sy, size);
            this.tweens.add({
                targets: star,
                alpha: { from: 0.1, to: 0.9 },
                duration: 1500 + Math.random() * 3000,
                yoyo: true,
                repeat: -1,
            });
        }

        if (this.completed) {
            // Pantalla de juego completado
            this.showVictoryScreen(w, h);
        }
    }

    showVictoryScreen(w, h) {
        // Título
        const title = this.add.text(w / 2, 100, '¡JUEGO COMPLETADO!', {
            fontSize: '48px',
            fontFamily: 'monospace',
            color: '#ffdd00',
            stroke: '#664400',
            strokeThickness: 8,
        }).setOrigin(0.5);

        this.tweens.add({
            targets: title,
            scaleX: 1.05,
            scaleY: 1.05,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut',
        });

        // Trofeo
        this.add.text(w / 2, 180, '🏆', {
            fontSize: '64px',
        }).setOrigin(0.5);

        // Stats
        const stats = [
            'Monedas recolectadas: ' + this.coins,
            'Nivel del personaje: ' + this.level,
            '',
            'Gracias por jugar Phaser Quest!',
        ];

        stats.forEach((line, i) => {
            this.add.text(w / 2, 250 + i * 30, line, {
                fontSize: '18px',
                fontFamily: 'monospace',
                color: i === stats.length - 1 ? '#88aaff' : '#ffffff',
                stroke: '#000000',
                strokeThickness: 3,
            }).setOrigin(0.5);
        });

        // Botón de volver al menú
        const menuBtn = this.add.text(w / 2, 420, '[ VOLVER AL MENU ]', {
            fontSize: '22px',
            fontFamily: 'monospace',
            color: '#44ffaa',
            stroke: '#004422',
            strokeThickness: 4,
            padding: { x: 20, y: 10 },
        }).setOrigin(0.5).setInteractive({ useHandCursor: true });

        this.tweens.add({
            targets: menuBtn,
            alpha: { from: 1, to: 0.5 },
            duration: 800,
            yoyo: true,
            repeat: -1,
        });

        menuBtn.on('pointerover', () => menuBtn.setColor('#ffffff'));
        menuBtn.on('pointerout', () => menuBtn.setColor('#44ffaa'));
        menuBtn.on('pointerdown', () => {
            this.cameras.main.fadeOut(300);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start('MenuScene');
            });
        });

        this.input.keyboard.once('keydown-ENTER', () => {
            this.cameras.main.fadeOut(300);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start('MenuScene');
            });
        });

        this.input.keyboard.once('keydown-SPACE', () => {
            this.cameras.main.fadeOut(300);
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.scene.start('MenuScene');
            });
        });
    }
}
