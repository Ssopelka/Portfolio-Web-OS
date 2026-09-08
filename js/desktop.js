/**
 * desktop.js
 * Иконки рабочего стола: drag & drop, контекстное меню, размер иконок.
 * Сетка динамически адаптируется под размер экрана и выбранный размер иконок.
 */

function getGridMetrics() {
    const desktop = document.getElementById('desktop');
    const taskbarH = 40;
    const availW = desktop.clientWidth;
    const availH = desktop.clientHeight - taskbarH;

    let iconW = 80, iconH = 80;
    if (desktop.classList.contains('desktop-icons-small')) {
        iconW = 70; iconH = 70;
    } else if (desktop.classList.contains('desktop-icons-large')) {
        iconW = 100; iconH = 100;
    }

    const sample = desktop.querySelector('.desktop-icon');
    if (sample) {
        const rect = sample.getBoundingClientRect();
        if (rect.width > 10 && rect.height > 10) {
            iconW = rect.width;
            iconH = rect.height;
        }
    }

    const cols = Math.max(1, Math.floor(availW / iconW));
    const rows = Math.max(1, Math.floor(availH / iconH));

    const gridX = availW / cols;
    const gridY = availH / rows;

    const offsetX = Math.round((gridX - iconW) / 2);
    const offsetY = Math.round((gridY - iconH) / 2);

    desktop.style.setProperty('--grid-x', gridX + 'px');
    desktop.style.setProperty('--grid-y', gridY + 'px');

    return { gridX, gridY, cols, rows, offsetX, offsetY, maxCol: cols - 1, maxRow: rows - 1, iconW, iconH };
}

function getDesktopGridSize() {
    const m = getGridMetrics();
    return { x: m.gridX, y: m.gridY };
}

function snapToGrid(x, y) {
    const { gridX, gridY, offsetX, offsetY, maxCol, maxRow } = getGridMetrics();
    const col = Math.round((x - offsetX) / gridX);
    const row = Math.round((y - offsetY) / gridY);
    const c = Math.max(0, Math.min(col, maxCol));
    const r = Math.max(0, Math.min(row, maxRow));
    return {
        left: Math.round(offsetX + c * gridX),
        top: Math.round(offsetY + r * gridY),
        col: c,
        row: r
    };
}

function getGridPos(x, y) {
    const { gridX, gridY, offsetX, offsetY } = getGridMetrics();
    return {
        col: Math.round((x - offsetX) / gridX),
        row: Math.round((y - offsetY) / gridY)
    };
}

function placeByIndex(index, occupied = new Set()) {
    const { gridX, gridY, rows, cols, offsetX, offsetY, maxCol, maxRow } = getGridMetrics();

    let row = index % rows;
    let col = Math.floor(index / rows);

    if (col > maxCol) {
        row = Math.floor(index / cols);
        col = index % cols;
    }

    col = Math.max(0, Math.min(col, maxCol));
    row = Math.max(0, Math.min(row, maxRow));

    const cellKey = `${col},${row}`;
    if (occupied.has(cellKey)) {
        const free = findNearestFreeCell(col, row, [], occupied);
        if (free) {
            col = free.col;
            row = free.row;
        }
    }

    occupied.add(`${col},${row}`);

    return {
        left: Math.round(offsetX + col * gridX),
        top: Math.round(offsetY + row * gridY),
        col,
        row
    };
}

function isCellOccupied(col, row, excludeIcons = [], extraOccupied = new Set()) {
    const { maxCol, maxRow } = getGridMetrics();
    if (col < 0 || row < 0 || col > maxCol || row > maxRow) return true;

    const cellKey = `${col},${row}`;
    if (extraOccupied.has(cellKey)) return true;

    const desktop = document.getElementById('desktop');
    const allIcons = Array.from(desktop.querySelectorAll('.desktop-icon'));
    for (const other of allIcons) {
        if (excludeIcons.includes(other)) continue;
        const otherCol = parseInt(other.dataset.col, 10);
        const otherRow = parseInt(other.dataset.row, 10);
        if (!isNaN(otherCol) && !isNaN(otherRow)) {
            if (otherCol === col && otherRow === row) return true;
        } else {
            const { gridX, gridY, offsetX, offsetY } = getGridMetrics();
            const oc = Math.round((other.offsetLeft - offsetX) / gridX);
            const or = Math.round((other.offsetTop - offsetY) / gridY);
            if (oc === col && or === row) return true;
        }
    }
    return false;
}

function findNearestFreeCell(startCol, startRow, excludeIcons = [], extraOccupied = new Set()) {
    const { maxCol, maxRow } = getGridMetrics();
    if (!isCellOccupied(startCol, startRow, excludeIcons, extraOccupied)) {
        return { col: startCol, row: startRow };
    }
    const limit = Math.max(maxCol, maxRow) + 2;
    for (let radius = 1; radius <= limit; radius++) {
        for (let dc = -radius; dc <= radius; dc++) {
            for (let dr = -radius; dr <= radius; dr++) {
                if (Math.abs(dc) !== radius && Math.abs(dr) !== radius) continue;
                const nc = startCol + dc;
                const nr = startRow + dr;
                if (nc < 0 || nr < 0 || nc > maxCol || nr > maxRow) continue;
                if (!isCellOccupied(nc, nr, excludeIcons, extraOccupied)) {
                    return { col: nc, row: nr };
                }
            }
        }
    }
    return null;
}

function initDesktopIcons() {
    const desktop = document.getElementById('desktop');
    const icons = document.querySelectorAll('.desktop-icon');
    const DRAG_THRESHOLD = 6;

    setTimeout(() => {
        desktop.classList.remove('flex', 'flex-col', 'flex-wrap', 'gap-2', 'content-start', 'justify-items-start');

        icons.forEach((icon, index) => {
            const pos = placeByIndex(index);
            icon.style.position = 'absolute';
            icon.style.left = `${pos.left}px`;
            icon.style.top = `${pos.top}px`;
            icon.style.zIndex = '20';
            icon.dataset.col = pos.col;
            icon.dataset.row = pos.row;

            let isDragging = false;
            let hasMoved = false;
            let startX, startY, origX, origY;
            let group = [];

            icon.addEventListener('mousedown', (e) => {
                if (e.button !== 0) return;
                e.stopPropagation();
                e.preventDefault();
                isDragging = true;
                hasMoved = false;
                startX = e.clientX;
                startY = e.clientY;
                origX = icon.offsetLeft;
                origY = icon.offsetTop;
                icon.style.zIndex = '50';
                icon.style.transition = 'none';

                const wasSelected = icon.classList.contains('icon-selected');
                const currentSelection = Array.from(desktop.querySelectorAll('.desktop-icon.icon-selected'));
                if (!wasSelected || currentSelection.length <= 1) {
                    desktop.querySelectorAll('.desktop-icon.icon-selected').forEach(i => i.classList.remove('icon-selected'));
                    icon.classList.add('icon-selected');
                    group = [{ icon, origX, origY }];
                } else {
                    group = currentSelection.map(i => ({ icon: i, origX: i.offsetLeft, origY: i.offsetTop }));
                    group.forEach(g => { g.icon.style.zIndex = '50'; g.icon.style.transition = 'none'; });
                }

                function onMouseMove(ev) {
                    if (!isDragging) return;
                    const dx = ev.clientX - startX;
                    const dy = ev.clientY - startY;
                    if (Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD) {
                        hasMoved = true;
                    }
                    if (hasMoved) {
                        group.forEach(g => {
                            g.icon.style.left = `${g.origX + dx}px`;
                            g.icon.style.top = `${g.origY + dy}px`;
                        });
                    }
                }

                function onMouseUp(ev) {
                    isDragging = false;
                    document.removeEventListener('mousemove', onMouseMove);
                    document.removeEventListener('mouseup', onMouseUp);

                    if (hasMoved) {
                        const dx = ev.clientX - startX;
                        const dy = ev.clientY - startY;
                        const groupIcons = group.map(g => g.icon);

                        const desired = group.map(g => {
                            const rawX = g.origX + dx;
                            const rawY = g.origY + dy;
                            const snapped = snapToGrid(rawX, rawY);
                            return { icon: g.icon, origX: g.origX, origY: g.origY, snapped };
                        });

                        const occupiedByGroup = new Set();
                        const finalTargets = [];

                        for (const item of desired) {
                            const free = findNearestFreeCell(
                                item.snapped.col,
                                item.snapped.row,
                                groupIcons,
                                occupiedByGroup
                            );

                            if (free) {
                                occupiedByGroup.add(`${free.col},${free.row}`);
                                const { gridX, gridY, offsetX, offsetY } = getGridMetrics();
                                finalTargets.push({
                                    icon: item.icon,
                                    left: Math.round(offsetX + free.col * gridX),
                                    top: Math.round(offsetY + free.row * gridY),
                                    col: free.col,
                                    row: free.row
                                });
                            } else {
                                const origPos = getGridPos(item.origX, item.origY);
                                finalTargets.push({
                                    icon: item.icon,
                                    left: item.origX,
                                    top: item.origY,
                                    col: origPos.col,
                                    row: origPos.row
                                });
                            }
                        }

                        finalTargets.forEach(t => {
                            t.icon.style.zIndex = '20';
                            t.icon.style.transition = 'left 0.15s ease-out, top 0.15s ease-out';
                            t.icon.style.left = `${t.left}px`;
                            t.icon.style.top = `${t.top}px`;
                            t.icon.dataset.col = t.col;
                            t.icon.dataset.row = t.row;
                        });
                    } else {
                        icon.style.zIndex = '20';
                        const winId = icon.getAttribute('data-window');
                        if (winId === 'window-browser' || icon.hasAttribute('data-browser-home')) {
                            openBrowser('about:home');
                        } else if (winId) {
                            openWindow(winId);
                        }
                    }
                }

                document.addEventListener('mousemove', onMouseMove);
                document.addEventListener('mouseup', onMouseUp);
            });
            // Touch support for desktop icons
            icon.addEventListener('touchstart', (e) => {
                e.stopPropagation();
                e.preventDefault();
                const touch = e.touches[0];
                isDragging = true;
                hasMoved = false;
                startX = touch.clientX;
                startY = touch.clientY;
                origX = icon.offsetLeft;
                origY = icon.offsetTop;
                icon.style.zIndex = '50';
                icon.style.transition = 'none';

                const wasSelected = icon.classList.contains('icon-selected');
                const currentSelection = Array.from(desktop.querySelectorAll('.desktop-icon.icon-selected'));
                if (!wasSelected || currentSelection.length <= 1) {
                    desktop.querySelectorAll('.desktop-icon.icon-selected').forEach(i => i.classList.remove('icon-selected'));
                    icon.classList.add('icon-selected');
                    group = [{ icon, origX, origY }];
                } else {
                    group = currentSelection.map(i => ({ icon: i, origX: i.offsetLeft, origY: i.offsetTop }));
                    group.forEach(g => { g.icon.style.zIndex = '50'; g.icon.style.transition = 'none'; });
                }

                function onTouchMove(ev) {
                    if (!isDragging) return;
                    const t = ev.touches[0];
                    const dx = t.clientX - startX;
                    const dy = t.clientY - startY;
                    if (Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD) {
                        hasMoved = true;
                    }
                    if (hasMoved) {
                        group.forEach(g => {
                            g.icon.style.left = `${g.origX + dx}px`;
                            g.icon.style.top = `${g.origY + dy}px`;
                        });
                    }
                }

                function onTouchEnd(ev) {
                    isDragging = false;
                    document.removeEventListener('touchmove', onTouchMove);
                    document.removeEventListener('touchend', onTouchEnd);

                    if (hasMoved) {
                        const t = ev.changedTouches[0];
                        const dx = t.clientX - startX;
                        const dy = t.clientY - startY;
                        const groupIcons = group.map(g => g.icon);

                        const desired = group.map(g => {
                            const rawX = g.origX + dx;
                            const rawY = g.origY + dy;
                            const snapped = snapToGrid(rawX, rawY);
                            return { icon: g.icon, origX: g.origX, origY: g.origY, snapped };
                        });

                        const occupiedByGroup = new Set();
                        const finalTargets = [];

                        for (const item of desired) {
                            const free = findNearestFreeCell(
                                item.snapped.col,
                                item.snapped.row,
                                groupIcons,
                                occupiedByGroup
                            );
                            if (free) {
                                occupiedByGroup.add(`${free.col},${free.row}`);
                                const { gridX, gridY, offsetX, offsetY } = getGridMetrics();
                                finalTargets.push({
                                    icon: item.icon,
                                    left: Math.round(offsetX + free.col * gridX),
                                    top: Math.round(offsetY + free.row * gridY),
                                    col: free.col,
                                    row: free.row
                                });
                            } else {
                                const origPos = getGridPos(item.origX, item.origY);
                                finalTargets.push({
                                    icon: item.icon,
                                    left: item.origX,
                                    top: item.origY,
                                    col: origPos.col,
                                    row: origPos.row
                                });
                            }
                        }

                        finalTargets.forEach(t => {
                            t.icon.style.zIndex = '20';
                            t.icon.style.transition = 'left 0.15s ease-out, top 0.15s ease-out';
                            t.icon.style.left = `${t.left}px`;
                            t.icon.style.top = `${t.top}px`;
                            t.icon.dataset.col = t.col;
                            t.icon.dataset.row = t.row;
                        });
                    } else {
                        icon.style.zIndex = '20';
                        const winId = icon.getAttribute('data-window');
                        if (winId === 'window-browser' || icon.hasAttribute('data-browser-home')) {
                            openBrowser('about:home');
                        } else if (winId) {
                            openWindow(winId);
                        }
                    }
                }

                document.addEventListener('touchmove', onTouchMove, { passive: false });
                document.addEventListener('touchend', onTouchEnd);
            }, { passive: false });
        });
    }, 100);
}

function initContextMenu() {
    const menu = document.getElementById('desktop-context-menu');
    const desktop = document.getElementById('desktop');

    desktop.addEventListener('contextmenu', (e) => {
        if (e.target.closest('.os-window') || e.target.closest('.desktop-icon') || e.target.closest('#start-menu') || e.target.closest('.xp-taskbar')) return;
        e.preventDefault();
        menu.style.display = 'block';

        let x = e.clientX;
        let y = e.clientY;
        if (x + 192 > window.innerWidth) x -= 192;
        if (y + 120 > window.innerHeight) y -= 120;

        menu.style.left = `${x}px`;
        menu.style.top = `${y}px`;
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('#desktop-context-menu')) {
            menu.style.display = 'none';
        }
    });
}

function setDesktopIconSize(size) {
    const desktop = document.getElementById('desktop');
    const icons = Array.from(desktop.querySelectorAll('.desktop-icon'));

    const iconSlots = icons.map(icon => {
        let col = parseInt(icon.dataset.col, 10);
        let row = parseInt(icon.dataset.row, 10);
        if (isNaN(col) || isNaN(row)) {
            const { gridX, gridY, offsetX, offsetY } = getGridMetrics();
            col = Math.round((icon.offsetLeft - offsetX) / gridX);
            row = Math.round((icon.offsetTop - offsetY) / gridY);
        }
        return { icon, col, row };
    });

    desktop.classList.remove('desktop-icons-small', 'desktop-icons-medium', 'desktop-icons-large');
    desktop.classList.add(`desktop-icons-${size}`);
    document.getElementById('desktop-context-menu').style.display = 'none';
    saveSetting('iconSize', size);

    if (!icons.length) return;

    setTimeout(() => {
        const { gridX, gridY, offsetX, offsetY, maxCol, maxRow } = getGridMetrics();

        iconSlots.sort((a, b) => {
            if (a.row !== b.row) return a.row - b.row;
            return a.col - b.col;
        });

        const occupied = new Set();
        const targets = [];

        iconSlots.forEach(({ icon, col, row }) => {
            let tc = Math.max(0, Math.min(col, maxCol));
            let tr = Math.max(0, Math.min(row, maxRow));

            if (occupied.has(`${tc},${tr}`)) {
                const free = findNearestFreeCell(tc, tr, icons, occupied);
                if (free) {
                    tc = free.col;
                    tr = free.row;
                }
            }

            occupied.add(`${tc},${tr}`);
            icon.dataset.col = tc;
            icon.dataset.row = tr;
            targets.push({
                icon,
                left: Math.round(offsetX + tc * gridX),
                top: Math.round(offsetY + tr * gridY)
            });
        });

        targets.forEach(t => {
            t.icon.style.transition = 'left 0.2s ease-out, top 0.2s ease-out';
            t.icon.style.left = `${t.left}px`;
            t.icon.style.top = `${t.top}px`;
        });
    }, 50);
}

let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(reflowDesktopIcons, 100);
});

function reflowDesktopIcons() {
    const desktop = document.getElementById('desktop');
    const icons = Array.from(desktop.querySelectorAll('.desktop-icon'));
    if (!icons.length) return;

    const { gridX, gridY, offsetX, offsetY, maxCol, maxRow } = getGridMetrics();

    const slots = icons.map(icon => {
        let col = parseInt(icon.dataset.col, 10);
        let row = parseInt(icon.dataset.row, 10);
        if (isNaN(col) || isNaN(row)) {
            col = Math.round((icon.offsetLeft - offsetX) / gridX);
            row = Math.round((icon.offsetTop - offsetY) / gridY);
        }
        return { icon, col, row };
    });

    slots.sort((a, b) => {
        if (a.row !== b.row) return a.row - b.row;
        return a.col - b.col;
    });

    const occupied = new Set();
    const targets = [];

    slots.forEach(({ icon, col, row }) => {
        let tc = Math.max(0, Math.min(col, maxCol));
        let tr = Math.max(0, Math.min(row, maxRow));

        if (occupied.has(`${tc},${tr}`)) {
            const free = findNearestFreeCell(tc, tr, icons, occupied);
            if (free) {
                tc = free.col;
                tr = free.row;
            }
        }

        occupied.add(`${tc},${tr}`);
        icon.dataset.col = tc;
        icon.dataset.row = tr;
        targets.push({
            icon,
            left: Math.round(offsetX + tc * gridX),
            top: Math.round(offsetY + tr * gridY)
        });
    });

    targets.forEach(t => {
        t.icon.style.transition = 'left 0.2s ease-out, top 0.2s ease-out';
        t.icon.style.left = `${t.left}px`;
        t.icon.style.top = `${t.top}px`;
    });
}