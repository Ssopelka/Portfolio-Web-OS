/**
 * i18n.js
 * Словари переводов RU/EN и переключение языка интерфейса.
 */

let currentLang = 'ru';

const translations = {
    ru: {
        taskbarStart: 'Пуск',
        loginSubtitle: 'Система готова • Издание 2026',
        loginPrompt: 'Чтобы начать, нажмите на кнопку входа',
        loginTip: 'Нажмите кнопку для авто-входа',
        loginStatus: 'Система запущена',
        loginLoading: 'Вход в систему...',
        loginLoadingSub: 'Инициализация рабочего стола',
        loginTypewriterPhrases: [
            'Система готова • Издание 2026',
            'Сборка 2026.7.29 • Стабильная',
            'Open for Work • Fullstack',
            'Санкт-Петербург • UTC+3'
        ],
        userName: 'Ямбулатов Никита',
        userRole: 'Fullstack Web Developer',

        iconProjects: 'Мои Работы',
        iconAbout: 'О себе',
        iconSettings: 'Настройки',
        iconTerminal: 'Терминал',
        iconContact: 'Контакты',
        iconBrowser: 'Браузер',
        iconTetris: 'Тетрис',
        iconMines: 'Сапёр',
        iconSnake: 'Змейка',
        tbCtxRestore: 'Развернуть',
        tbCtxMinimize: 'Свернуть',
        tbCtxMaximize: 'На весь экран',
        tbCtxClose: 'Закрыть',

        titleProjects: 'Мои Работы — Проводник',
        projCount: '1 проект',
        p1Desc: 'Платформа для автопарка с возможностью аренды автомобилей.',
        p2Desc: '',
        txtScreen: 'Скриншот',

        projStatus: 'Двойной щелчок — открыть в браузере',
        projAddBtn: 'Добавить проект',
        projAddTitle: 'Новый проект',
        projNamePlaceholder: 'Название проекта',
        projUrlPlaceholder: 'URL сайта',
        projTypeRuPlaceholder: 'Тип (RU)',
        projTypeEnPlaceholder: 'Тип (EN)',
        projStackPlaceholder: 'Стек технологий',
        projCancel: 'Отмена',
        projSave: 'Добавить',

        titleAbout: 'О себе — Блокнот',
        aboutGreeting: '👋 Привет! Я Ямбулатов Никита',
        aboutText: 'Fullstack веб-разработчик, создающий современные интерактивные веб-приложения с упором на высокую производительность, чистую архитектуру и продуманный UX.',
        aboutSummaryTitle: '// Краткая сводка:',
        aboutExperience: '• Опыт: 2+ года в Web-разработке',
        aboutStack: '• Основной стек: React, Node.js, JavaScript, Tailwind CSS',
        aboutBackend: '• Backend & БД: Express, REST API, MongoDB/PostgreSQL',
        aboutTools: '• Инструменты: Git, Docker, Vite, Linux/Bash',
        aboutLocation: '• Локация: Санкт-Петербург / Удаленно',

        titleSettings: 'Панель управления — Настройки',
        wallpaperTitle: 'Обои рабочего стола',
        cursorTitle: 'Настройки курсора',
        cursorPresets: 'Пресеты курсора:',
        cursorColor: 'Цветовой акцент курсора:',
        sysCursor: 'Использовать системный курсор:',
        themeTitle: 'Визуальная тема OS',
        themeXpSub: 'Светлая тема',
        themeDarkSub: 'Тёмная тема',
        themeMinSub: 'Строгий минимализм',

        titleTerminal: 'Терминал — bash',
        termWelcome: "// Portfolio Web OS Shell v2.6. Введите 'help' для списка команд.",

        titleContact: 'Связаться со мной',
        contactHeading: 'Контакты для связи',
        contactSub: 'Вы можете написать мне напрямую или перейти в соцсети:',

        smProjects: 'Мои Работы',
        smProjectsSub: 'Портфолио проектов',
        smAbout: 'О себе',
        smAboutSub: 'Блокнот с описанием',
        smTerminal: 'Терминал',
        smTerminalSub: 'Командная строка',
        smContact: 'Контакты',
        smContactSub: 'Обратная связь',
        smBrowser: 'Браузер',
        smBrowserSub: 'Веб-браузер',
        smTetris: 'Тетрис',
        smTetrisSub: 'Игра',
        smMines: 'Сапёр',
        smMinesSub: 'Игра',
        smSnake: 'Змейка',
        smSnakeSub: 'Игра',
        smControlPanel: 'Панель управления',
        smControlPanelSub: 'Обои и настройки OS',
        smLogout: 'Выйти из системы',

        volPopupTitle: 'Громкость'
    },
    en: {
        taskbarStart: 'Start',
        loginSubtitle: 'System Ready • 2026 Edition',
        loginPrompt: 'Press the enter button to start',
        loginTip: 'Click the button to auto-login',
        loginStatus: 'The system has been launched',
        loginLoading: 'Signing in...',
        loginLoadingSub: 'Initializing desktop',
        loginTypewriterPhrases: [
            'System Ready • 2026 Edition',
            'Build 2026.7.29 • Stable',
            'Open for Work • Fullstack',
            'St. Petersburg • UTC+3'
        ],
        userName: 'Nikita Yambulatov',
        userRole: 'Fullstack Web Developer',

        iconProjects: 'My Projects',
        iconAbout: 'About Me',
        iconSettings: 'Control Panel',
        iconTerminal: 'Terminal',
        iconContact: 'Contact',
        iconBrowser: 'Browser',
        iconTetris: 'Tetris',
        iconMines: 'Minesweeper',
        iconSnake: 'Snake',
        tbCtxRestore: 'Restore',
        tbCtxMinimize: 'Minimize',
        tbCtxMaximize: 'Maximize',
        tbCtxClose: 'Close',

        titleProjects: 'My Projects — Explorer',
        projCount: '1 project',
        p1Desc: 'Fleet management platform with car rental capabilities.',
        p2Desc: '',
        txtScreen: 'Screenshot',

        projStatus: 'Double-click to open in browser',
        projAddBtn: 'Add Project',
        projAddTitle: 'New Project',
        projNamePlaceholder: 'Project name',
        projUrlPlaceholder: 'Website URL',
        projTypeRuPlaceholder: 'Type (RU)',
        projTypeEnPlaceholder: 'Type (EN)',
        projStackPlaceholder: 'Tech stack',
        projCancel: 'Cancel',
        projSave: 'Add',

        titleAbout: 'About Me — Notepad',
        aboutGreeting: "👋 Hi! I'm Nikita Yambulatov",
        aboutText: 'Fullstack web developer crafting modern interactive applications focused on performance, clean architecture, and delightful UX.',
        aboutSummaryTitle: '// Quick Summary:',
        aboutExperience: '• Experience: 2+ years in web development',
        aboutStack: '• Main Stack: React, Node.js, JavaScript, Tailwind CSS',
        aboutBackend: '• Backend & DB: Express, REST API, MongoDB/PostgreSQL',
        aboutTools: '• Developer Tools: Git, Docker, Vite, Linux/Bash',
        aboutLocation: '• Location: St. Petersburg / Remote',

        titleSettings: 'Control Panel — Settings',
        wallpaperTitle: 'Desktop Wallpapers',
        cursorTitle: 'Cursor Settings',
        cursorPresets: 'Cursor Presets:',
        cursorColor: 'Cursor Accent Color:',
        sysCursor: 'Use Native System Cursor:',
        themeTitle: 'OS Visual Theme',
        themeXpSub: 'Light theme',
        themeDarkSub: 'Dark theme',
        themeMinSub: 'Strict minimalism',

        titleTerminal: 'Terminal — bash',
        termWelcome: "// Portfolio Web OS Shell v2.6. Type 'help' for command list.",

        titleContact: 'Get in Touch',
        contactHeading: 'Contact Channels',
        contactSub: 'Feel free to reach out directly or check my social channels:',

        smProjects: 'My Projects',
        smProjectsSub: 'Project portfolio',
        smAbout: 'About Me',
        smAboutSub: 'Biography & Stack',
        smTerminal: 'Terminal',
        smTerminalSub: 'Command Line',
        smContact: 'Contact',
        smContactSub: 'Get in touch',
        smBrowser: 'Browser',
        smBrowserSub: 'Web browser',
        smTetris: 'Tetris',
        smTetrisSub: 'Game',
        smMines: 'Minesweeper',
        smMinesSub: 'Game',
        smSnake: 'Snake',
        smSnakeSub: 'Game',
        smControlPanel: 'Control Panel',
        smControlPanelSub: 'Wallpapers & OS settings',
        smLogout: 'Log Out',

        volPopupTitle: 'Volume'
    }
};

function toggleLanguage() {
    currentLang = currentLang === 'ru' ? 'en' : 'ru';
    applyLanguage(currentLang);
    saveSetting('lang', currentLang);
}

function applyLanguage(lang) {
    const dict = translations[lang];
    const langBtn = document.getElementById('lang-switcher');
    if (langBtn) langBtn.innerText = lang.toUpperCase();

    setText('taskbar-start', dict.taskbarStart);
    setText('login-subtitle', dict.loginSubtitle);
    setText('login-prompt', dict.loginPrompt);
    setText('login-status', dict.loginStatus);
    setText('login-loading-text', dict.loginLoading);
    setText('login-loading-sub', dict.loginLoadingSub);
    setText('user-name', dict.userName);
    setText('user-role', dict.userRole);
    setText('sm-user-name', dict.userName);
    setText('sm-user-role', dict.userRole);

    setText('icon-projects', dict.iconProjects);
    setText('icon-about', dict.iconAbout);
    setText('icon-settings', dict.iconSettings);
    setText('icon-terminal', dict.iconTerminal);
    setText('icon-contact', dict.iconContact);
    setText('icon-browser', dict.iconBrowser);
    setText('icon-tetris', dict.iconTetris);
    setText('icon-mines', dict.iconMines);
    setText('icon-snake', dict.iconSnake);
    setText('title-tetris', dict.iconTetris);
    setText('title-mines', dict.iconMines);
    setText('title-snake', dict.iconSnake);
    setText('tb-ctx-restore', dict.tbCtxRestore);
    setText('tb-ctx-minimize', dict.tbCtxMinimize);
    setText('tb-ctx-maximize', dict.tbCtxMaximize);
    setText('tb-ctx-close', dict.tbCtxClose);

    setText('title-projects', dict.titleProjects);
    setText('proj-count', dict.projCount);
    setText('p1-desc', dict.p1Desc);
    setText('p2-desc', dict.p2Desc);
    document.querySelectorAll('.txt-screen').forEach(el => el.innerText = dict.txtScreen);

    setText('title-about', dict.titleAbout);
    setText('about-greeting', dict.aboutGreeting);
    setText('about-text', dict.aboutText);
    setText('about-summary-title', dict.aboutSummaryTitle);
    setText('about-experience', dict.aboutExperience);
    setText('about-stack', dict.aboutStack);
    setText('about-backend', dict.aboutBackend);
    setText('about-tools', dict.aboutTools);
    setText('about-location', dict.aboutLocation);

    setText('title-settings', dict.titleSettings);
    setText('settings-wallpaper-title', dict.wallpaperTitle);
    setText('settings-cursor-title', dict.cursorTitle);
    setText('settings-cursor-presets', dict.cursorPresets);
    setText('settings-cursor-color', dict.cursorColor);
    setText('settings-sys-cursor', dict.sysCursor);
    setText('settings-theme-title', dict.themeTitle);
    setText('theme-xp-sub', dict.themeXpSub);
    setText('theme-dark-sub', dict.themeDarkSub);
    setText('theme-min-sub', dict.themeMinSub);

    setText('proj-status', dict.projStatus);

    setText('title-terminal', dict.titleTerminal);
    setText('term-welcome', dict.termWelcome);

    setText('title-contact', dict.titleContact);
    setText('contact-heading', dict.contactHeading);
    setText('contact-sub', dict.contactSub);

    setText('sm-projects', dict.smProjects);
    setText('sm-projects-sub', dict.smProjectsSub);
    setText('sm-about', dict.smAbout);
    setText('sm-about-sub', dict.smAboutSub);
    setText('sm-terminal', dict.smTerminal);
    setText('sm-terminal-sub', dict.smTerminalSub);
    setText('sm-contact', dict.smContact);
    setText('sm-contact-sub', dict.smContactSub);
    setText('sm-browser', dict.smBrowser);
    setText('sm-browser-sub', dict.smBrowserSub);
    setText('sm-tetris', dict.smTetris);
    setText('sm-tetris-sub', dict.smTetrisSub);
    setText('sm-mines', dict.smMines);
    setText('sm-mines-sub', dict.smMinesSub);
    setText('sm-snake', dict.smSnake);
    setText('sm-snake-sub', dict.smSnakeSub);
    setText('sm-logout', dict.smLogout);

    setText('vol-popup-title', dict.volPopupTitle);
    if (typeof renderProjectsList === 'function') renderProjectsList();
}

function setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.innerText = text;
}

