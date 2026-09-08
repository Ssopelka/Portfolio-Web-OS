/**
 * tetris.js
 * Игра «Тетрис»: фигуры, игровое поле, отрисовка на canvas,
 * игровой цикл и обработка клавиатуры.
 */

const TETROMINOS = {
    I: { shape: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], color: '#22d3ee' },
    J: { shape: [[1, 0, 0], [1, 1, 1], [0, 0, 0]], color: '#3b82f6' },
    L: { shape: [[0, 0, 1], [1, 1, 1], [0, 0, 0]], color: '#f97316' },
    O: { shape: [[1, 1], [1, 1]], color: '#eab308' },
    S: { shape: [[0, 1, 1], [1, 1, 0], [0, 0, 0]], color: '#22c55e' },
    T: { shape: [[0, 1, 0], [1, 1, 1], [0, 0, 0]], color: '#a855f7' },
    Z: { shape: [[1, 1, 0], [0, 1, 1], [0, 0, 0]], color: '#ef4444' }
};
const TETRIS_COLS = 10, TETRIS_ROWS = 20, TETRIS_SIZE = 24;
let tetrisBoard = [], tetrisPiece = null, tetrisNext = null;
let tetrisScore = 0, tetrisLines = 0, tetrisLevel = 1;
let tetrisTimer = null, tetrisPaused = false, tetrisGameOver = false;
let tetrisKeysBound = false;

function tetrisEmptyBoard() {
    return Array.from({ length: TETRIS_ROWS }, () => Array(TETRIS_COLS).fill(null));
}

function tetrisRandomPiece() {
    const keys = Object.keys(TETROMINOS);
    const k = keys[Math.floor(Math.random() * keys.length)];
    const t = TETROMINOS[k];
    return {
        shape: t.shape.map(r => r.slice()),
        color: t.color,
        x: Math.floor(TETRIS_COLS / 2) - Math.ceil(t.shape[0].length / 2),
        y: 0
    };
}

function tetrisRotate(matrix) {
    const N = matrix.length;
    const res = Array.from({ length: N }, () => Array(N).fill(0));
    for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++)
            res[x][N - 1 - y] = matrix[y][x];
    return res;
}

function tetrisCollides(board, piece, ox = 0, oy = 0, shape = null) {
    const s = shape || piece.shape;
    for (let y = 0; y < s.length; y++) {
        for (let x = 0; x < s[y].length; x++) {
            if (!s[y][x]) continue;
            const nx = piece.x + x + ox;
            const ny = piece.y + y + oy;
            if (nx < 0 || nx >= TETRIS_COLS || ny >= TETRIS_ROWS) return true;
            if (ny >= 0 && board[ny][nx]) return true;
        }
    }
    return false;
}

function tetrisMerge(board, piece) {
    piece.shape.forEach((row, y) => {
        row.forEach((v, x) => {
            if (v && piece.y + y >= 0)
                board[piece.y + y][piece.x + x] = piece.color;
        });
    });
}

function tetrisClearLines() {
    let cleared = 0;
    for (let y = TETRIS_ROWS - 1; y >= 0; y--) {
        if (tetrisBoard[y].every(c => c)) {
            tetrisBoard.splice(y, 1);
            tetrisBoard.unshift(Array(TETRIS_COLS).fill(null));
            cleared++;
            y++;
        }
    }
    if (cleared) {
        tetrisLines += cleared;
        tetrisScore += [0, 100, 300, 500, 800][cleared] * tetrisLevel;
        tetrisLevel = Math.floor(tetrisLines / 10) + 1;
        document.getElementById('tetris-score').innerText = tetrisScore;
        document.getElementById('tetris-lines').innerText = tetrisLines;
        document.getElementById('tetris-level').innerText = tetrisLevel;
        tetrisRestartLoop();
    }
}

function tetrisDraw() {
    const canvas = document.getElementById('tetris-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    for (let x = 0; x <= TETRIS_COLS; x++) {
        ctx.beginPath(); ctx.moveTo(x * TETRIS_SIZE, 0); ctx.lineTo(x * TETRIS_SIZE, TETRIS_ROWS * TETRIS_SIZE); ctx.stroke();
    }
    for (let y = 0; y <= TETRIS_ROWS; y++) {
        ctx.beginPath(); ctx.moveTo(0, y * TETRIS_SIZE); ctx.lineTo(TETRIS_COLS * TETRIS_SIZE, y * TETRIS_SIZE); ctx.stroke();
    }
    const drawCell = (x, y, color) => {
        ctx.fillStyle = color;
        ctx.fillRect(x * TETRIS_SIZE + 1, y * TETRIS_SIZE + 1, TETRIS_SIZE - 2, TETRIS_SIZE - 2);
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.fillRect(x * TETRIS_SIZE + 1, y * TETRIS_SIZE + 1, TETRIS_SIZE - 2, 4);
    };
    tetrisBoard.forEach((row, y) => row.forEach((c, x) => { if (c) drawCell(x, y, c); }));
    if (tetrisPiece) {
        tetrisPiece.shape.forEach((row, y) => {
            row.forEach((v, x) => {
                if (v) drawCell(tetrisPiece.x + x, tetrisPiece.y + y, tetrisPiece.color);
            });
        });
    }
    if (tetrisGameOver) {
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        ctx.fillRect(0, canvas.height / 2 - 30, canvas.width, 60);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 18px Tahoma';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 + 6);
    } else if (tetrisPaused) {
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(0, canvas.height / 2 - 25, canvas.width, 50);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px Tahoma';
        ctx.textAlign = 'center';
        ctx.fillText('ПАУЗА', canvas.width / 2, canvas.height / 2 + 5);
    }
}

function tetrisTick() {
    if (tetrisPaused || tetrisGameOver || !tetrisPiece) return;
    if (!tetrisCollides(tetrisBoard, tetrisPiece, 0, 1)) {
        tetrisPiece.y++;
    } else {
        tetrisMerge(tetrisBoard, tetrisPiece);
        tetrisClearLines();
        tetrisPiece = tetrisNext || tetrisRandomPiece();
        tetrisNext = tetrisRandomPiece();
        if (tetrisCollides(tetrisBoard, tetrisPiece)) {
            tetrisGameOver = true;
            stopTetris(false);
        }
    }
    tetrisDraw();
}

function tetrisRestartLoop() {
    if (tetrisTimer) clearInterval(tetrisTimer);
    const speed = Math.max(120, 600 - (tetrisLevel - 1) * 50);
    tetrisTimer = setInterval(tetrisTick, speed);
}

function startTetris() {
    tetrisBoard = tetrisEmptyBoard();
    tetrisPiece = tetrisRandomPiece();
    tetrisNext = tetrisRandomPiece();
    tetrisScore = 0; tetrisLines = 0; tetrisLevel = 1;
    tetrisPaused = false; tetrisGameOver = false;
    document.getElementById('tetris-score').innerText = '0';
    document.getElementById('tetris-lines').innerText = '0';
    document.getElementById('tetris-level').innerText = '1';
    tetrisRestartLoop();
    tetrisDraw();
    const canvas = document.getElementById('tetris-canvas');
    if (canvas) canvas.focus();
    if (!tetrisKeysBound) {
        tetrisKeysBound = true;
        document.addEventListener('keydown', tetrisKeyHandler);
    }
}

function pauseTetris() {
    if (tetrisGameOver) return;
    tetrisPaused = !tetrisPaused;
    tetrisDraw();
}

function stopTetris(clearTimer = true) {
    if (clearTimer && tetrisTimer) {
        clearInterval(tetrisTimer);
        tetrisTimer = null;
    }
}

function tetrisKeyHandler(e) {
    const win = document.getElementById('window-tetris');
    if (!win || !win.classList.contains('window-open') || win.classList.contains('minimized')) return;
    if (tetrisGameOver || !tetrisPiece) return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', ' ', 'KeyX'].includes(e.code) || e.key === 'x') {
        e.preventDefault();
    }
    if (tetrisPaused && e.code !== 'KeyP') return;
    if (e.code === 'ArrowLeft' && !tetrisCollides(tetrisBoard, tetrisPiece, -1, 0)) tetrisPiece.x--;
    else if (e.code === 'ArrowRight' && !tetrisCollides(tetrisBoard, tetrisPiece, 1, 0)) tetrisPiece.x++;
    else if (e.code === 'ArrowDown' && !tetrisCollides(tetrisBoard, tetrisPiece, 0, 1)) {
        tetrisPiece.y++;
        tetrisScore += 1;
        document.getElementById('tetris-score').innerText = tetrisScore;
    } else if (e.code === 'ArrowUp' || e.code === 'KeyX') {
        const rotated = tetrisRotate(tetrisPiece.shape);
        if (!tetrisCollides(tetrisBoard, tetrisPiece, 0, 0, rotated)) tetrisPiece.shape = rotated;
    } else if (e.code === 'Space') {
        while (!tetrisCollides(tetrisBoard, tetrisPiece, 0, 1)) {
            tetrisPiece.y++;
            tetrisScore += 2;
        }
        document.getElementById('tetris-score').innerText = tetrisScore;
        tetrisTick();
    } else if (e.code === 'KeyP') {
        pauseTetris();
    }
    tetrisDraw();
}

function initTetrisTouch() {
    const canvas = document.getElementById('tetris-canvas');
    if (!canvas) return;
    let touchStartX = 0, touchStartY = 0;
    let touchStartTime = 0;

    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const t = e.touches[0];
        touchStartX = t.clientX;
        touchStartY = t.clientY;
        touchStartTime = Date.now();
    }, { passive: false });

    canvas.addEventListener('touchend', (e) => {
        e.preventDefault();
        const t = e.changedTouches[0];
        const dx = t.clientX - touchStartX;
        const dy = t.clientY - touchStartY;
        const dt = Date.now() - touchStartTime;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);

        if (dt < 200 && absDx < 20 && absDy < 20) {
            if (!tetrisGameOver && tetrisPiece) {
                const rotated = tetrisRotate(tetrisPiece.shape);
                if (!tetrisCollides(tetrisBoard, tetrisPiece, 0, 0, rotated)) tetrisPiece.shape = rotated;
                tetrisDraw();
            }
            return;
        }

        if (absDx > absDy) {
            if (dx > 30 && !tetrisCollides(tetrisBoard, tetrisPiece, 1, 0)) tetrisPiece.x++;
            else if (dx < -30 && !tetrisCollides(tetrisBoard, tetrisPiece, -1, 0)) tetrisPiece.x--;
        } else {
            if (dy > 40) {
                while (!tetrisCollides(tetrisBoard, tetrisPiece, 0, 1)) {
                    tetrisPiece.y++;
                    tetrisScore += 2;
                }
                document.getElementById('tetris-score').innerText = tetrisScore;
                tetrisTick();
            } else if (dy > 15) {
                if (!tetrisCollides(tetrisBoard, tetrisPiece, 0, 1)) {
                    tetrisPiece.y++;
                    tetrisScore += 1;
                    document.getElementById('tetris-score').innerText = tetrisScore;
                }
            }
        }
        tetrisDraw();
    }, { passive: false });
}
initTetrisTouch();

