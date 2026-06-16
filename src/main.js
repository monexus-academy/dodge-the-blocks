// ============================================================
// MAIN - Inicialización del juego Phaser
// ============================================================
const config = {
    type: Phaser.AUTO,
    width: CONFIG.WIDTH,
    height: CONFIG.HEIGHT,
    parent: document.body,
    pixelArt: true,
    roundPixels: true,
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: CONFIG.GRAVITY },
            debug: false,
        },
    },
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    scene: [BootScene, MenuScene, GameScene, LevelCompleteScene],
    input: {
        keyboard: true,
        mouse: true,
        touch: true,
    },
};

const game = new Phaser.Game(config);

// Exponer para debug
window.game = game;
