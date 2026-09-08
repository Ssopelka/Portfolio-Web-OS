/**
 * system.js
 * Системные часы, кастомный курсор, вход/выход из системы.
 */

function initClock() {
    function updateTime() {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const year = now.getFullYear();
        const timeStr = `${hours}:${minutes}`;
        const dateStr = `${day}/${month}/${year}`;

        const clockEl = document.getElementById('taskbar-clock');
        if (clockEl) clockEl.innerText = timeStr;
        const dateEl = document.getElementById('taskbar-date');
        if (dateEl) dateEl.innerText = dateStr;

        const loginClockEl = document.getElementById('login-clock');
        if (loginClockEl) loginClockEl.innerText = timeStr;
        const loginDateEl = document.getElementById('login-date');
        if (loginDateEl) loginDateEl.innerText = dateStr;
    }
    updateTime();
    setInterval(updateTime, 1000);
}

function initCustomCursor() {
    const cursor = document.getElementById('custom-cursor');
    if (!cursor) return;

    document.addEventListener('mousemove', (e) => {
        cursor.style.left = `${e.clientX}px`;
        cursor.style.top = `${e.clientY}px`;
    });

    document.querySelectorAll('a, button, input, .desktop-icon, .xp-window-header, [onclick]').forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
    });

    initClickRipple();
}

function initClickRipple() {
    document.addEventListener('mouseup', (e) => {
        if (!document.body.classList.contains('has-custom-cursor')) return;
        if (e.button !== 0) return;

        const ripple = document.createElement('div');
        ripple.className = 'click-ripple';
        ripple.style.left = `${e.clientX}px`;
        ripple.style.top = `${e.clientY}px`;
        document.body.appendChild(ripple);

        void ripple.offsetWidth;
        ripple.classList.add('quick');

        ripple.addEventListener('transitionend', () => {
            if (ripple.parentNode) ripple.remove();
        });
    });
}

let currentCursorPreset = 'xp';

function hexToSvgColor(hex) {
    return (hex || '#0058ee').replace('#', '%23');
}

function applyCursorGraphics() {
    const cursor = document.getElementById('custom-cursor');
    if (!cursor) return;
    const color = getComputedStyle(document.documentElement).getPropertyValue('--cursor-color').trim()
        || getComputedStyle(document.documentElement).getPropertyValue('--cursor-default-accent').trim()
        || '#0058ee';
    const c = hexToSvgColor(color);

    const xpImage = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Cpath fill='${c}' stroke='%23000000' stroke-width='1.2' d='M3 3l7 18 3-7 7-3L3 3z'/%3E%3C/svg%3E")`;
    const pixelImage = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'%3E%3Cpath fill='${c}' d='M0 0h2v2H0zM2 2h2v2H2zM4 4h2v2H4zM6 6h2v2H6zM8 8h2v2H8zM10 10h2v2h-2zM4 8h2v2H4zM2 10h2v2H2zM0 12h2v2H0z'/%3E%3C/svg%3E")`;

    if (cursor.classList.contains('cursor-xp')) {
        cursor.style.backgroundImage = xpImage;
    } else if (cursor.classList.contains('cursor-pixel')) {
        cursor.style.backgroundImage = pixelImage;
    } else {
        cursor.style.backgroundImage = '';
    }

    const swatchXp = document.getElementById('cursor-swatch-xp');
    if (swatchXp) swatchXp.style.backgroundImage = xpImage;
    const swatchPixel = document.getElementById('cursor-swatch-pixel');
    if (swatchPixel) swatchPixel.style.backgroundImage = pixelImage;
}

function updateSettingsPanel() {
    const settingsWindow = document.getElementById('window-settings');
    if (!settingsWindow) return;

    const currentWallpaper = getSetting('wallpaper', 'minimal');
    settingsWindow.querySelectorAll('[data-setting="wallpaper"]').forEach(btn => {
        btn.classList.toggle('setting-selected', btn.dataset.value === currentWallpaper);
    });

    const currentPreset = getSetting('cursorPreset', 'xp');
    settingsWindow.querySelectorAll('[data-setting="cursorPreset"]').forEach(btn => {
        btn.classList.toggle('setting-selected', btn.dataset.value === currentPreset);
    });

    const currentColor = getSetting('cursorColor', null);
    settingsWindow.querySelectorAll('[data-setting="cursorColor"]').forEach(btn => {
        btn.classList.toggle('setting-selected', btn.dataset.value === currentColor);
    });

    const currentTheme = document.documentElement.getAttribute('data-theme') || 'xp';
    settingsWindow.querySelectorAll('[data-setting="theme"]').forEach(btn => {
        btn.classList.toggle('setting-selected', btn.dataset.value === currentTheme);
    });

    const customCursorEnabled = document.body.classList.contains('has-custom-cursor');
    const toggleBtn = settingsWindow.querySelector('[data-setting="systemCursor"]');
    if (toggleBtn) {
        toggleBtn.classList.toggle('setting-selected', customCursorEnabled);
        toggleBtn.textContent = customCursorEnabled ? 'Включен' : 'Выключен';
    }
}

function setCursorPreset(preset) {
    const cursor = document.getElementById('custom-cursor');
    if (!cursor) return;
    currentCursorPreset = preset;
    cursor.className = '';
    cursor.style.backgroundImage = '';
    if (preset === 'xp') {
        cursor.className = 'cursor-xp cursor-hotspot-topleft';
    } else if (preset === 'neon') {
        cursor.className = 'cursor-neon cursor-hotspot-center';
    } else if (preset === 'pixel') {
        cursor.className = 'cursor-pixel cursor-hotspot-topleft';
    } else if (preset === 'ring') {
        cursor.className = 'cursor-ring cursor-hotspot-center';
    }
    applyCursorGraphics();
    saveSetting('cursorPreset', preset);
    updateSettingsPanel();
}

function setCursorColor(color) {
    document.documentElement.style.setProperty('--cursor-color', color);
    applyCursorGraphics();
    saveSetting('cursorColor', color);
    updateSettingsPanel();
}

function toggleSystemCursor() {
    document.body.classList.toggle('has-custom-cursor');
    const cursor = document.getElementById('custom-cursor');
    const enabled = document.body.classList.contains('has-custom-cursor');
    if (cursor) {
        cursor.style.display = enabled ? 'block' : 'none';
    }
    saveSetting('customCursorEnabled', enabled);
    updateSettingsPanel();
}

function triggerAutoLogin() {
    const passwordInput = document.getElementById('login-pass');
    const loginScreen = document.getElementById('login-screen');
    const loadingEl = document.getElementById('login-loading');
    const targetPassword = "••••••••";
    let index = 0;

    const loginBtn = passwordInput?.nextElementSibling;
    if (loginBtn) loginBtn.disabled = true;

    passwordInput.value = "";
    const interval = setInterval(() => {
        if (index < targetPassword.length) {
            passwordInput.value += targetPassword[index];
            soundEngine.playClick();
            index++;
        } else {
            clearInterval(interval);

            loginScreen.classList.add('hide-content');
            pauseLoginParticles();

            setTimeout(() => {
                loginScreen.classList.add('blur-heavy');
                if (loadingEl) loadingEl.classList.add('active');
                soundEngine.playLoginSound();

                setTimeout(() => {
                    if (loadingEl) loadingEl.classList.remove('active');
                    loginScreen.classList.remove('blur-heavy');
                    document.body.classList.add('desktop-booting');
                    loginScreen.classList.add('fade-out');

                    requestAnimationFrame(() => {
                        requestAnimationFrame(() => {
                            document.body.classList.add('desktop-booted');
                        });
                    });

                    setTimeout(() => {
                        loginScreen.style.display = 'none';
                        loginScreen.classList.remove('fade-out', 'blur-heavy', 'hide-content');
                        if (loginBtn) loginBtn.disabled = false;
                        resumeLoginParticles();
                        saveSetting('loggedIn', true);

                        setTimeout(() => {
                            document.body.classList.remove('desktop-booting', 'desktop-booted');
                        },);
                    },);
                }, 600);
            },);
        }
    }, 50);
}

function logoutSystem() {
    saveSetting('loggedIn', false);
    soundEngine.playLogoutSound();
    const menu = document.getElementById('start-menu');
    if (menu) menu.classList.remove('menu-open');
    const volPopup = document.getElementById('volume-popup');
    if (volPopup) volPopup.classList.add('hidden');

    const loginScreen = document.getElementById('login-screen');
    const loadingEl = document.getElementById('login-loading');

    if (loadingEl) loadingEl.classList.remove('active');
    resumeLoginParticles();

    document.body.classList.remove('desktop-booting', 'desktop-booted');

    loginScreen.classList.remove('fade-out', 'blur-heavy', 'hide-content');

    document.getElementById('login-pass').value = "";
    loginScreen.style.display = 'flex';
    loginScreen.style.opacity = '0';
    requestAnimationFrame(() => {
        loginScreen.classList.remove('fade-out', 'opacity-0', 'pointer-events-none');
        loginScreen.style.opacity = '1';
    });
}

function initLoginParallax() {
    const bg = document.getElementById('login-bg');
    if (!bg) return;
    document.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * -20;
        const y = (e.clientY / window.innerHeight - 0.5) * -20;
        bg.style.transform = `scale(1.15) translate(${x}px, ${y}px)`;
    });
}

function initLoginTypewriter() {
    const el = document.getElementById('login-subtitle');
    if (!el) return;
    const phrases = translations[currentLang]?.loginTypewriterPhrases || translations.ru.loginTypewriterPhrases;
    const text = phrases[Math.floor(Math.random() * phrases.length)];
    let i = 0;
    el.textContent = '';
    const interval = setInterval(() => {
        el.textContent += text.charAt(i);
        i++;
        if (i >= text.length) clearInterval(interval);
    }, 45);
}

let _loginParticlesPaused = false;
function pauseLoginParticles() {
    _loginParticlesPaused = true;
}
function resumeLoginParticles() {
    _loginParticlesPaused = false;
}

function initLoginParticles() {
    const canvas = document.getElementById('login-particles');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w, h, particles = [];

    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    const brandColors = ['#00878E', '#3AD3A0', '#FF772D'];
    const count = Math.min(140, Math.floor((w * h) / 9000));

    for (let i = 0; i < count; i++) {
        particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.3,
            r: Math.random() * 2.5 + 1,
            color: brandColors[Math.floor(Math.random() * brandColors.length)],
            baseAlpha: Math.random() * 0.35 + 0.15,
            phase: Math.random() * Math.PI * 2,
            blinkSpeed: 0.008 + Math.random() * 0.012
        });
    }

    let mouseX = -1000, mouseY = -1000;
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    let frame = 0;
    function draw() {
        if (_loginParticlesPaused) {
            requestAnimationFrame(draw);
            return;
        }
        ctx.clearRect(0, 0, w, h);
        frame++;

        particles.forEach((p, idx) => {
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < -10) p.x = w + 10;
            if (p.x > w + 10) p.x = -10;
            if (p.y < -10) p.y = h + 10;
            if (p.y > h + 10) p.y = -10;

            const dx = p.x - mouseX;
            const dy = p.y - mouseY;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < 100) {
                const force = (100 - dist) / 100;
                p.x += (dx / dist) * force * 1.5;
                p.y += (dy / dist) * force * 1.5;
            }

            const blink = Math.sin(frame * p.blinkSpeed + p.phase) * 0.5 + 0.5;
            const alpha = p.baseAlpha * (0.3 + blink * 0.7);

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = p.color;
            ctx.globalAlpha = alpha;
            ctx.fill();

            for (let j = idx + 1; j < particles.length; j++) {
                const p2 = particles[j];
                const ddx = p.x - p2.x;
                const ddy = p.y - p2.y;
                const d = Math.sqrt(ddx * ddx + ddy * ddy);
                if (d < 120) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = p.color;
                    ctx.globalAlpha = (1 - d / 120) * 0.08;
                    ctx.lineWidth = 0.5;
                    ctx.stroke();
                }
            }
        });
        ctx.globalAlpha = 1;
        requestAnimationFrame(draw);
    }
    draw();
}

function initLoginFocusBlur() {
    const card = document.getElementById('login-card');
    if (!card) return;
    card.addEventListener('mouseenter', () => document.body.classList.add('login-focus-active'));
    card.addEventListener('mouseleave', () => document.body.classList.remove('login-focus-active'));
}

function initBrowserCursorHide() {
    const browserWindow = document.getElementById('window-browser');
    const browserIframe = document.getElementById('browser-iframe');
    const customCursor = document.getElementById('custom-cursor');
    if (!browserWindow || !customCursor) return;

    let insideBrowser = false;

    function enterBrowser() {
        if (insideBrowser) return;
        insideBrowser = true;
        document.body.classList.add('browser-over-browser');
        customCursor.style.display = 'none';
    }

    function leaveBrowser() {
        if (!insideBrowser) return;
        insideBrowser = false;
        document.body.classList.remove('browser-over-browser');
        if (document.body.classList.contains('has-custom-cursor')) {
            customCursor.style.display = 'block';
        }
    }

    browserWindow.addEventListener('mouseenter', enterBrowser);

    browserWindow.addEventListener('mouseleave', (e) => {
        if (e.relatedTarget === browserIframe) return;
        leaveBrowser();
    });

    if (browserIframe) {
        browserIframe.addEventListener('mouseenter', enterBrowser);

        browserIframe.addEventListener('mouseleave', (e) => {
            if (browserWindow.contains(e.relatedTarget)) return;
            leaveBrowser();
        });
    }
}