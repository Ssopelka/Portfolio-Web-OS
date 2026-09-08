/**
 * browser-app.js
 * Логика приложения «Браузер» (окно с iframe): история, навигация,
 * адресная строка, детектирование сайтов, запрещающих встраивание.
 *
 * ВАЖНО: этот модуль намеренно НЕ обходит X-Frame-Options / CSP
 * frame-ancestors.
 */

const browserHistory = [];
let browserHistoryIndex = -1;
let browserLoadWatchdog = null;
let browserExpectingBlank = false;

const BROWSER_FRAME_BLOCKED_DOMAINS = [
    'google.com', 'youtube.com', 'facebook.com', 'instagram.com',
    'twitter.com', 'x.com', 'linkedin.com', 'github.com',
    'amazon.com', 'netflix.com', 'apple.com', 'microsoft.com',
    'reddit.com', 'tiktok.com', 'yandex.ru', 'vk.com',
    'whatsapp.com', 'telegram.org', 'paypal.com', 'chatgpt.com',
    'openai.com', 'anthropic.com', 'claude.ai'
];

function getBrowserHomeSrcdoc() {
    return `<!DOCTYPE html><html><head><meta charset="utf-8">
    <link rel="stylesheet" href="css/themes.css">
    <style>
        html,body{margin:0;height:100%;background:var(--win-body-bg,#101826);color:var(--text-main,#f1f5f9);font-family:Tahoma,sans-serif;}
        .home-wrap{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;gap:1rem;}
        .home-icon{width:64px;height:64px;border-radius:16px;background:linear-gradient(135deg,var(--accent,#3AD3A0),var(--accent-2,#00878E));display:flex;align-items:center;justify-content:center;font-size:28px;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,0.3);}
        .home-title{font-size:1.25rem;font-weight:bold;}
        .home-sub{font-size:0.85rem;opacity:0.6;}
    </style>
    </head><body>
    <div class="home-wrap">
    </div>
    </body></html>`;
}

function getHostname(url) {
    try { return new URL(url).hostname.replace(/^www\./, ''); }
    catch (e) { return ''; }
}

function isKnownFrameBlocked(url) {
    const host = getHostname(url);
    if (!host) return false;
    return BROWSER_FRAME_BLOCKED_DOMAINS.some(d => host === d || host.endsWith('.' + d));
}

function normalizeUrl(raw) {
    let url = (raw || '').trim();
    if (!url) return null;
    if (!/^https?:\/\//i.test(url) && !url.includes('.') && !url.startsWith('about:')) {
        url = 'https://www.google.com/search?q=' + encodeURIComponent(url);
    } else if (!/^https?:\/\//i.test(url) && !url.startsWith('about:')) {
        url = 'https://' + url;
    }
    return url;
}

function getCurrentBrowserUrl() {
    return browserHistory[browserHistoryIndex] || document.getElementById('browser-url-input')?.value || '';
}

function showBrowserFallback(show, reason) {
    const el = document.getElementById('browser-fallback');
    if (!el) return;
    const title = document.getElementById('browser-fallback-title');
    const sub = document.getElementById('browser-fallback-sub');
    if (show && reason === 'known' && title && sub) {
        title.innerText = 'Сайт запрещает встраивание';
        sub.innerText = 'Этот сайт отправляет заголовок X-Frame-Options/CSP, который явно запрещает показ во встроенном окне. Откройте страницу в новой вкладке.';
    } else if (show && title && sub) {
        title.innerText = 'Не удалось загрузить во встроенном окне';
        sub.innerText = 'Возможно, сайт запрещает встраивание в iframe. Попробуйте открыть его в новой вкладке.';
    }
    if (show) { el.classList.remove('hidden'); el.classList.add('flex'); }
    else { el.classList.add('hidden'); el.classList.remove('flex'); }
}

function updateBrowserUI(url) {
    const input = document.getElementById('browser-url-input');
    if (input) input.value = (url === 'about:home') ? '' : (url || '');
    const lock = document.getElementById('browser-lock-icon');
    if (lock) {
        const isSecure = (url || '').startsWith('https://');
        lock.className = isSecure
            ? 'fa-solid fa-lock text-emerald-600 text-[10px] shrink-0'
            : 'fa-solid fa-unlock text-amber-500 text-[10px] shrink-0';
    }
    const backBtn = document.getElementById('btn-browser-back');
    const fwdBtn = document.getElementById('btn-browser-forward');
    if (backBtn) backBtn.disabled = browserHistoryIndex <= 0;
    if (fwdBtn) fwdBtn.disabled = browserHistoryIndex >= browserHistory.length - 1;
}

function clearBrowserWatchdog() {
    if (browserLoadWatchdog) {
        clearTimeout(browserLoadWatchdog);
        browserLoadWatchdog = null;
    }
}

function loadBrowserUrl(url, pushHistory = true) {
    const iframe = document.getElementById('browser-iframe');
    if (!iframe || !url) return;
    clearBrowserWatchdog();
    showBrowserFallback(false);

    if (pushHistory) {
        browserHistory.splice(browserHistoryIndex + 1);
        browserHistory.push(url);
        browserHistoryIndex = browserHistory.length - 1;
    }
    updateBrowserUI(url);

    if (url === 'about:home') {
        browserExpectingBlank = true;
        iframe.removeAttribute('src');
        iframe.srcdoc = getBrowserHomeSrcdoc();
        return;
    }

    iframe.removeAttribute('srcdoc');

    if (isKnownFrameBlocked(url)) {
        browserExpectingBlank = true;
        iframe.src = 'about:blank';
        showBrowserFallback(true, 'known');
        return;
    }

    browserExpectingBlank = false;
    iframe.src = url;

    browserLoadWatchdog = setTimeout(() => {
        showBrowserFallback(true, 'timeout');
    }, 6000);
}

function browserIframeLoaded() {
    clearBrowserWatchdog();

    if (browserExpectingBlank) {
        browserExpectingBlank = false;
        return;
    }

    const iframe = document.getElementById('browser-iframe');
    if (!iframe) return;

    setTimeout(() => {
        try {
            const href = iframe.contentWindow.location.href;
            if (href === 'about:blank' || href === '') {
                showBrowserFallback(true, 'timeout');
            }
        } catch (e) {
        }
    }, 150);
}

function openBrowser(url) {
    const normalized = url ? (normalizeUrl(url) || 'about:home') : 'about:home';
    browserHistory.length = 0;
    browserHistoryIndex = -1;
    loadBrowserUrl(normalized, true);
    openWindow('window-browser');
}

function browserNavigate(e) {
    if (e) e.preventDefault();
    const input = document.getElementById('browser-url-input');
    const url = normalizeUrl(input?.value);
    if (url) loadBrowserUrl(url, true);
}

function browserNavigateFromBtn() { browserNavigate(null); }

function browserBack() {
    if (browserHistoryIndex > 0) {
        browserHistoryIndex--;
        loadBrowserUrl(browserHistory[browserHistoryIndex], false);
    }
}

function browserForward() {
    if (browserHistoryIndex < browserHistory.length - 1) {
        browserHistoryIndex++;
        loadBrowserUrl(browserHistory[browserHistoryIndex], false);
    }
}

function browserReload() {
    const iframe = document.getElementById('browser-iframe');
    const current = getCurrentBrowserUrl();
    if (!iframe || !current) return;
    loadBrowserUrl(current, false);
}

function browserHome() {
    loadBrowserUrl('about:home', true);
}

function browserOpenExternal() {
    const url = getCurrentBrowserUrl();
    if (url && !url.startsWith('about:')) {
        window.open(url, '_blank', 'noopener,noreferrer');
    }
}

function selectExplorerRow(el) {
    document.querySelectorAll('.explorer-row').forEach(r => r.classList.remove('bg-blue-500/25'));
    if (el) el.classList.add('bg-blue-500/25');
}

