const canvas = document.getElementById("myCanvas");
const ctx = canvas.getContext("2d");

const ballRadius = 10;
const paddleHeight = 10;
let paddleWidth = 80;

const brickRowCount = 5;
const brickColumnCount = 6;
const brickWidth = 75;
const brickHeight = 20;
const brickPadding = 10;
const brickOffsetTop = 60;
const brickOffsetLeft = 50;

const brickColors = ["red", "orange", "yellow", "green", "blue"];

let paddleX = (canvas.width - paddleWidth) / 2;
let rightPressed = false;
let leftPressed = false;

let balls = [];

function spawnBall(startX, startY, startDx, startDy) {
    balls.push({ x: startX, y: startY, dx: startDx, dy: startDy });
}

let score = 0;
let lives = 3;
let highScore = localStorage.getItem("BreakoutHighScore") || 0;
let isGameStarted = false;

let bricks = [];

function initBricks() {
    for (let c = 0; c < brickColumnCount; c++) {
        bricks[c] = [];
        for (let r = 0; r < brickRowCount; r++) {
            let rand = Math.random();
            let type = "Standard";
            let durability = 1;

            const isPerimeter = (r === 0 || r === brickRowCount - 1 || c === 0 || c === brickColumnCount - 1);

            if (isPerimeter && rand < 0.15) {
                type = "MultiBall";
                durability = 1;
            } else if (Math.random() < 0.05) {
                type = "Armored";
                durability = 2;
            }

            bricks[c][r] = { x: 0, y: 0, status: 1, type: type, durability: durability, colorIndex: r };
        }
    }
}

function resetGameSession() {
    balls = [];
    spawnBall(canvas.width / 2, canvas.height - ballRadius - paddleHeight - 5, 3, -3);
    paddleX = (canvas.width - paddleWidth) / 2;
    initBricks();
}
resetGameSession();

// Event Listeners
document.addEventListener("keydown", KeyDownHandler, false);
document.addEventListener("keyup", KeyUpHandler, false);
document.addEventListener("mousemove", MouseMoveHandler, false);

canvas.addEventListener("click", function(e) {
    if (!isGameStarted) {
        isGameStarted = true;
    }
});

function KeyDownHandler(e) {
    if (e.key === "Right" || e.key === "ArrowRight") rightPressed = true;
    else if (e.key === "Left" || e.key === "ArrowLeft") leftPressed = true;
}

function KeyUpHandler(e) {
    if (e.key === "Right" || e.key === "ArrowRight") rightPressed = false;
    else if (e.key === "Left" || e.key === "ArrowLeft") leftPressed = false;
}

function MouseMoveHandler(e) {
    const relativeX = e.clientX - canvas.offsetLeft;
    if (relativeX > 0 && relativeX < canvas.width) {
        paddleX = relativeX - paddleWidth / 2;
    }
}

// Fixed syntax errors and nested loops here
function collisionDetection() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            let b = bricks[c][r];
            if (b.status === 1) {
                for (let i = 0; i < balls.length; i++) {
                    let ball = balls[i];
                    if (ball.x > b.x && ball.x < b.x + brickWidth && ball.y > b.y && ball.y < b.y + brickHeight) {
                        ball.dy = -ball.dy;
                        b.durability--;

                        if (b.durability <= 0) {
                            b.status = 0;
                            score++;
                            if (score > highScore) {
                                highScore = score;
                                localStorage.setItem("BreakoutHighScore", highScore);
                            }

                            if (b.type === "MultiBall") {
                                // Spawn a second ball moving in a slightly altered path
                                spawnBall(ball.x, ball.y, -ball.dx, ball.dy);
                            }
                        }
                    }
                }
            }
        }
    }
}

// Restored Render Functions (Updated for multiple balls and special bricks)
function drawBall(ball) {
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ballRadius, 0, Math.PI * 2);
    ctx.fillStyle = "white";
    ctx.fill();
    ctx.closePath();
}

function drawPaddle() {
    ctx.beginPath();
    ctx.rect(paddleX, canvas.height - paddleHeight, paddleWidth, paddleHeight);
    ctx.fillStyle = "white";
    ctx.fill();
    ctx.closePath();
}

function drawBricks() {
    for (let c = 0; c < brickColumnCount; c++) {
        for (let r = 0; r < brickRowCount; r++) {
            let b = bricks[c][r];
            if (b.status === 1) {
                const brickX = c * (brickWidth + brickPadding) + brickOffsetLeft;
                const brickY = r * (brickHeight + brickPadding) + brickOffsetTop;
                b.x = brickX;
                b.y = brickY;

                ctx.beginPath();
                ctx.rect(brickX, brickY, brickWidth, brickHeight);

                // Color formatting based on brick type or row
                if (b.type === "Armored" && b.durability === 2) {
                    ctx.fillStyle = "grey";
                } else {
                    ctx.fillStyle = brickColors[b.colorIndex] || "white";
                }

                ctx.fill();

                // Visual indicators for special items
                if (b.type === "MultiBall") {
                    ctx.strokeStyle = "white";
                    ctx.strokeRect(brickX + 4, brickY + 4, brickWidth - 8, brickHeight - 8);
                }
                ctx.closePath();
            }
        }
    }
}

function drawUI() {
    ctx.font = "16px Arial";
    ctx.fillStyle = "white";
    ctx.fillText("Score: " + score, 8, 20);
    ctx.fillText("High Score: " + highScore, canvas.width / 2 - 50, 20);
    ctx.fillText("Lives: " + lives, canvas.width - 70, 20);

    if (!isGameStarted) {
        ctx.font = "24px Arial";
        ctx.fillText("Click to Start", canvas.width / 2 - 70, canvas.height / 2);
    }
}

// The Core Game Loop
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawBricks();
    drawPaddle();
    drawUI();

    if (isGameStarted) {
        collisionDetection();

        // Control paddle movement with keys
        if (rightPressed) {
            paddleX = Math.min(paddleX + 7, canvas.width - paddleWidth);
        } else if (leftPressed) {
            paddleX = Math.max(paddleX - 7, 0);
        }

        // Loop backwards through balls array so splicing out dead balls doesn't skip index tracking
        for (let i = balls.length - 1; i >= 0; i--) {
            let ball = balls[i];

            // Wall collisions (Left/Right)
            if (ball.x + ball.dx > canvas.width - ballRadius || ball.x + ball.dx < ballRadius) {
                ball.dx = -ball.dx;
            }
            // Ceiling collision
            if (ball.y + ball.dy < ballRadius) {
                ball.dy = -ball.dy;
            }
            // Floor/Paddle physics
            else if (ball.y + ball.dy > canvas.height - ballRadius - paddleHeight) {
                if (ball.x > paddleX && ball.x < paddleX + paddleWidth) {
                    ball.dy = -ball.dy;
                } else if (ball.y + ball.dy > canvas.height - ballRadius) {
                    // Remove this specific ball if it falls past bottom edge
                    balls.splice(i, 1);
                    continue;
                }
            }

            ball.x += ball.dx;
            ball.y += ball.dy;
            drawBall(ball);
        }

        // Handle losing life conditions if all current balls are wiped out
        if (balls.length === 0) {
            lives--;
            if (lives <= 0) {
                alert("GAME OVER");
                document.location.reload();
                return;
            } else {
                isGameStarted = false;
                resetGameSession();
            }
        }
    }

    requestAnimationFrame(draw);
}

// Start game loop
draw();