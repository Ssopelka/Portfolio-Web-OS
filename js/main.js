/**
 * main.js
 * Точка входа: связывает модули между собой и запускает инициализацию
 * после полной загрузки страницы. Должен подключаться последним.
 */

const _origOpenWindow = openWindow;
openWindow = function (id) {
    _origOpenWindow(id);
    if (id === 'window-tetris') setTimeout(() => startTetris(), 50);
    if (id === 'window-mines') setTimeout(() => initMinesweeper(), 50);
    if (id === 'window-snake') setTimeout(() => { startSnake(); pauseSnake(); }, 50);
};

window.onload = function () {
    const savedTheme = getSetting('theme', 'dark');
    const savedWallpaper = getSetting('wallpaper', 'minimal');
    const savedCursorPreset = getSetting('cursorPreset', 'xp');
    const savedCursorColor = getSetting('cursorColor', null);
    const savedCustomCursorEnabled = getSetting('customCursorEnabled', true);
    const savedIconSize = getSetting('iconSize', 'medium');
    const savedLang = getSetting('lang', 'ru');
    const savedVolume = getSetting('volume', 80);

    setTheme(savedTheme);
    changeWallpaper(savedWallpaper);
    if (savedCursorColor) {
        document.documentElement.style.setProperty('--cursor-color', savedCursorColor);
    }
    setCursorPreset(savedCursorPreset);

    initCustomCursor();
    if (!savedCustomCursorEnabled) {
        toggleSystemCursor();
    }

    initDesktopIcons();
    setDesktopIconSize(savedIconSize);
    initContextMenu();
    initWindowDragging();
    initMultiDirectionalResize();
    initDesktopSelection();
    initClock();
    initTerminal();
    updateTaskbarTabs();

    currentLang = savedLang;
    applyLanguage(currentLang);
    renderProjectsList();

    const volumeSlider = document.getElementById('volume-slider');
    if (volumeSlider) volumeSlider.value = savedVolume;
    setSystemVolume(savedVolume);
    const isLoggedIn = getSetting('loggedIn', false);
    if (isLoggedIn) {
        const loginScreen = document.getElementById('login-screen');
        if (loginScreen) {
            loginScreen.style.display = 'none';
            loginScreen.classList.remove('fade-out', 'blur-heavy', 'hide-content');
        }

        document.body.classList.add('desktop-booting');
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                document.body.classList.add('desktop-booted');
            });
        });

        setTimeout(() => {
            document.body.classList.remove('desktop-booting', 'desktop-booted');
        }, 1200);
    } else {
        initLoginParallax();
        initLoginTypewriter();
        initLoginParticles();
        initLoginFocusBlur();
    }
    initProjects();
    initBrowserCursorHide();
    updateSettingsPanel();
};

