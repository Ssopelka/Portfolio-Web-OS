/**
 * snake.js
 * Игра «Змейка»: сетка 20×20 клеток по 20px (canvas 400×400),
 * управление стрелками/WASD, ускорение по мере роста очков,
 * рекорд сохраняется в localStorage.
 */

const SNAKE_COLS = 20, SNAKE_ROWS = 20, SNAKE_SIZE = 20;
const SNAKE_BEST_KEY = 'webos-snake-best-score';

let snakeBody = [];
let snakeDir = { x: 1, y: 0 };
let snakeNextDir = { x: 1, y: 0 };
let snakeFood = null;
let snakeScore = 0;
let snakeBest = 0;
let snakeSpeedLevel = 1;
let snakeTimer = null, snakePaused = false, snakeGameOver = false;
let snakeKeysBound = false;
let snakeStarted = false;

function snakeLoadBest() {
    try {
        const v = parseInt(localStorage.getItem(SNAKE_BEST_KEY), 10);
        snakeBest = Number.isFinite(v) ? v : 0;
    } catch (e) {
        snakeBest = 0;
    }
    const el = document.getElementById('snake-best');
    if (el) el.innerText = snakeBest;
}

function snakeSaveBest() {
    try { localStorage.setItem(SNAKE_BEST_KEY, String(snakeBest)); } catch (e) {}
}

function snakeRandomFood() {
    let pos;
    do {
        pos = {
            x: Math.floor(Math.random() * SNAKE_COLS),
            y: Math.floor(Math.random() * SNAKE_ROWS)
        };
    } while (snakeBody.some(s => s.x === pos.x && s.y === pos.y));
    return pos;
}

function snakeDraw() {
    const canvas = document.getElementById('snake-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    for (let x = 0; x <= SNAKE_COLS; x++) {
        ctx.beginPath(); ctx.moveTo(x * SNAKE_SIZE, 0); ctx.lineTo(x * SNAKE_SIZE, SNAKE_ROWS * SNAKE_SIZE); ctx.stroke();
    }
    for (let y = 0; y <= SNAKE_ROWS; y++) {
        ctx.beginPath(); ctx.moveTo(0, y * SNAKE_SIZE); ctx.lineTo(SNAKE_COLS * SNAKE_SIZE, y * SNAKE_SIZE); ctx.stroke();
    }

    if (snakeFood) {
        ctx.fillStyle = '#ef4444';
        const cx = snakeFood.x * SNAKE_SIZE + SNAKE_SIZE / 2;
        const cy = snakeFood.y * SNAKE_SIZE + SNAKE_SIZE / 2;
        ctx.beginPath();
        ctx.arc(cx, cy, SNAKE_SIZE / 2 - 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.beginPath();
        ctx.arc(cx - 3, cy - 3, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    snakeBody.forEach((seg, i) => {
        const isHead = i === 0;
        ctx.fillStyle = isHead ? '#4ade80' : '#22c55e';
        ctx.fillRect(seg.x * SNAKE_SIZE + 1, seg.y * SNAKE_SIZE + 1, SNAKE_SIZE - 2, SNAKE_SIZE - 2);
        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.fillRect(seg.x * SNAKE_SIZE + 1, seg.y * SNAKE_SIZE + 1, SNAKE_SIZE - 2, 3);
    });

    if (snakeGameOver) {
        ctx.fillStyle = 'rgba(0,0,0,0.65)';
        ctx.fillRect(0, canvas.height / 2 - 30, canvas.width, 60);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 18px Tahoma';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 + 6);
    } else if (snakePaused) {
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.fillRect(0, canvas.height / 2 - 25, canvas.width, 50);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 16px Tahoma';
        ctx.textAlign = 'center';
        ctx.fillText('ПАУЗА', canvas.width / 2, canvas.height / 2 + 5);
    }
}

function snakeTick() {
    if (snakePaused || snakeGameOver) return;

    snakeDir = snakeNextDir;
    const head = snakeBody[0];
    const newHead = { x: head.x + snakeDir.x, y: head.y + snakeDir.y };

    const hitsWall = newHead.x < 0 || newHead.x >= SNAKE_COLS || newHead.y < 0 || newHead.y >= SNAKE_ROWS;
    const hitsSelf = snakeBody.some(s => s.x === newHead.x && s.y === newHead.y);

    if (hitsWall || hitsSelf) {
        snakeGameOver = true;
        if (snakeScore > snakeBest) {
            snakeBest = snakeScore;
            snakeSaveBest();
            const el = document.getElementById('snake-best');
            if (el) el.innerText = snakeBest;
        }
        stopSnake(false);
        snakeDraw();
        return;
    }

    snakeBody.unshift(newHead);

    if (snakeFood && newHead.x === snakeFood.x && newHead.y === snakeFood.y) {
        snakeScore += 10;
        document.getElementById('snake-score').innerText = snakeScore;
        const newLevel = Math.floor(snakeScore / 50) + 1;
        if (newLevel !== snakeSpeedLevel) {
            snakeSpeedLevel = newLevel;
            document.getElementById('snake-speed').innerText = snakeSpeedLevel;
            snakeRestartLoop();
        }
        snakeFood = snakeRandomFood();
    } else {
        snakeBody.pop();
    }

    snakeDraw();
}

function snakeRestartLoop() {
    if (snakeTimer) clearInterval(snakeTimer);
    const speed = Math.max(60, 140 - (snakeSpeedLevel - 1) * 12);
    snakeTimer = setInterval(snakeTick, speed);
}

function startSnake() {
    snakeLoadBest();
    const midX = Math.floor(SNAKE_COLS / 2);
    const midY = Math.floor(SNAKE_ROWS / 2);
    snakeBody = [{ x: midX, y: midY }, { x: midX - 1, y: midY }, { x: midX - 2, y: midY }];
    snakeDir = { x: 1, y: 0 };
    snakeNextDir = { x: 1, y: 0 };
    snakeScore = 0;
    snakeSpeedLevel = 1;
    snakePaused = false;
    snakeGameOver = false;
    snakeStarted = true;
    snakeFood = snakeRandomFood();

    document.getElementById('snake-score').innerText = '0';
    document.getElementById('snake-speed').innerText = '1';

    snakeRestartLoop();
    snakeDraw();

    const canvas = document.getElementById('snake-canvas');
    if (canvas) canvas.focus();

    if (!snakeKeysBound) {
        snakeKeysBound = true;
        document.addEventListener('keydown', snakeKeyHandler);
    }
}

function pauseSnake() {
    if (snakeGameOver || !snakeStarted) return;
    snakePaused = !snakePaused;
    snakeDraw();
}

function stopSnake(clearTimer = true) {
    if (clearTimer && snakeTimer) {
        clearInterval(snakeTimer);
        snakeTimer = null;
    }
}

function snakeKeyHandler(e) {
    const win = document.getElementById('window-snake');
    if (!win || !win.classList.contains('window-open') || win.classList.contains('minimized')) return;
    if (!snakeStarted || snakeGameOver) return;

    const keysUsed = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS', 'Space'];
    if (keysUsed.includes(e.code)) e.preventDefault();

    if (e.code === 'Space') {
        pauseSnake();
        return;
    }
    if (snakePaused) return;

    const goingHorizontally = snakeDir.x !== 0;
    const goingVertically = snakeDir.y !== 0;

    if ((e.code === 'ArrowLeft' || e.code === 'KeyA') && !goingHorizontally) {
        snakeNextDir = { x: -1, y: 0 };
    } else if ((e.code === 'ArrowRight' || e.code === 'KeyD') && !goingHorizontally) {
        snakeNextDir = { x: 1, y: 0 };
    } else if ((e.code === 'ArrowUp' || e.code === 'KeyW') && !goingVertically) {
        snakeNextDir = { x: 0, y: -1 };
    } else if ((e.code === 'ArrowDown' || e.code === 'KeyS') && !goingVertically) {
        snakeNextDir = { x: 0, y: 1 };
    }
}

function initSnakeTouch() {
    const canvas = document.getElementById('snake-canvas');
    if (!canvas) return;
    let touchStartX = 0, touchStartY = 0;

    canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const t = e.touches[0];
        touchStartX = t.clientX;
        touchStartY = t.clientY;
    }, { passive: false });

    canvas.addEventListener('touchend', (e) => {
        e.preventDefault();
        const t = e.changedTouches[0];
        const dx = t.clientX - touchStartX;
        const dy = t.clientY - touchStartY;
        const absDx = Math.abs(dx);
        const absDy = Math.abs(dy);

        if (absDx < 20 && absDy < 20) {
            pauseSnake();
            return;
        }

        const goingHorizontally = snakeDir.x !== 0;
        const goingVertically = snakeDir.y !== 0;

        if (absDx > absDy) {
            if (dx > 20 && !goingHorizontally) snakeNextDir = { x: 1, y: 0 };
            else if (dx < -20 && !goingHorizontally) snakeNextDir = { x: -1, y: 0 };
        } else {
            if (dy > 20 && !goingVertically) snakeNextDir = { x: 0, y: 1 };
            else if (dy < -20 && !goingVertically) snakeNextDir = { x: 0, y: -1 };
        }
    }, { passive: false });
}
initSnakeTouch();