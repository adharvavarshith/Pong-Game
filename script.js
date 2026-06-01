// Game Variables
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let gameMode = 'single'; // 'single' or 'multi'
let gameActive = true;
let gameStarted = false;

// Game Objects
const paddleWidth = 10;
const paddleHeight = 80;
const ballRadius = 8;

// Player 1 Paddle (Left)
const player1 = {
    x: 10,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0,
    maxSpeed: 6,
    score: 0,
    color: '#FF6B6B'
};

// Player 2 / AI Paddle (Right)
const player2 = {
    x: canvas.width - paddleWidth - 10,
    y: canvas.height / 2 - paddleHeight / 2,
    width: paddleWidth,
    height: paddleHeight,
    dy: 0,
    maxSpeed: 5,
    score: 0,
    color: '#4ECDC4',
    aiSpeed: 4
};

// Ball
const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: ballRadius,
    dx: 5,
    dy: 5,
    maxSpeed: 8,
    color: '#FFD93D'
};

// Input Handling
const keys = {};
const mouse = {
    y: canvas.height / 2
};

window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (e.key === ' ' && !gameStarted) {
        gameStarted = true;
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.y = e.clientY - rect.top;
});

// Game Functions
function startGame(mode) {
    gameMode = mode;
    gameActive = true;
    gameStarted = false;
    
    document.getElementById('modeSelector').style.display = 'none';
    document.getElementById('gameContainer').style.display = 'block';
    
    if (mode === 'single') {
        document.getElementById('player2Name').textContent = '🤖 AI';
        document.getElementById('player2Controls').textContent = 'AI Controls:';
        document.getElementById('player2Info').textContent = 'Automatically Controlled';
    } else {
        document.getElementById('player2Name').textContent = 'Player 2';
        document.getElementById('player2Controls').textContent = 'Player 2 Controls:';
        document.getElementById('player2Info').textContent = '⬆️⬇️ W/S Keys';
    }
    
    resetGameState();
    gameLoop();
}

function resetGameState() {
    player1.y = canvas.height / 2 - paddleHeight / 2;
    player1.dy = 0;
    player2.y = canvas.height / 2 - paddleHeight / 2;
    player2.dy = 0;
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * 5;
    ball.dy = (Math.random() > 0.5 ? 1 : -1) * 5;
    gameStarted = false;
    updateStatus('Press SPACE or move mouse to start!');
}

function resetGame() {
    player1.score = 0;
    player2.score = 0;
    document.getElementById('score1').textContent = '0';
    document.getElementById('score2').textContent = '0';
    resetGameState();
}

function backToMenu() {
    gameActive = false;
    document.getElementById('modeSelector').style.display = 'block';
    document.getElementById('gameContainer').style.display = 'none';
}

function updateStatus(message) {
    document.getElementById('gameStatus').textContent = message;
}

// Update Game State
function updateGame() {
    if (!gameStarted) return;

    // Player 1 Movement (Mouse or Arrow Keys)
    if (keys['ArrowUp'] || keys['w'] || keys['W']) {
        player1.dy = -player1.maxSpeed;
    } else if (keys['ArrowDown'] || keys['s'] || keys['S']) {
        player1.dy = player1.maxSpeed;
    } else {
        // Smooth mouse tracking
        const targetY = mouse.y - paddleHeight / 2;
        const diff = targetY - player1.y;
        if (Math.abs(diff) > 2) {
            player1.dy = Math.max(-player1.maxSpeed, Math.min(player1.maxSpeed, diff * 0.1));
        } else {
            player1.dy = 0;
        }
    }

    // Player 2 Movement
    if (gameMode === 'multi') {
        // Two-player mode
        if (keys['w'] || keys['W']) {
            player2.dy = -player2.maxSpeed;
        } else if (keys['s'] || keys['S']) {
            player2.dy = player2.maxSpeed;
        } else {
            player2.dy = 0;
        }
    } else {
        // AI mode
        const paddleCenter = player2.y + paddleHeight / 2;
        const ballCenter = ball.y;
        const diff = ballCenter - paddleCenter;
        
        if (Math.abs(diff) > 5) {
            player2.dy = diff > 0 ? player2.aiSpeed : -player2.aiSpeed;
        } else {
            player2.dy = 0;
        }
    }

    // Update Paddle Positions
    player1.y += player1.dy;
    player2.y += player2.dy;

    // Boundary Check for Paddles
    if (player1.y < 0) player1.y = 0;
    if (player1.y + paddleHeight > canvas.height) player1.y = canvas.height - paddleHeight;
    if (player2.y < 0) player2.y = 0;
    if (player2.y + paddleHeight > canvas.height) player2.y = canvas.height - paddleHeight;

    // Update Ball Position
    ball.x += ball.dx;
    ball.y += ball.dy;

    // Ball Collision with Top and Bottom Walls
    if (ball.y - ball.radius < 0 || ball.y + ball.radius > canvas.height) {
        ball.dy = -ball.dy;
        ball.y = ball.y - ball.radius < 0 ? ball.radius : canvas.height - ball.radius;
    }

    // Ball Collision with Paddles
    if (
        ball.x - ball.radius < player1.x + player1.width &&
        ball.y > player1.y &&
        ball.y < player1.y + paddleHeight
    ) {
        ball.dx = -ball.dx;
        ball.x = player1.x + player1.width + ball.radius;
        
        // Add spin based on paddle position
        const hitPos = (ball.y - (player1.y + paddleHeight / 2)) / (paddleHeight / 2);
        ball.dy += hitPos * 3;
        limitBallSpeed();
    }

    if (
        ball.x + ball.radius > player2.x &&
        ball.y > player2.y &&
        ball.y < player2.y + paddleHeight
    ) {
        ball.dx = -ball.dx;
        ball.x = player2.x - ball.radius;
        
        // Add spin based on paddle position
        const hitPos = (ball.y - (player2.y + paddleHeight / 2)) / (paddleHeight / 2);
        ball.dy += hitPos * 3;
        limitBallSpeed();
    }

    // Ball Out of Bounds (Scoring)
    if (ball.x - ball.radius < 0) {
        player2.score++;
        document.getElementById('score2').textContent = player2.score;
        resetBall();
    } else if (ball.x + ball.radius > canvas.width) {
        player1.score++;
        document.getElementById('score1').textContent = player1.score;
        resetBall();
    }
}

function limitBallSpeed() {
    const speed = Math.sqrt(ball.dx * ball.dx + ball.dy * ball.dy);
    if (speed > ball.maxSpeed) {
        ball.dx = (ball.dx / speed) * ball.maxSpeed;
        ball.dy = (ball.dy / speed) * ball.maxSpeed;
    }
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.dx = (Math.random() > 0.5 ? 1 : -1) * 5;
    ball.dy = (Math.random() > 0.5 ? 1 : -1) * 5;
    gameStarted = false;
    updateStatus('Press SPACE or move mouse to continue!');
}

// Drawing Functions
function drawPaddle(paddle) {
    // Paddle body with gradient
    const gradient = ctx.createLinearGradient(paddle.x, paddle.y, paddle.x + paddle.width, paddle.y);
    gradient.addColorStop(0, paddle.color);
    gradient.addColorStop(1, '#fff');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
    
    // Paddle highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(paddle.x, paddle.y, paddle.width, paddle.height);
}

function drawBall() {
    // Ball with gradient
    const gradient = ctx.createRadialGradient(ball.x - 2, ball.y - 2, 0, ball.x, ball.y, ball.radius);
    gradient.addColorStop(0, '#FFE66D');
    gradient.addColorStop(1, ball.color);
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
    
    // Ball highlight
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.stroke();
}

function drawCenterLine() {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

function drawGame() {
    // Clear canvas
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Draw center line
    drawCenterLine();
    
    // Draw paddles
    drawPaddle(player1);
    drawPaddle(player2);
    
    // Draw ball
    drawBall();
    
    // Draw border
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 0, canvas.width, canvas.height);
}

function gameLoop() {
    updateGame();
    drawGame();
    
    if (gameActive) {
        requestAnimationFrame(gameLoop);
    }
}

// Initialize
window.addEventListener('load', () => {
    updateStatus('Select a game mode to start');
});

