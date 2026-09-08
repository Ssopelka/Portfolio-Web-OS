/**
 * config.js
 * Глобальные константы Web OS (z-index окон, минимальные размеры окна),
 * а также единый слой сохранения настроек в localStorage.
 */

let topZIndex = 100;

const MIN_WIDTH = 440
const MIN_HEIGHT = 420;

const SETTINGS_STORAGE_KEY = 'webos-settings';

function loadSettings() {
    try {
        const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
    } catch (e) {
        return {};
    }
}

function saveSetting(key, value) {
    try {
        const settings = loadSettings();
        settings[key] = value;
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {
    }
}

function getSetting(key, fallback) {
    const settings = loadSettings();
    return (key in settings) ? settings[key] : fallback;
}
