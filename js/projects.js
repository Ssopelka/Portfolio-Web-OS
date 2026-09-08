/**
 * projects.js
 * Модуль проектов. Данные хранятся в коде — добавлять/редактировать только здесь.
 * Поддерживает локализацию (RU/EN).
 */

const PROJECTS_DATA = [
    {
        id: 'autopark',
        name: 'Autopark SPb',
        url: 'https://autoparkspb.ru/',
        type: { ru: 'Веб-сайт', en: 'Website' },
        stack: 'React / Node.js',
        icon: 'fa-solid fa-truck',
        iconColor: 'text-sky-700'
    },
    {
        id: 'candor',
        name: 'Candor',
        url: 'https://ssopelka.github.io/Candor/',
        type: { ru: 'Веб-сайт', en: 'Website' },
        stack: 'HTML / CSS / JS',
        icon: 'fa-cake-candles',
        iconColor: 'text-orange-300'
    }
];

function getProjectType(project) {
    const lang = (typeof currentLang !== 'undefined') ? currentLang : 'ru';
    return project.type[lang] || project.type['ru'];
}

function getProjectCountLabel(count, lang) {
    if (lang === 'ru') {
        const last = count % 10;
        const lastTwo = count % 100;
        if (lastTwo >= 11 && lastTwo <= 19) return count + ' проектов';
        if (last === 1) return count + ' проект';
        if (last >= 2 && last <= 4) return count + ' проекта';
        return count + ' проектов';
    }
    return count + (count === 1 ? ' project' : ' projects');
}

function renderProjectsList() {
    const listEl = document.getElementById('projects-list');
    const countEl = document.getElementById('proj-count');
    const statusEl = document.getElementById('proj-status');
    if (!listEl) return;

    const lang = (typeof currentLang !== 'undefined') ? currentLang : 'ru';

    let html = '';
    PROJECTS_DATA.forEach(p => {
        html += `
        <div class="explorer-row flex items-center px-2 py-1.5 border-b border-slate-200/40 hover:bg-blue-500/15 cursor-pointer transition group"
            ondblclick="openBrowser('${p.url}')" onclick="selectExplorerRow(this)">
            <div class="w-8 shrink-0 flex items-center justify-center"><i class="fa-solid ${p.icon} ${p.iconColor}"></i></div>
            <div class="flex-1 min-w-0 font-medium truncate">${p.name}</div>
            <div class="w-24 shrink-0 hidden sm:block text-slate-500">${getProjectType(p)}</div>
            <div class="w-28 shrink-0 hidden md:block text-slate-500 truncate">${p.stack}</div>
            <div class="w-8 shrink-0 flex justify-center opacity-0 group-hover:opacity-100 transition">
                <button onclick="event.stopPropagation(); openBrowser('${p.url}')"
                    class="text-blue-600 hover:text-blue-800" title="Открыть"><i
                        class="fa-solid fa-arrow-up-right-from-square text-[10px]"></i></button>
            </div>
        </div>`;
    });

    listEl.innerHTML = html;

    if (countEl) {
        countEl.innerText = getProjectCountLabel(PROJECTS_DATA.length, lang);
    }

    if (statusEl) {
        statusEl.innerText = lang === 'ru'
            ? 'Двойной щелчок — открыть в браузере'
            : 'Double-click to open in browser';
    }
}

function initProjects() {
    renderProjectsList();
}