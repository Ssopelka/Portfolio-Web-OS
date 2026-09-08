/**
 * window-manager.js
 * Движок окон: фокус/открытие/закрытие/сворачивание/разворачивание,
 * перетаскивание и Aero Snap, ресайз окон, выделение иконок на рабочем
 * столе, стартовое меню и вкладки в таскбаре.
 */

function focusWindow(id) {
    const win = document.getElementById(id);
    if (win) {
        topZIndex++;
        win.style.zIndex = topZIndex;
        document.querySelectorAll('.os-window').forEach(w => w.classList.remove('active-window'));
        win.classList.add('active-window');
        updateTaskbarTabs();
    }
}

function centerWindow(win) {
    const taskbarHeight = 40;
    const w = win.offsetWidth || parseInt(win.style.width, 10) || 400;
    const h = win.offsetHeight || parseInt(win.style.height, 10) || 300;
    const left = Math.max(8, Math.round((window.innerWidth - w) / 2));
    const top = Math.max(8, Math.round((window.innerHeight - taskbarHeight - h) / 2));
    win.style.left = `${left}px`;
    win.style.top = `${top}px`;
}

function openWindow(id) {
    const win = document.getElementById(id);
    if (win) {
        const wasClosed = !win.classList.contains('window-open') && !win.classList.contains('minimized');
        soundEngine.playWindowOpen();
        win.classList.remove('minimized');
        win.classList.add('window-open');
        if (wasClosed && !win.classList.contains('maximized') && !win.classList.contains('snap-left') && !win.classList.contains('snap-right')) {
            centerWindow(win);
        }
        focusWindow(id);
    }
}

function closeWindow(id) {
    const win = document.getElementById(id);
    if (win) {
        soundEngine.playWindowClose();
        shatterWindow(win);
        win.classList.remove('window-open', 'active-window', 'maximized', 'minimized', 'snap-left', 'snap-right');
        updateTaskbarTabs();
    }
}

function shatterWindow(win) {
    if (!win) return;
    const rect = win.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 20) return;

    const sourceClone = win.cloneNode(true);

    sourceClone.removeAttribute('id');
    sourceClone.classList.remove('os-window', 'window-open', 'active-window', 'maximized', 'minimized', 'snap-left', 'snap-right');
    sourceClone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'));

    const liveCanvases = win.querySelectorAll('canvas');
    const cloneCanvases = sourceClone.querySelectorAll('canvas');
    liveCanvases.forEach((liveCanvas, i) => {
        const cloneCanvas = cloneCanvases[i];
        if (!cloneCanvas) return;
        let dataUrl = null;
        try { dataUrl = liveCanvas.toDataURL(); } catch (e) { /* tainted canvas, skip */ }
        const img = document.createElement('img');
        img.src = dataUrl || '';
        img.style.width = `${liveCanvas.offsetWidth || liveCanvas.width}px`;
        img.style.height = `${liveCanvas.offsetHeight || liveCanvas.height}px`;
        img.style.display = 'block';
        cloneCanvas.replaceWith(img);
    });

    sourceClone.querySelectorAll('iframe').forEach(f => {
        const placeholder = document.createElement('div');
        placeholder.className = 'home-wrap';
        placeholder.style.cssText = 'display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;height:100%;gap:1rem;background:var(--win-body-bg,#101826);color:var(--text-main,#f1f5f9);';
        f.replaceWith(placeholder);
    });

    sourceClone.style.pointerEvents = 'none';
    sourceClone.style.margin = '0';
    sourceClone.style.position = 'absolute';
    sourceClone.style.transform = 'none';
    sourceClone.style.transition = 'none';
    sourceClone.style.width = `${rect.width}px`;
    sourceClone.style.height = `${rect.height}px`;

    const cols = Math.max(4, Math.min(7, Math.round(rect.width / 120)));
    const rows = Math.max(3, Math.min(5, Math.round(rect.height / 100)));
    const cellW = rect.width / cols;
    const cellH = rect.height / rows;

    const container = document.createElement('div');
    container.className = 'window-shatter-container';
    container.style.left = `${rect.left}px`;
    container.style.top = `${rect.top}px`;
    container.style.width = `${rect.width}px`;
    container.style.height = `${rect.height}px`;
    container.style.zIndex = String((parseInt(win.style.zIndex, 10) || topZIndex) + 10);
    document.body.appendChild(container);

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            const piece = document.createElement('div');
            piece.className = 'window-shatter-piece';
            piece.style.left = `${c * cellW}px`;
            piece.style.top = `${r * cellH}px`;
            piece.style.width = `${cellW}px`;
            piece.style.height = `${cellH}px`;

            const inner = sourceClone.cloneNode(true);
            inner.style.position = 'absolute';
            inner.style.left = `${-c * cellW}px`;
            inner.style.top = `${-r * cellH}px`;
            inner.style.width = `${rect.width}px`;
            inner.style.height = `${rect.height}px`;
            piece.appendChild(inner);
            container.appendChild(piece);

            const nx = (c + 0.5) / cols - 0.5;
            const ny = (r + 0.5) / rows - 0.5;
            const dist = 40 + Math.random() * 70;
            const tx = nx * dist * 2 + (Math.random() - 0.5) * 24;
            const ty = ny * dist * 1.4 + (Math.random() - 0.5) * 24 + 18 + Math.random() * 30;
            const rot = (Math.random() - 0.5) * 70;
            const delay = Math.random() * 100;

            piece.style.setProperty('--shatter-tx', `${tx}px`);
            piece.style.setProperty('--shatter-ty', `${ty}px`);
            piece.style.setProperty('--shatter-rot', `${rot}deg`);
            piece.style.transitionDelay = `${delay}ms`;
        }
    }

    void container.offsetHeight;
    requestAnimationFrame(() => {
        container.classList.add('shattering');
    });

    setTimeout(() => {
        container.remove();
    }, 800);
}

function minimizeWindow(id) {
    const win = document.getElementById(id);
    if (win) {
        soundEngine.playWindowClose();

        const tabBtn = document.querySelector(`#taskbar-tabs .taskbar-tab[data-window-id="${id}"]`);
        if (tabBtn) {
            const winRect = win.getBoundingClientRect();
            const tabRect = tabBtn.getBoundingClientRect();
            const winCenterX = winRect.left + winRect.width / 2;
            const winCenterY = winRect.top + winRect.height / 2;
            const tabCenterX = tabRect.left + tabRect.width / 2;
            const tabCenterY = tabRect.top + tabRect.height / 2;
            const scale = Math.max(0.06, Math.min(0.22, tabRect.width / winRect.width || 0.12));

            win.style.setProperty('--minimize-tx', `${tabCenterX - winCenterX}px`);
            win.style.setProperty('--minimize-ty', `${tabCenterY - winCenterY}px`);
            win.style.setProperty('--minimize-scale', scale.toFixed(3));
        } else {
            win.style.setProperty('--minimize-tx', '0px');
            win.style.setProperty('--minimize-ty', '200px');
            win.style.setProperty('--minimize-scale', '0.6');
        }

        win.classList.add('minimized');
        win.classList.remove('active-window');
        updateTaskbarTabs();
    }
}

function toggleMaximizeWindow(id) {
    const win = document.getElementById(id);
    if (win) {
        soundEngine.playClick();
        win.classList.remove('snap-left', 'snap-right');
        win.classList.toggle('maximized');
    }
}

function initWindowDragging() {
    const headers = document.querySelectorAll('.xp-window-header');
    const snapPreview = document.getElementById('snap-preview');

    headers.forEach(header => {
        header.addEventListener('mousedown', (e) => {
            if (e.target.closest('.win-btn')) return;

            const win = header.closest('.os-window');

            if (!win) return;

            if (win.classList.contains('maximized') || win.classList.contains('snap-left') || win.classList.contains('snap-right')) {
                win.classList.remove('maximized', 'snap-left', 'snap-right');
                win.style.left = `${e.clientX - (win.offsetWidth / 2)}px`;
                win.style.top = `${e.clientY - 10}px`;
            }

            focusWindow(win.id);
            let startX = e.clientX - win.offsetLeft;
            let startY = e.clientY - win.offsetTop;

            function onMouseMove(event) {
                let newX = event.clientX - startX;
                let newY = event.clientY - startY;

                if (newY < 0) newY = 0;

                if (event.clientY <= 10) {
                    snapPreview.className = 'active snap-top';
                } else if (event.clientX <= 10) {
                    snapPreview.className = 'active snap-left';
                } else if (event.clientX >= window.innerWidth - 10) {
                    snapPreview.className = 'active snap-right';
                } else {
                    snapPreview.className = '';
                }

                win.style.left = `${newX}px`;
                win.style.top = `${newY}px`;
            }

            function onMouseUp(event) {
                document.removeEventListener('mousemove', onMouseMove);
                document.removeEventListener('mouseup', onMouseUp);

                if (event.clientY <= 10) {
                    win.classList.add('maximized');
                } else if (event.clientX <= 10) {
                    win.classList.add('snap-left');
                } else if (event.clientX >= window.innerWidth - 10) {
                    win.classList.add('snap-right');
                }

                snapPreview.className = '';
            }

            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        });
        header.addEventListener('touchstart', (e) => {
            if (e.target.closest('.win-btn')) return;
            const win = header.closest('.os-window');
            if (!win) return;
            if (win.classList.contains('maximized') || win.classList.contains('snap-left') || win.classList.contains('snap-right')) {
                win.classList.remove('maximized', 'snap-left', 'snap-right');
                const touch = e.touches[0];
                win.style.left = `${touch.clientX - (win.offsetWidth / 2)}px`;
                win.style.top = `${touch.clientY - 10}px`;
            }
            focusWindow(win.id);
            const touch = e.touches[0];
            let startX = touch.clientX - win.offsetLeft;
            let startY = touch.clientY - win.offsetTop;

            function onTouchMove(ev) {
                const t = ev.touches[0];
                let newX = t.clientX - startX;
                let newY = t.clientY - startY;
                if (newY < 0) newY = 0;
                if (t.clientY <= 10) {
                    snapPreview.className = 'active snap-top';
                } else if (t.clientX <= 10) {
                    snapPreview.className = 'active snap-left';
                } else if (t.clientX >= window.innerWidth - 10) {
                    snapPreview.className = 'active snap-right';
                } else {
                    snapPreview.className = '';
                }
                win.style.left = `${newX}px`;
                win.style.top = `${newY}px`;
            }

            function onTouchEnd(ev) {
                document.removeEventListener('touchmove', onTouchMove);
                document.removeEventListener('touchend', onTouchEnd);
                const t = ev.changedTouches[0];
                if (t.clientY <= 10) {
                    win.classList.add('maximized');
                } else if (t.clientX <= 10) {
                    win.classList.add('snap-left');
                } else if (t.clientX >= window.innerWidth - 10) {
                    win.classList.add('snap-right');
                }
                snapPreview.className = '';
            }

            document.addEventListener('touchmove', onTouchMove, { passive: false });
            document.addEventListener('touchend', onTouchEnd);
        }, { passive: false });
    });

    function clampWindowsToViewport() {
        const taskbarHeight = 40;
        const maxW = window.innerWidth;
        const maxH = window.innerHeight - taskbarHeight;

        document.querySelectorAll('.os-window').forEach(win => {
            if (win.classList.contains('maximized') || win.classList.contains('snap-left') || win.classList.contains('snap-right')) return;

            const rect = win.getBoundingClientRect();
            let left = parseInt(win.style.left, 10) || rect.left;
            let top = parseInt(win.style.top, 10) || rect.top;
            const width = parseInt(win.style.width, 10) || rect.width;
            const height = parseInt(win.style.height, 10) || rect.height;

            if (top < 0) top = 8;
            if (top + height > maxH) top = Math.max(8, maxH - height - 8);
            if (left + width < 60) left = 8;
            if (left > maxW - 60) left = Math.max(8, maxW - width - 8);

            win.style.left = `${left}px`;
            win.style.top = `${top}px`;
        });
    }

    window.addEventListener('resize', clampWindowsToViewport);
}

function initMultiDirectionalResize() {
    const windows = document.querySelectorAll('.os-window');
    const directions = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];

    windows.forEach(win => {
        directions.forEach(dir => {
            const handle = document.createElement('div');
            handle.className = `resize-handle resize-${dir}`;
            win.appendChild(handle);

            handle.addEventListener('mousedown', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (win.classList.contains('maximized')) return;

                focusWindow(win.id);
                const startX = e.clientX;
                const startY = e.clientY;
                const startRect = win.getBoundingClientRect();

                function doResize(event) {
                    const deltaX = event.clientX - startX;
                    const deltaY = event.clientY - startY;

                    let newWidth = startRect.width;
                    let newHeight = startRect.height;
                    let newLeft = startRect.left;
                    let newTop = startRect.top;

                    if (dir.includes('e')) {
                        newWidth = Math.max(MIN_WIDTH, startRect.width + deltaX);
                    }
                    if (dir.includes('s')) {
                        newHeight = Math.max(MIN_HEIGHT, startRect.height + deltaY);
                    }
                    if (dir.includes('w')) {
                        const calcW = startRect.width - deltaX;
                        if (calcW >= MIN_WIDTH) {
                            newWidth = calcW;
                            newLeft = startRect.left + deltaX;
                        } else {
                            newWidth = MIN_WIDTH;
                            newLeft = startRect.left + (startRect.width - MIN_WIDTH);
                        }
                    }
                    if (dir.includes('n')) {
                        const calcH = startRect.height - deltaY;
                        if (calcH >= MIN_HEIGHT) {
                            newHeight = calcH;
                            newTop = startRect.top + deltaY;
                        } else {
                            newHeight = MIN_HEIGHT;
                            newTop = startRect.top + (startRect.height - MIN_HEIGHT);
                        }
                        if (newTop < 0) {
                            newTop = 0;
                            newHeight = Math.max(MIN_HEIGHT, startRect.top + startRect.height);
                        }
                    }

                    win.style.width = `${newWidth}px`;
                    win.style.height = `${newHeight}px`;
                    win.style.left = `${newLeft}px`;
                    win.style.top = `${newTop}px`;
                }

                function stopResize() {
                    document.removeEventListener('mousemove', doResize);
                    document.removeEventListener('mouseup', stopResize);
                }

                document.addEventListener('mousemove', doResize);
                document.addEventListener('mouseup', stopResize);
            });
            handle.addEventListener('touchstart', (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (win.classList.contains('maximized')) return;
                focusWindow(win.id);
                const touch = e.touches[0];
                const startX = touch.clientX;
                const startY = touch.clientY;
                const startRect = win.getBoundingClientRect();

                function doTouchResize(ev) {
                    const t = ev.touches[0];
                    const deltaX = t.clientX - startX;
                    const deltaY = t.clientY - startY;
                    let newWidth = startRect.width;
                    let newHeight = startRect.height;
                    let newLeft = startRect.left;
                    let newTop = startRect.top;

                    if (dir.includes('e')) {
                        newWidth = Math.max(MIN_WIDTH, startRect.width + deltaX);
                    }
                    if (dir.includes('s')) {
                        newHeight = Math.max(MIN_HEIGHT, startRect.height + deltaY);
                    }
                    if (dir.includes('w')) {
                        const calcW = startRect.width - deltaX;
                        if (calcW >= MIN_WIDTH) {
                            newWidth = calcW;
                            newLeft = startRect.left + deltaX;
                        } else {
                            newWidth = MIN_WIDTH;
                            newLeft = startRect.left + (startRect.width - MIN_WIDTH);
                        }
                    }
                    if (dir.includes('n')) {
                        const calcH = startRect.height - deltaY;
                        if (calcH >= MIN_HEIGHT) {
                            newHeight = calcH;
                            newTop = startRect.top + deltaY;
                        } else {
                            newHeight = MIN_HEIGHT;
                            newTop = startRect.top + (startRect.height - MIN_HEIGHT);
                        }
                        if (newTop < 0) {
                            newTop = 0;
                            newHeight = Math.max(MIN_HEIGHT, startRect.top + startRect.height);
                        }
                    }
                    win.style.width = `${newWidth}px`;
                    win.style.height = `${newHeight}px`;
                    win.style.left = `${newLeft}px`;
                    win.style.top = `${newTop}px`;
                }

                function stopTouchResize() {
                    document.removeEventListener('touchmove', doTouchResize);
                    document.removeEventListener('touchend', stopTouchResize);
                }
                document.addEventListener('touchmove', doTouchResize, { passive: false });
                document.addEventListener('touchend', stopTouchResize);
            }, { passive: false });
        });
    });
}

function initDesktopSelection() {
    const desktop = document.getElementById('desktop');
    const box = document.getElementById('selection-box');
    let startX = 0, startY = 0;
    let isDragging = false;
    let hasMoved = false;

    desktop.addEventListener('mousedown', (e) => {
        if (e.target.closest('.os-window') || e.target.closest('#start-menu') || e.target.closest('.desktop-icon') || e.target.closest('#volume-popup')) {
            return;
        }

        isDragging = true;
        hasMoved = false;
        startX = e.clientX;
        startY = e.clientY;

        box.style.left = `${startX}px`;
        box.style.top = `${startY}px`;
        box.style.width = '0px';
        box.style.height = '0px';
        box.style.display = 'block';

        function updateSelectedIcons(left, top, width, height) {
            const icons = desktop.querySelectorAll('.desktop-icon');
            icons.forEach(icon => {
                const r = icon.getBoundingClientRect();
                const intersects = r.left < left + width && r.left + r.width > left &&
                    r.top < top + height && r.top + r.height > top;
                icon.classList.toggle('icon-selected', intersects);
            });
        }

        function onMouseMove(event) {
            if (!isDragging) return;
            const currentX = event.clientX;
            const currentY = event.clientY;

            if (Math.abs(currentX - startX) > 3 || Math.abs(currentY - startY) > 3) {
                hasMoved = true;
            }

            const left = Math.min(startX, currentX);
            const top = Math.min(startY, currentY);
            const width = Math.abs(currentX - startX);
            const height = Math.abs(currentY - startY);

            box.style.left = `${left}px`;
            box.style.top = `${top}px`;
            box.style.width = `${width}px`;
            box.style.height = `${height}px`;

            updateSelectedIcons(left, top, width, height);
        }

        function onMouseUp() {
            isDragging = false;
            box.style.display = 'none';
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);

            if (!hasMoved) {
                desktop.querySelectorAll('.desktop-icon.icon-selected').forEach(i => i.classList.remove('icon-selected'));
            }
        }

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    });
    desktop.addEventListener('touchstart', (e) => {
        if (e.target.closest('.os-window') || e.target.closest('#start-menu') || e.target.closest('.desktop-icon') || e.target.closest('#volume-popup')) {
            return;
        }
        const touch = e.touches[0];
        isDragging = true;
        hasMoved = false;
        startX = touch.clientX;
        startY = touch.clientY;

        box.style.left = `${startX}px`;
        box.style.top = `${startY}px`;
        box.style.width = '0px';
        box.style.height = '0px';
        box.style.display = 'block';

        function updateSelectedIcons(left, top, width, height) {
            const icons = desktop.querySelectorAll('.desktop-icon');
            icons.forEach(icon => {
                const r = icon.getBoundingClientRect();
                const intersects = r.left < left + width && r.left + r.width > left &&
                    r.top < top + height && r.top + r.height > top;
                icon.classList.toggle('icon-selected', intersects);
            });
        }

        function onTouchMove(ev) {
            if (!isDragging) return;
            const t = ev.touches[0];
            const currentX = t.clientX;
            const currentY = t.clientY;

            if (Math.abs(currentX - startX) > 3 || Math.abs(currentY - startY) > 3) {
                hasMoved = true;
            }

            const left = Math.min(startX, currentX);
            const top = Math.min(startY, currentY);
            const width = Math.abs(currentX - startX);
            const height = Math.abs(currentY - startY);

            box.style.left = `${left}px`;
            box.style.top = `${top}px`;
            box.style.width = `${width}px`;
            box.style.height = `${height}px`;

            updateSelectedIcons(left, top, width, height);
        }

        function onTouchEnd() {
            isDragging = false;
            box.style.display = 'none';
            document.removeEventListener('touchmove', onTouchMove);
            document.removeEventListener('touchend', onTouchEnd);

            if (!hasMoved) {
                desktop.querySelectorAll('.desktop-icon.icon-selected').forEach(i => i.classList.remove('icon-selected'));
            }
        }

        document.addEventListener('touchmove', onTouchMove, { passive: false });
        document.addEventListener('touchend', onTouchEnd);
    }, { passive: false });
}

function toggleStartMenu() {
    const menu = document.getElementById('start-menu');
    if (!menu) return;
    const vol = document.getElementById('volume-popup');
    if (vol) vol.classList.add('hidden');
    if (menu.classList.contains('menu-open')) {
        menu.classList.remove('menu-open');
    } else {
        menu.classList.add('menu-open');
    }
}

function closeStartMenu() {
    const menu = document.getElementById('start-menu');
    if (menu) menu.classList.remove('menu-open');
}

function closeVolumePopup() {
    const vol = document.getElementById('volume-popup');
    if (vol) vol.classList.add('hidden');
}

document.addEventListener('mousedown', (e) => {
    const startMenu = document.getElementById('start-menu');
    const startBtn = document.querySelector('.xp-start-btn');
    const volPopup = document.getElementById('volume-popup');
    const volBtn = document.getElementById('tray-volume-btn');
    const ctxMenu = document.getElementById('desktop-context-menu');
    const tbCtxMenu = document.getElementById('taskbar-context-menu');

    if (startMenu && startMenu.classList.contains('menu-open')) {
        if (!startMenu.contains(e.target) && !startBtn?.contains(e.target)) {
            closeStartMenu();
        }
    }

    if (volPopup && !volPopup.classList.contains('hidden')) {
        if (!volPopup.contains(e.target) && !volBtn?.contains(e.target)) {
            closeVolumePopup();
        }
    }

    if (ctxMenu && ctxMenu.style.display === 'block') {
        if (!ctxMenu.contains(e.target)) {
            ctxMenu.style.display = 'none';
        }
    }

    if (tbCtxMenu && tbCtxMenu.style.display === 'block') {
        if (!tbCtxMenu.contains(e.target)) {
            hideTaskbarContextMenu();
        }
    }
});




const WINDOW_ICONS = {
    'window-projects': { cls: 'fa-solid fa-folder-open', color: 'text-amber-300' },
    'window-about': { cls: 'fa-solid fa-file-lines', color: 'text-emerald-300' },
    'window-settings': { cls: 'fa-solid fa-sliders', color: 'text-indigo-300' },
    'window-terminal': { cls: 'fa-solid fa-terminal', color: 'text-emerald-400' },
    'window-contact': { cls: 'fa-solid fa-paper-plane', color: 'text-blue-300' },
    'window-browser': { cls: 'fa-brands fa-chrome', color: 'text-sky-300' },
    'window-tetris': { cls: 'fa-solid fa-cubes', color: 'text-fuchsia-300' },
    'window-mines': { cls: 'fa-solid fa-bomb', color: 'text-rose-300' },
    'window-snake': { cls: 'fa-solid fa-worm', color: 'text-lime-300' }
};

let taskbarCtxTargetId = null;

function showTaskbarContextMenu(e, winId) {
    e.preventDefault();
    e.stopPropagation();
    taskbarCtxTargetId = winId;
    const menu = document.getElementById('taskbar-context-menu');
    if (!menu) return;

    closeStartMenu();
    closeVolumePopup();
    const deskMenu = document.getElementById('desktop-context-menu');
    if (deskMenu) deskMenu.style.display = 'none';

    menu.style.display = 'block';
    let x = e.clientX;
    let y = e.clientY;
    if (y + 140 > window.innerHeight) y = e.clientY - 140;
    if (x + 180 > window.innerWidth) x = window.innerWidth - 190;
    menu.style.left = `${x}px`;
    menu.style.top = `${y}px`;
}

function hideTaskbarContextMenu() {
    const menu = document.getElementById('taskbar-context-menu');
    if (menu) menu.style.display = 'none';
    taskbarCtxTargetId = null;
}

function taskbarCtxAction(action) {
    const id = taskbarCtxTargetId;
    hideTaskbarContextMenu();
    if (!id) return;
    const win = document.getElementById(id);
    if (!win) return;

    if (action === 'close') {
        closeWindow(id);
    } else if (action === 'minimize') {
        minimizeWindow(id);
    } else if (action === 'maximize') {
        if (!win.classList.contains('maximized')) {
            win.classList.remove('snap-left', 'snap-right', 'minimized');
            win.classList.add('window-open', 'maximized');
            focusWindow(id);
        }
    } else if (action === 'restore') {
        win.classList.remove('minimized', 'maximized', 'snap-left', 'snap-right');
        win.classList.add('window-open');
        focusWindow(id);
    }
    updateTaskbarTabs();
}

function updateTaskbarTabs() {
    const container = document.getElementById('taskbar-tabs');
    container.innerHTML = '';

    const windows = document.querySelectorAll('.os-window.window-open, .os-window.minimized');

    windows.forEach(win => {
        const title = win.querySelector('.xp-window-header span')?.innerText || 'Window';
        const btn = document.createElement('button');
        const isActive = win.classList.contains('active-window') && !win.classList.contains('minimized');
        const iconData = WINDOW_ICONS[win.id] || { cls: 'fa-solid fa-window-maximize', color: 'text-white' };

        btn.className = `taskbar-tab px-3 py-1 text-xs font-medium flex items-center space-x-1.5 transition ${isActive ? 'active-tab font-bold' : ''
            }`;
        btn.dataset.windowId = win.id;
        btn.innerHTML = `<i class="${iconData.cls} text-[10px] ${iconData.color}"></i><span class="truncate max-w-[120px]">${title}</span>`;
        btn.onclick = (ev) => {
            ev.stopPropagation();
            hideTaskbarContextMenu();
            if (win.classList.contains('minimized') || !isActive) {
                openWindow(win.id);
            } else {
                minimizeWindow(win.id);
            }
        };
        btn.oncontextmenu = (ev) => showTaskbarContextMenu(ev, win.id);
        container.appendChild(btn);
    });
}
