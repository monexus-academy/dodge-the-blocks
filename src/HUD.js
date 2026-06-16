// ============================================================
// HUD - Interfaz de usuario en pantalla
// ============================================================
class HUD {
    constructor(scene) {
        this.scene = scene;

        const cam = scene.cameras.main;
        const x = cam.scrollX;
        const y = cam.scrollY;
        const w = cam.width;
        const h = cam.height;

        const style = {
            fontSize: '16px',
            fontFamily: 'monospace',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 3,
        };

        // Panel de stats (esquina superior izquierda) - fijo en cámara
        this.panelBg = scene.add.graphics();
        this.panelBg.setScrollFactor(0);
        this.panelBg.setDepth(100);

        // Health bar
        this.healthText = scene.add.text(16, 16, '', style).setScrollFactor(0).setDepth(100);
        this.healthBarBg = scene.add.graphics().setScrollFactor(0).setDepth(100);
        this.healthBarFill = scene.add.graphics().setScrollFactor(0).setDepth(100);

        // Mana bar
        this.manaText = scene.add.text(16, 42, '', style).setScrollFactor(0).setDepth(100);
        this.manaBarBg = scene.add.graphics().setScrollFactor(0).setDepth(100);
        this.manaBarFill = scene.add.graphics().setScrollFactor(0).setDepth(100);

        // Coins
        this.coinText = scene.add.text(w - 200, 16, '', {
            ...style, fontSize: '18px',
        }).setScrollFactor(0).setDepth(100);

        // Level
        this.levelText = scene.add.text(16, 68, '', {
            ...style, fontSize: '14px', color: '#aa44ff',
        }).setScrollFactor(0).setDepth(100);

        // Nombre del nivel
        this.levelNameText = scene.add.text(w / 2, 16, '', {
            ...style, fontSize: '20px', color: '#ffdd88',
        }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(100);

        // Combo counter
        this.comboText = scene.add.text(w / 2, 90, '', {
            ...style, fontSize: '14px', color: '#ffaa00',
        }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(100);

        // Controles hint
        this.controlsText = scene.add.text(w / 2, h - 30, '← → MOVER | ↑/SPACE SALTAR | SHIFT ATACAR', {
            ...style, fontSize: '11px', color: '#888888',
        }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(100);
    }

    update(player, levelIndex) {
        const levelData = LEVELS[levelIndex];
        if (!levelData) return;

        // Health
        const hw = 160;
        const hx = 42;
        const hy = 22;
        const hh = 12;

        this.healthBarBg.clear();
        this.healthBarBg.fillStyle(COLORS.HEALTH_BG);
        this.healthBarBg.fillRect(hx, hy, hw, hh);
        this.healthBarFill.clear();
        this.healthBarFill.fillStyle(COLORS.HEALTH);
        this.healthBarFill.fillRect(hx, hy, hw * (player.health / player.maxHealth), hh);
        this.healthText.setText('HP: ' + player.health + '/' + player.maxHealth);

        // Mana
        const mw = 160;
        const mx = 42;
        const my = 48;
        const mh = 12;

        this.manaBarBg.clear();
        this.manaBarBg.fillStyle(COLORS.MANA_BG);
        this.manaBarBg.fillRect(mx, my, mw, mh);
        this.manaBarFill.clear();
        this.manaBarFill.fillStyle(COLORS.MANA);
        this.manaBarFill.fillRect(mx, my, mw * (player.mana / player.maxMana), mh);
        this.manaText.setText('MP: ' + player.mana + '/' + player.maxMana);

        // Coins
        this.coinText.setText('💰 ' + player.coins);

        // Level
        this.levelText.setText('LV.' + player.level + '  EXP:' + player.exp + '/' + player.expToNext);

        // Nombre del nivel
        this.levelNameText.setText(levelData.name);

        // Combo
        if (player.comboCount > 1) {
            this.comboText.setText('COMBO x' + player.comboCount);
        } else {
            this.comboText.setText('');
        }
    }

    showLevelIntro(levelIndex) {
        const scene = this.scene;
        const levelData = LEVELS[levelIndex];
        if (!levelData) return;

        const cam = scene.cameras.main;
        const cx = cam.scrollX + cam.width / 2;
        const cy = cam.scrollY + cam.height / 2;

        // Fondo oscuro
        const overlay = scene.add.graphics();
        overlay.setScrollFactor(0);
        overlay.setDepth(200);
        overlay.fillStyle(0x000000, 0.7);
        overlay.fillRect(0, 0, cam.width, cam.height);

        // Texto
        const title = scene.add.text(cam.width / 2, cam.height / 2 - 40, levelData.name, {
            fontSize: '42px',
            fontFamily: 'monospace',
            color: '#ffdd88',
            stroke: '#000000',
            strokeThickness: 6,
        }).setOrigin(0.5).setScrollFactor(0).setDepth(201);

        const subtitle = scene.add.text(cam.width / 2, cam.height / 2 + 20, 'NIVEL ' + (levelIndex + 1), {
            fontSize: '24px',
            fontFamily: 'monospace',
            color: '#ffffff',
            stroke: '#000000',
            strokeThickness: 4,
        }).setOrigin(0.5).setScrollFactor(0).setDepth(201);

        const hint = scene.add.text(cam.width / 2, cam.height / 2 + 60, 'Presiona ENTER para comenzar', {
            fontSize: '16px',
            fontFamily: 'monospace',
            color: '#aaaaff',
            stroke: '#000000',
            strokeThickness: 3,
        }).setOrigin(0.5).setScrollFactor(0).setDepth(201);

        // Blink hint
        scene.tweens.add({
            targets: hint,
            alpha: { from: 1, to: 0.3 },
            duration: 600,
            yoyo: true,
            repeat: -1,
        });

        // Esperar ENTER
        scene.input.keyboard.once('keydown-ENTER', () => {
            title.destroy();
            subtitle.destroy();
            hint.destroy();
            overlay.destroy();
            scene.levelStarted = true;
        });

        // También aceptar clic
        scene.input.once('pointerdown', () => {
            if (title.active) {
                title.destroy();
                subtitle.destroy();
                hint.destroy();
                overlay.destroy();
                scene.levelStarted = true;
            }
        });
    }
}
