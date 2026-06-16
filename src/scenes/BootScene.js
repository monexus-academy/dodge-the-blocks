// ============================================================
// BOOT SCENE - Carga inicial y generación de assets
// ============================================================
class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: 'BootScene' });
    }

    create() {
        const w = this.cameras.main.width;
        const h = this.cameras.main.height;

        this.cameras.main.setBackgroundColor(0x000000);

        const loadText = this.add.text(w / 2, h / 2 - 20, 'CARGANDO...', {
            fontSize: '28px',
            fontFamily: 'monospace',
            color: '#ffffff',
        }).setOrigin(0.5);

        const barBg = this.add.graphics();
        barBg.fillStyle(0x222222);
        barBg.fillRect(w / 2 - 150, h / 2 + 10, 300, 20);

        const bar = this.add.graphics();

        let progress = 0;
        const timer = this.time.addEvent({
            delay: 30,
            callback: () => {
                progress += 0.05;
                bar.clear();
                bar.fillStyle(0x44aaff);
                bar.fillRect(w / 2 - 148, h / 2 + 12, 296 * Math.min(1, progress), 16);

                if (progress >= 1) {
                    timer.destroy();
                    // Inicializar SoundManager global
                    window.SoundManager = new SoundManager();

                    this.tweens.add({
                        targets: [loadText, barBg, bar],
                        alpha: 0,
                        duration: 300,
                        onComplete: () => {
                            this.scene.start('MenuScene');
                        }
                    });
                }
            },
            loop: true,
        });
    }
}

// Sistema de sonido usando Web Audio API directamente
class SoundManager {
    constructor() {
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.enabled = true;
            this.volume = 0.5;
            this._initSounds();
        } catch(e) {
            console.warn('Audio not available');
            this.enabled = false;
        }
    }

    _initSounds() {
        this.sounds = {};
        this._defineSound('sfx_sword', 0.3, (t) =>
            Math.sin(t * 600 * Math.PI * 2) * Math.exp(-t * 8) * 0.4
            + (Math.random() * 2 - 1) * 0.1 * Math.exp(-t * 10));
        this._defineSound('sfx_hit', 0.2, (t) =>
            Math.sin(t * 200 * Math.PI * 2) * Math.exp(-t * 12) * 0.5
            + (Math.random() * 2 - 1) * 0.2 * Math.exp(-t * 8));
        this._defineSound('sfx_death', 0.8, (t) => {
            const freq = 300 - t * 200;
            return Math.sin(t * freq * Math.PI * 2) * Math.exp(-t * 3) * 0.5;
        });
        this._defineSound('sfx_enemy_die', 0.4, (t) => {
            const freq = 400 + t * 300;
            return Math.sin(t * freq * Math.PI * 2) * Math.exp(-t * 5) * 0.4
                + (Math.random() * 2 - 1) * 0.1 * Math.exp(-t * 4);
        });
        this._defineSound('sfx_levelup', 0.5, (t) => {
            const freq = 400 + t * 500;
            return Math.sin(t * freq * Math.PI * 2) * Math.exp(-t * 4) * 0.5;
        });
        this._defineSound('sfx_boss_appear', 1.0, (t) => {
            const freq = 100 + t * 100;
            const vol = t < 0.2 ? t / 0.2 : Math.exp(-(t - 0.2) * 2);
            return Math.sin(t * freq * Math.PI * 2) * vol * 0.4
                + Math.sin(t * freq * 2 * Math.PI * 2) * vol * 0.2;
        });
        this._defineSound('sfx_boss_attack', 0.3, (t) =>
            Math.sin(t * 100 * Math.PI * 2) * Math.exp(-t * 6) * 0.5
            + (Math.random() * 2 - 1) * 0.15 * Math.exp(-t * 5));
        this._defineSound('sfx_boss_roar', 0.8, (t) => {
            const freq = 60 + t * 40;
            return (Math.sin(t * freq * Math.PI * 2) * 0.3
                + Math.sin(t * freq * 1.5 * Math.PI * 2) * 0.2)
                * Math.exp(-t * 2) * 0.6;
        });
        this._defineSound('sfx_boss_charge', 0.3, (t) =>
            Math.sin(t * 300 * Math.PI * 2) * Math.exp(-t * 8) * 0.4
            + Math.sin(t * 450 * Math.PI * 2) * Math.exp(-t * 6) * 0.3);
        this._defineSound('sfx_boss_die', 1.2, (t) => {
            const freq = 200 - t * 50;
            return Math.sin(t * freq * Math.PI * 2) * Math.exp(-t * 2) * 0.5
                + (Math.random() * 2 - 1) * 0.2 * Math.exp(-t * 3);
        });
        this._defineSound('sfx_coin', 0.15, (t) => {
            const freq = 800 + t * 1200;
            return Math.sin(t * freq * Math.PI * 2) * Math.exp(-t * 10) * 0.3;
        });
    }

    _defineSound(key, duration, generator) {
        const sampleRate = this.ctx.sampleRate;
        const length = Math.ceil(sampleRate * duration);
        const buffer = this.ctx.createBuffer(1, length, sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) {
            data[i] = generator(i / sampleRate);
        }
        this.sounds[key] = buffer;
    }

    play(key, opts = {}) {
        if (!this.enabled || !this.ctx) return;
        const buffer = this.sounds[key];
        if (!buffer) return;

        try {
            if (this.ctx.state === 'suspended') {
                this.ctx.resume();
            }
            const source = this.ctx.createBufferSource();
            source.buffer = buffer;
            const gain = this.ctx.createGain();
            gain.gain.value = (opts.volume || 1) * this.volume;
            if (opts.detune) source.detune.value = opts.detune;
            if (opts.rate) source.playbackRate.value = opts.rate;
            source.connect(gain);
            gain.connect(this.ctx.destination);
            source.start(0);
        } catch(e) {
            // Silently fail
        }
    }
}
