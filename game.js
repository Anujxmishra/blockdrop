// ======================================
// BLOCKDROP - TETRIS GAME
// ======================================

// 1. GAME CONFIGURATION

const canvas = document.getElementById("game-board");
const ctx = canvas.getContext("2d");

const nextCanvas = document.getElementById("next-canvas");
const nextCtx = nextCanvas.getContext("2d");

const holdCanvas = document.getElementById("hold-canvas");
const holdCtx = holdCanvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const levelDisplay = document.getElementById("level");
const linesDisplay = document.getElementById("lines");

const gameMessage = document.getElementById("game-message");
const startButton = document.getElementById("start-btn");
const pauseButton = document.getElementById("pause-btn");
const restartButton = document.getElementById("restart-btn");

const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 30;

const COLORS = {
    I: "#38bdf8",
    J: "#3b82f6",
    L: "#f97316",
    O: "#facc15",
    S: "#22c55e",
    T: "#a78bfa",
    Z: "#ef4444"
};

// 2. TETRIS SHAPES

const SHAPES = {
    I: [
        [0, 0, 0, 0],
        [1, 1, 1, 1],
        [0, 0, 0, 0],
        [0, 0, 0, 0]
    ],

    J: [
        [1, 0, 0],
        [1, 1, 1],
        [0, 0, 0]
    ],

    L: [
        [0, 0, 1],
        [1, 1, 1],
        [0, 0, 0]
    ],

    O: [
        [1, 1],
        [1, 1]
    ],

    S: [
        [0, 1, 1],
        [1, 1, 0],
        [0, 0, 0]
    ],

    T: [
        [0, 1, 0],
        [1, 1, 1],
        [0, 0, 0]
    ],

    Z: [
        [1, 1, 0],
        [0, 1, 1],
        [0, 0, 0]
    ]
};

// 3. GAME VARIABLES

let board = [];
let activePiece = null;
let nextPiece = null; 

let heldPiece = null;
let canSkip = true;

let score = 0;
let level = 1;
let lines = 0;

let gameStarted = false;
let gameOver = false;
let paused = false;

let dropCounter = 0;
let lastTime = 0;
let animationId = null;

// 4. CREATE EMPTY BOARD

function createBoard() {
    return Array.from(
        { length: ROWS },
        () => Array(COLS).fill(null)
    );
}

// 5. CREATE RANDOM PIECE

function createPiece() {
    const types = Object.keys(SHAPES);

    const type = types[
        Math.floor(Math.random() * types.length)
    ];

    return {
        type: type,
        shape: SHAPES[type].map(row => [...row]),
        color: COLORS[type],
        x: 0,
        y: 0
    };
}

// 6. SPAWN NEW PIECE

function spawnPiece() {
    canSkip = true;
    activePiece = nextPiece || createPiece();
    nextPiece = createPiece();

    activePiece.x = Math.floor(
        (COLS - activePiece.shape[0].length) / 2
    );

    activePiece.y = 0;

    drawNextPiece();

    if (collides(
        activePiece.shape,
        activePiece.x,
        activePiece.y
    )) {
        endGame();
    }
}
// SKIP / SWAP BLOCK

function skipBlock() {
    if (!gameStarted || paused || gameOver || !activePiece || !canSkip) {
        return;
    }

    const currentPiece = activePiece;

    if (heldPiece === null) {
        // First skip: Store current block
        heldPiece = currentPiece;
        activePiece = nextPiece;
        nextPiece = createPiece();
    } else {
        // Second skip: Swap blocks
        activePiece = heldPiece;
        heldPiece = currentPiece;
    }

    activePiece.x = Math.floor(
        (COLS - activePiece.shape[0].length) / 2
    );

    activePiece.y = 0;

    canSkip = false;

    drawNextPiece();
    drawHeldPiece();

    if (collides(
        activePiece.shape,
        activePiece.x,
        activePiece.y
    )) {
        endGame();
    }

    drawBoard();
}

// 7. COLLISION DETECTION

function collides(shape, offsetX, offsetY) {
    for (let y = 0; y < shape.length; y++) {
        for (let x = 0; x < shape[y].length; x++) {

            if (!shape[y][x]) continue;

            const newX = offsetX + x;
            const newY = offsetY + y;

            if (
                newX < 0 ||
                newX >= COLS ||
                newY >= ROWS
            ) {
                return true;
            }

            if (
                newY >= 0 &&
                board[newY][newX] !== null
            ) {
                return true;
            }
        }
    }

    return false;
}

// 8. MOVE PIECE

function movePiece(direction) {
    if (!gameStarted || paused || gameOver) return;

    if (!collides(
        activePiece.shape,
        activePiece.x + direction,
        activePiece.y
    )) {
        activePiece.x += direction;
    }
}

// 9. ROTATE PIECE

function rotateMatrix(matrix) {
    const rotated = matrix[0].map((_, index) =>
        matrix.map(row => row[index]).reverse()
    );

    return rotated;
}

function rotatePiece() {
    if (!gameStarted || paused || gameOver) return;

    const rotated = rotateMatrix(activePiece.shape);

    // Try small horizontal adjustments if rotation is blocked
    const adjustments = [0, -1, 1, -2, 2];

    for (const adjustment of adjustments) {
        if (!collides(
            rotated,
            activePiece.x + adjustment,
            activePiece.y
        )) {
            activePiece.shape = rotated;
            activePiece.x += adjustment;
            return;
        }
    }
}

// 10. MOVE PIECE DOWN

function dropPiece() {
    if (!gameStarted || paused || gameOver) return;

    if (!collides(
        activePiece.shape,
        activePiece.x,
        activePiece.y + 1
    )) {
        activePiece.y++;
        score += 1;
        updateStats();
    } else {
        lockPiece();
    }
}

// 11. HARD DROP

function hardDrop() {
    if (!gameStarted || paused || gameOver) return;

    let distance = 0;

    while (!collides(
        activePiece.shape,
        activePiece.x,
        activePiece.y + 1
    )) {
        activePiece.y++;
        distance++;
    }

    score += distance * 2;

    updateStats();
    lockPiece();
}

// 12. LOCK PIECE INTO BOARD

function lockPiece() {
    activePiece.shape.forEach((row, y) => {
        row.forEach((value, x) => {

            if (value) {
                const boardY = activePiece.y + y;
                const boardX = activePiece.x + x;

                if (boardY < 0) {
                    endGame();
                    return;
                }

                board[boardY][boardX] =
                    activePiece.color;
            }
        });
    });

    clearLines();

    if (!gameOver) {
        spawnPiece();
    }
}

// 13. CLEAR COMPLETED LINES

function clearLines() {
    let cleared = 0;

    board = board.filter(row => {
        if (row.every(cell => cell !== null)) {
            cleared++;
            return false;
        }

        return true;
    });

    for (let i = 0; i < cleared; i++) {
        board.unshift(Array(COLS).fill(null));
    }

    if (cleared > 0) {
        const points = [0, 100, 300, 500, 800];

        score += points[cleared] * level;
        lines += cleared;

        level = Math.floor(lines / 10) + 1;

        updateStats();
    }
}

// 14. UPDATE SCORE AND LEVEL

function updateStats() {
    scoreDisplay.textContent = score;
    levelDisplay.textContent = level;
    linesDisplay.textContent = lines;
}

// 15. DRAW A BLOCK

function drawBlock(context, x, y, size, color) {
    context.fillStyle = color;

    context.fillRect(
        x * size,
        y * size,
        size,
        size
    );

    context.strokeStyle = "#080e1c";
    context.lineWidth = 2;

    context.strokeRect(
        x * size,
        y * size,
        size,
        size
    );

    context.fillStyle = "rgba(255,255,255,0.15)";

    context.fillRect(
        x * size + 3,
        y * size + 3,
        size - 6,
        3
    );
}

// 16. DRAW GAME BOARD

function drawBoard() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#101827";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    // Draw grid
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1;

    for (let x = 0; x <= COLS; x++) {
        ctx.beginPath();
        ctx.moveTo(x * BLOCK_SIZE, 0);
        ctx.lineTo(x * BLOCK_SIZE, canvas.height);
        ctx.stroke();
    }

    for (let y = 0; y <= ROWS; y++) {
        ctx.beginPath();
        ctx.moveTo(0, y * BLOCK_SIZE);
        ctx.lineTo(canvas.width, y * BLOCK_SIZE);
        ctx.stroke();
    }

    // Draw locked blocks
    board.forEach((row, y) => {
        row.forEach((color, x) => {
            if (color) {
                drawBlock(
                    ctx, x, y, BLOCK_SIZE, color
                );
            }
        });
    });

    // Draw active piece
    if (activePiece) {
        activePiece.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value) {
                    drawBlock(
                        ctx,
                        activePiece.x + x,
                        activePiece.y + y,
                        BLOCK_SIZE,
                        activePiece.color
                    );
                }
            });
        });
    }
}

// 17. DRAW NEXT PIECE

function drawNextPiece() {
    nextCtx.clearRect(
        0,
        0,
        nextCanvas.width,
        nextCanvas.height
    );

    if (!nextPiece) return;

    const size = 24;
    const shape = nextPiece.shape;

    const offsetX = (
        nextCanvas.width - shape[0].length * size
    ) / 2;

    const offsetY = (
        nextCanvas.height - shape.length * size
    ) / 2;

    shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value) {
                nextCtx.fillStyle = nextPiece.color;

                nextCtx.fillRect(
                    offsetX + x * size,
                    offsetY + y * size,
                    size,
                    size
                );

                nextCtx.strokeStyle = "#080e1c";

                nextCtx.strokeRect(
                    offsetX + x * size,
                    offsetY + y * size,
                    size,
                    size
                );
            }
        });
    });
}

// DRAW HOLD BLOCK

function drawHeldPiece() {
    holdCtx.clearRect(
        0,
        0,
        holdCanvas.width,
        holdCanvas.height
    );

    if (!heldPiece) return;

    const size = 24;
    const shape = heldPiece.shape;

    const offsetX =
        (holdCanvas.width - shape[0].length * size) / 2;

    const offsetY =
        (holdCanvas.height - shape.length * size) / 2;

    shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value) {
                holdCtx.fillStyle = heldPiece.color;

                holdCtx.fillRect(
                    offsetX + x * size,
                    offsetY + y * size,
                    size,
                    size
                );

                holdCtx.strokeStyle = "#080e1c";
                holdCtx.lineWidth = 2;

                holdCtx.strokeRect(
                    offsetX + x * size,
                    offsetY + y * size,
                    size,
                    size
                );
            }
        });
    });
}
// 18. GAME OVER

function endGame() {
    gameOver = true;
    gameStarted = false;

    showMessage(
        "GAME OVER",
        `Final Score: ${score}`,
        "PLAY AGAIN"
    );

    pauseButton.textContent = "⏸ Pause";
}

// 19. SHOW GAME MESSAGE

function showMessage(title, description, buttonText) {
    gameMessage.style.display = "flex";

    gameMessage.querySelector("h2").textContent = title;
    gameMessage.querySelector("p").textContent = description;

    startButton.textContent = buttonText;
}

// 20. START GAME

function startGame() {
    board = createBoard();

    score = 0;
    level = 1;
    lines = 0;

    heldPiece = null;
    canSkip = true;

    drawHeldPiece();

    gameOver = false;
    paused = false;
    gameStarted = true;

    dropCounter = 0;
    lastTime = 0;

    nextPiece = createPiece();

    updateStats();
    spawnPiece();

    gameMessage.style.display = "none";
    pauseButton.textContent = "⏸ Pause";

    if (animationId === null) {
        animationId = requestAnimationFrame(gameLoop);
    }
}

// 21. PAUSE AND RESUME

function togglePause() {
    if (!gameStarted || gameOver) return;

    paused = !paused;

    if (paused) {
        showMessage("PAUSED", "Take a break!", "RESUME");
        pauseButton.textContent = "▶ Resume";
    } else {
        gameMessage.style.display = "none";
        pauseButton.textContent = "⏸ Pause";
    }
}

// 22. GAME LOOP

function gameLoop(timestamp = 0) {
    if (!gameStarted || gameOver) {
        animationId = null;
        drawBoard();
        return;
    }

    if (lastTime === 0) {
        lastTime = timestamp;
    }

    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;

    if (!paused) {
        dropCounter += deltaTime;

        const dropInterval = Math.max(
            100,
            800 - (level - 1) * 70
        );

        if (dropCounter > dropInterval) {
            if (!collides(
                activePiece.shape,
                activePiece.x,
                activePiece.y + 1
            )) {
                activePiece.y++;
            } else {
                lockPiece();
            }

            dropCounter = 0;
        }
    }

    drawBoard();

    animationId = requestAnimationFrame(gameLoop);
}

// 23. KEYBOARD CONTROLS

document.addEventListener("keydown", event => {
    const keys = [
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        " "
    ];

    if (keys.includes(event.key)) {
        event.preventDefault();
    }

    if (event.key === "ArrowLeft") {
        movePiece(-1);
    }

    if (event.key === "ArrowRight") {
        movePiece(1);
    }

    if (event.key === "ArrowUp") {
        rotatePiece();
    }

    if (event.key === "ArrowDown") {
        dropPiece();
    }

    if (event.key === " ") {
        hardDrop();
    }

    if (event.key.toLowerCase() === "p") {
        togglePause();
    }

    if (event.key.toLowerCase() === "c") {
    skipBlock();
    }

    drawBoard();
});

// 24. BUTTON CONTROLS

startButton.addEventListener("click", () => {
    if (!gameStarted || gameOver) {
        startGame();
    } else if (paused) {
        togglePause();
    }
});

pauseButton.addEventListener("click", togglePause);

restartButton.addEventListener("click", startGame); 

// Skip button
document.getElementById("skip-btn")
    .addEventListener("click", skipBlock); 

// Mobile controls
document.getElementById("move-left")
    .addEventListener("click", () => movePiece(-1));

document.getElementById("move-right")
    .addEventListener("click", () => movePiece(1));

document.getElementById("rotate-piece")
    .addEventListener("click", rotatePiece);

document.getElementById("move-down")
    .addEventListener("click", dropPiece);

document.getElementById("hard-drop")
    .addEventListener("click", hardDrop);

// 25. INITIALIZE GAME

board = createBoard();
nextPiece = createPiece();

updateStats();
drawNextPiece();
drawHeldPiece();
drawBoard();

showMessage(
    "BLOCKDROP",
    "Ready to play?",
    "START GAME"
);

// Start animation loop
if (animationId === null) {
    animationId = requestAnimationFrame(gameLoop);
} 