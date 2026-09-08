/**
 * minesweeper.js
 * Игра «Сапёр»: генерация поля, раскрытие клеток, флаги, таймер, проверка победы.
 */

const MINES_W = 9, MINES_H = 9, MINES_N = 10;
let minesGrid = [], minesRevealed = [], minesFlags = [];
let minesLeft = MINES_N, minesTimer = 0, minesInterval = null, minesStarted = false, minesDead = false, minesWon = false;

function initMinesweeper() {
    minesGrid = Array.from({ length: MINES_H }, () => Array(MINES_W).fill(0));
    minesRevealed = Array.from({ length: MINES_H }, () => Array(MINES_W).fill(false));
    minesFlags = Array.from({ length: MINES_H }, () => Array(MINES_W).fill(false));
    minesLeft = MINES_N;
    minesTimer = 0;
    minesStarted = false;
    minesDead = false;
    minesWon = false;
    if (minesInterval) { clearInterval(minesInterval); minesInterval = null; }
    document.getElementById('mines-count').innerText = minesLeft;
    document.getElementById('mines-timer').innerText = '000';
    document.getElementById('mines-face').innerText = '🙂';
    renderMinesGrid(false);
}

function placeMines(safeX, safeY) {
    let placed = 0;
    while (placed < MINES_N) {
        const x = Math.floor(Math.random() * MINES_W);
        const y = Math.floor(Math.random() * MINES_H);
        if (minesGrid[y][x] === -1) continue;
        if (Math.abs(x - safeX) <= 1 && Math.abs(y - safeY) <= 1) continue;
        minesGrid[y][x] = -1;
        placed++;
    }
    for (let y = 0; y < MINES_H; y++) {
        for (let x = 0; x < MINES_W; x++) {
            if (minesGrid[y][x] === -1) continue;
            let n = 0;
            for (let dy = -1; dy <= 1; dy++)
                for (let dx = -1; dx <= 1; dx++) {
                    const ny = y + dy, nx = x + dx;
                    if (ny >= 0 && ny < MINES_H && nx >= 0 && nx < MINES_W && minesGrid[ny][nx] === -1) n++;
                }
            minesGrid[y][x] = n;
        }
    }
}

function minesStartTimer() {
    if (minesInterval) return;
    minesInterval = setInterval(() => {
        if (minesDead || minesWon) return;
        minesTimer++;
        document.getElementById('mines-timer').innerText = String(minesTimer).padStart(3, '0');
    }, 1000);
}

function revealCell(x, y) {
    if (x < 0 || x >= MINES_W || y < 0 || y >= MINES_H) return;
    if (minesRevealed[y][x] || minesFlags[y][x]) return;
    minesRevealed[y][x] = true;
    if (minesGrid[y][x] === 0) {
        for (let dy = -1; dy <= 1; dy++)
            for (let dx = -1; dx <= 1; dx++)
                if (dx || dy) revealCell(x + dx, y + dy);
    }
}

function checkMinesWin() {
    let hidden = 0;
    for (let y = 0; y < MINES_H; y++)
        for (let x = 0; x < MINES_W; x++)
            if (!minesRevealed[y][x]) hidden++;
    if (hidden === MINES_N) {
        minesWon = true;
        document.getElementById('mines-face').innerText = '😎';
        if (minesInterval) { clearInterval(minesInterval); minesInterval = null; }
        for (let y = 0; y < MINES_H; y++)
            for (let x = 0; x < MINES_W; x++)
                if (minesGrid[y][x] === -1) minesFlags[y][x] = true;
        minesLeft = 0;
        document.getElementById('mines-count').innerText = '0';
    }
}

function renderMinesGrid(showMines) {
    const grid = document.getElementById('mines-grid');
    if (!grid) return;
    grid.innerHTML = '';
    grid.style.gridTemplateColumns = `repeat(${MINES_W}, 28px)`;
    const colors = ['', '#0000ff', '#008200', '#ff0000', '#000084', '#840000', '#008284', '#000000', '#848484'];
    for (let y = 0; y < MINES_H; y++) {
        for (let x = 0; x < MINES_W; x++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'w-7 h-7 text-xs font-bold flex items-center justify-center border border-slate-400';
            const rev = minesRevealed[y][x];
            const flag = minesFlags[y][x];
            const val = minesGrid[y][x];
            if (rev || (showMines && val === -1)) {
                btn.className += ' bg-slate-200';
                if (val === -1) {
                    btn.innerText = '💣';
                    if (minesDead && rev) btn.className += ' bg-red-400';
                } else if (val > 0) {
                    btn.innerText = val;
                    btn.style.color = colors[val];
                }
            } else {
                btn.className += ' bg-slate-300 hover:bg-slate-200 shadow-[inset_-1px_-1px_0_#64748b,inset_1px_1px_0_#f8fafc]';
                if (flag) btn.innerText = '🚩';
            }

            btn.addEventListener('click', (e) => {
                e.preventDefault();
                if (minesDead || minesWon || flag) return;
                if (!minesStarted) {
                    placeMines(x, y);
                    minesStarted = true;
                    minesStartTimer();
                }
                if (minesGrid[y][x] === -1) {
                    minesDead = true;
                    minesRevealed[y][x] = true;
                    document.getElementById('mines-face').innerText = '😵';
                    if (minesInterval) { clearInterval(minesInterval); minesInterval = null; }
                    renderMinesGrid(true);
                    return;
                }
                revealCell(x, y);
                checkMinesWin();
                renderMinesGrid(false);
            });

            btn.addEventListener('contextmenu', (e) => {
                e.preventDefault();
                if (minesDead || minesWon || rev) return;
                if (!minesStarted) {
                    minesStarted = true;
                    minesStartTimer();
                }
                minesFlags[y][x] = !minesFlags[y][x];
                minesLeft += minesFlags[y][x] ? -1 : 1;
                document.getElementById('mines-count').innerText = minesLeft;
                renderMinesGrid(false);
            });

            let longPressTimer = null;
            let isLongPress = false;

            btn.addEventListener('touchstart', (e) => {
                isLongPress = false;
                longPressTimer = setTimeout(() => {
                    isLongPress = true;
                    if (minesDead || minesWon || rev) return;
                    if (!minesStarted) {
                        minesStarted = true;
                        minesStartTimer();
                    }
                    minesFlags[y][x] = !minesFlags[y][x];
                    minesLeft += minesFlags[y][x] ? -1 : 1;
                    document.getElementById('mines-count').innerText = minesLeft;
                    renderMinesGrid(false);
                }, 500);
            }, { passive: true });

            btn.addEventListener('touchend', (e) => {
                clearTimeout(longPressTimer);
                if (isLongPress) return;
                if (minesDead || minesWon || flag) return;
                if (!minesStarted) {
                    placeMines(x, y);
                    minesStarted = true;
                    minesStartTimer();
                }
                if (minesGrid[y][x] === -1) {
                    minesDead = true;
                    minesRevealed[y][x] = true;
                    document.getElementById('mines-face').innerText = '😵';
                    if (minesInterval) { clearInterval(minesInterval); minesInterval = null; }
                    renderMinesGrid(true);
                    return;
                }
                revealCell(x, y);
                checkMinesWin();
                renderMinesGrid(false);
            });

            btn.addEventListener('touchcancel', () => {
                clearTimeout(longPressTimer);
            });

            grid.appendChild(btn);
        }
    }
}
