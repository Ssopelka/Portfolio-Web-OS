/**
 * themes.js
 * Переключение тем оформления и обоев рабочего стола.
 */

function setTheme(themeName) {
    document.documentElement.setAttribute('data-theme', themeName);
    const accent = getComputedStyle(document.documentElement).getPropertyValue('--cursor-default-accent').trim();
    const current = getComputedStyle(document.documentElement).getPropertyValue('--cursor-color').trim();
    if (!current || current === '' || ['#00f0ff', '#ff0055', '#ffaa00', '#10b981', '#0058ee', '#38bdf8', '#a1a1aa'].includes(current)) {
        document.documentElement.style.setProperty('--cursor-color', accent || '#0058ee');
    }
    applyCursorGraphics();
    saveSetting('theme', themeName);
    updateSettingsPanel();
}

function changeWallpaper(type) {
    const root = document.documentElement;
    const wallpapers = {
        summer_tree: '../assets/wallpapers/summer_tree.jpg',
        city: '../assets/wallpapers/cyber_city.jpg',
        minimal: '../assets/wallpapers/minimal_dark.jpg'
    };
    if (wallpapers[type]) {
        root.style.setProperty('--bg-wallpaper', `url('${wallpapers[type]}')`);
    } else {
        root.style.setProperty('--bg-wallpaper', type);
    }
    saveSetting('wallpaper', type);
    updateSettingsPanel();
}

