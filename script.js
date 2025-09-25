const CANVAS_SIZE = 400;            // largura/altura em px
const GRID = 20;                    // grid GRID X GRID 
const CELL = CANVAS_SIZE / GRID;       
const BASE_INTERVAL_MS = 150;       // menor = mais rápido
const WRAP_WALLS = false;           // true => atravessa paredes  
const START_LENGTH = 5;             // tamanho inicial

// progressão velocidade: a cada N comidas, acelera
const FOODS_PER_SPEED = 5;
const SPEED_STEP_MS = 12;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('best');
const speedEl = document.getElementById('speed');
const msgEl = document.getElementById('msg');

const btnStart = document.getElementById('btnStart');
const btnPause = document.getElementById('btnPause');
const btnReset = document.getElementById('btnReset');

let snake, dir, nextDir, food, running, paused, timer, intervalMs, foodsEaten, speedLvl, score, best;

function randInt(max) {
    return Math.floor(Math.random() * max);
}

function randomCellNotInSnake() {
    let c;
    do {
        c = { x: randInt(GRID), y: randInt(GRID) };
    } while (snake.some(seg => seg.x === c.x && seg.y === c.y));
    return c;
}

function same(a, b) {
    return a.x === b.x && a.y === b.y;
}

function reset() {
    const startX = Math.floor(GRID / 2);
    const startY = Math.floor(GRID / 2);

    snake = [];
    for (let i = 0; i < START_LENGTH; i++) {
        snake.push({ x: startX - i, y: startY });
    }

    dir = { x: 1, y: 0 };
    nextDir = { ...dir };
    food = randomCellNotInSnake();
    running = false;
    paused = false;
    foodsEaten = 0;
    speedLv1 = 1;
    intervalMs = BASE_INTERVAL_MS;
    score = 0;
    best = Number(localStorage.getItem('snake_best') || 0);
    updateHUD();
    clearInterval(timer);
    draw();
    msgEl.textContent = 'Pressione Iniciar (ou espaço) para começar.';
}

function start() {
    if (running && paused) {
        resume();
        return;
    }
    if (running) {
        return;
    }

    running = true;
    paused = false;
    msgEl.textContent = '';
    loop();
}

function pause() {
    if (!running || paused) return;
    paused = true;
    clearInterval(timer);
    msgEl.textContent = 'Jogo pausado (Pressione espaço para continuar).';
}

function resume() {
    if (!running || !paused) return;
    paused = false;
    msgEl.textContent = '';
    loop();
}

function restart() {
    reset();
    start();
}

function loop() {
    clearInterval(timer);
    timer = setInterval(step, intervalMs);
}

function step() {
    if ((nextDir.x !== -dir.x) || (nextDir.y !== dir.y)) {
        dir = nextDir;
    }

    let head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    if (WRAP_WALLS) {
        head.x = (head.x + GRID) % GRID;
        head.y = (head.y + GRID) % GRID;
    } else {
        if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID) {
            return gameOver();
        }
    }

    if (snake.some(seg => same(seg, head))) {
        return gameOver();
    }

    snake.unshift(head);

    if (same(head, food)) {
        score++;
        foodsEaten++;
        food = randomCellNotInSnake();

        if (foodsEaten % FOODS_PER_SPEED === 0) {
            speedLv1++;
            intervalMs = Math.max(60, intervalMs - SPEED_STEP_MS);
            loop();
        }
    } else {
        snake.pop();
    }

    updateHUD();
    draw();
}

function gameOver() {
    running = false;
    clearInterval(timer);
    msgEl.textContent = 'Game Over. Clique em Reiniciar ou pressione espaço.';
    if (score > best) {
        best = score;
        localStorage.setItem('snake_best', String(best));
        updateHUD();
    }
}

function draw() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    ctx.strokeStyle = 'rgba(28, 255, 102, 0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i < GRID; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL + 0.5, 0);
        ctx.lineTo(i * CELL + 0.5, CANVAS_SIZE);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, i * CELL + 0.5);
        ctx.lineTo(CANVAS_SIZE, i * CELL + 0.5);
        ctx.stroke();
    }

    
    ctx.fillStyle = '#1cff66';
    ctx.beginPath();
    const cx = food.x * CELL + CELL / 2;
    const cy = food.y * CELL + CELL / 2;
    ctx.arc(cx, cy, CELL * 0.3, 0, Math.PI * 2);
    ctx.fill();

    
    ctx.fillStyle = '#30ff85';
    snake.forEach((seg, i) => {
        const x = seg.x * CELL;
        const y = seg.y * CELL;
        ctx.fillRect(x, y, CELL, CELL);

        ctx.strokeStyle = 'rgba(28,255,102,.35)';
        ctx.strokeRect(x + 0.5, y + 0.5, CELL - 1, CELL - 1);
    });
}

function updateHUD() {
    scoreEl.textContent = String(score);
    bestEl.textContent = String(best);
    speedEl.textContent = String(speedLvl);
}

function setDir(dx, dy) {
    if (dx === -dir.x && dy === -dir.y) return;
    nextDir = { x: dx, y: dy };
}

window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
    }

    if (e.key === 'ArrowUp') setDir(0, -1);
    if (e.key === 'ArrowDown') setDir(0, 1);
    if (e.key === 'ArrowLeft') setDir(-1, 0);
    if (e.key === 'ArrowRight') setDir(1, 0);

    if (e.key === ' ') {
        if (!running && msgEl.textContent.startsWith('Game Over')) {
            restart();  
        } else if (!running) {
            start();
        } else if (!paused) {
            pause();
        } else {
            resume();
        }
    }
});

btnStart.addEventListener('click', start);
btnPause.addEventListener('click', pause);
btnReset.addEventListener('click', restart);

reset();
