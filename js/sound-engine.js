/**
 * sound-engine.js
 * Синтезатор системных звуков (Web Audio API), глобальный хук звука клика
 * и логика регулятора громкости в трее.
 */

class SystemSoundEngine {
    constructor() {
        this.ctx = null;
        this.volume = 0.8;
        this.isMuted = false;
    }

    initCtx() {
        if (!this.ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) {
                this.ctx = new AudioCtx();
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    playClick() {
        if (this.isMuted || this.volume <= 0) return;
        this.initCtx();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 0.04);

        gain.gain.setValueAtTime(0.15 * this.volume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 0.04);
    }

    playWindowOpen() {
        if (this.isMuted || this.volume <= 0) return;
        this.initCtx();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(640, now + 0.12);

        gain.gain.setValueAtTime(0.2 * this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.12);
    }

    playWindowClose() {
        if (this.isMuted || this.volume <= 0) return;
        this.initCtx();
        if (!this.ctx) return;

        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.1);

        gain.gain.setValueAtTime(0.2 * this.volume, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.1);
    }

    playLoginSound() {
        if (this.isMuted || this.volume <= 0) return;
        this.initCtx();
        if (!this.ctx) return;

        const notes = [261.63, 329.63, 392.00, 523.25];
        notes.forEach((freq, idx) => {
            const now = this.ctx.currentTime + idx * 0.09;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0.25 * this.volume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.3);
        });
    }

    playLogoutSound() {
        if (this.isMuted || this.volume <= 0) return;
        this.initCtx();
        if (!this.ctx) return;

        const notes = [523.25, 392.00, 329.63, 261.63];
        notes.forEach((freq, idx) => {
            const now = this.ctx.currentTime + idx * 0.09;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();

            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);

            gain.gain.setValueAtTime(0.25 * this.volume, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

            osc.connect(gain);
            gain.connect(this.ctx.destination);

            osc.start(now);
            osc.stop(now + 0.3);
        });
    }
}

const soundEngine = new SystemSoundEngine();

document.addEventListener('click', (e) => {
    if (e.target.closest('button, a, .desktop-icon, input, #lang-switcher, #tray-volume-btn')) {
        soundEngine.playClick();
    }
});

let previousVolume = 80;

function toggleVolumePopup() {
    const popup = document.getElementById('volume-popup');
    if (!popup) return;
    const willOpen = popup.classList.contains('hidden');
    if (willOpen) closeStartMenu();
    popup.classList.toggle('hidden');
}

function setSystemVolume(val) {
    const numericVal = parseInt(val, 10);
    soundEngine.volume = numericVal / 100;
    soundEngine.isMuted = numericVal === 0;

    const percentageTxt = document.getElementById('vol-percentage-txt');
    if (percentageTxt) percentageTxt.innerText = `${numericVal}%`;

    updateVolumeIcons(numericVal);
    saveSetting('volume', numericVal);
}

function toggleMute() {
    const slider = document.getElementById('volume-slider');
    if (!slider) return;

    if (soundEngine.isMuted || slider.value == 0) {
        const restoreVal = previousVolume || 80;
        slider.value = restoreVal;
        setSystemVolume(restoreVal);
    } else {
        previousVolume = slider.value;
        slider.value = 0;
        setSystemVolume(0);
    }
}

const VOL_ICON_HIGH = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-full h-full"><path d="M18.28,8.37a1,1,0,1,0-1.56,1.26,4,4,0,0,1,0,4.74A1,1,0,0,0,17.5,16a1,1,0,0,0,.78-.37A6,6,0,0,0,18.28,8.37Z"/><path d="M19.64,5.23a1,1,0,1,0-1.28,1.54A6.8,6.8,0,0,1,21,12a6.8,6.8,0,0,1-2.64,5.23,1,1,0,0,0-.13,1.41A1,1,0,0,0,19,19a1,1,0,0,0,.64-.23A8.75,8.75,0,0,0,23,12,8.75,8.75,0,0,0,19.64,5.23Z"/><path d="M14.47,3.12a1,1,0,0,0-1,0L7,7.57H2a1,1,0,0,0-1,1v6.86a1,1,0,0,0,1,1H7l6.41,4.4A1.06,1.06,0,0,0,14,21a1,1,0,0,0,1-1V4A1,1,0,0,0,14.47,3.12Z"/></svg>';
const VOL_ICON_MUTE = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-full h-full"><path d="M16.91,14.08l1.44,1.44a6,6,0,0,0-.07-7.15,1,1,0,1,0-1.56,1.26A4,4,0,0,1,16.91,14.08Z"/><path d="M21,12a6.51,6.51,0,0,1-1.78,4.39l1.42,1.42A8.53,8.53,0,0,0,23,12a8.75,8.75,0,0,0-3.36-6.77,1,1,0,1,0-1.28,1.54A6.8,6.8,0,0,1,21,12Z"/><path d="M15,12.17V4a1,1,0,0,0-1.57-.83L9,6.2Z"/><path d="M4.74,7.57H2a1,1,0,0,0-1,1v6.86a1,1,0,0,0,1,1H7l6.41,4.4A1.06,1.06,0,0,0,14,21a1,1,0,0,0,1-1V17.83Z"/><path d="M4.71,3.29A1,1,0,0,0,3.29,4.71l16,16a1,1,0,0,0,1.42,0,1,1,0,0,0,0-1.42Z"/></svg>';

function updateVolumeIcons(val) {
    const icon = document.getElementById('tray-vol-icon');
    const muteBtnIcon = document.getElementById('vol-mute-btn-icon');
    const svg = (val == 0) ? VOL_ICON_MUTE : VOL_ICON_HIGH;

    if (icon) icon.innerHTML = svg;
    if (muteBtnIcon) muteBtnIcon.innerHTML = svg;
}

