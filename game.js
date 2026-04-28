const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const startScreen = document.getElementById('startScreen');
const gameOverScreen = document.getElementById('gameOverScreen');
const finalScoreEl = document.getElementById('finalScore');
const restartBtn = document.getElementById('restartBtn');

canvas.width = 400;
canvas.height = 600;

let audioCtx;
function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
}

function playSound(freq, duration, type = 'square', volume = 0.2) {
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(volume, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

function playJump() {
    playSound(420, 0.12, 'sine', 0.25);
}

function playScore() {
    playSound(600, 0.08, 'sine', 0.2);
    setTimeout(() => playSound(900, 0.12, 'sine', 0.2), 80);
}

function playHit() {
    playSound(180, 0.4, 'sawtooth', 0.25);
}

let bird, pipes, score, gameState, groundOffset, bgOffset;

function resetGame() {
    bird = {
        x: 70,
        y: canvas.height / 2 - 50,
        width: 38,
        height: 28,
        velocity: 0,
        gravity: 0.35,
        jumpStrength: -7.5,
        rotation: 0
    };
    pipes = [];
    score = 0;
    groundOffset = 0;
    bgOffset = 0;
    gameState = 'start';
    scoreEl.textContent = '0';
}

function createPipe() {
    const minHeight = 100;
    const maxHeight = canvas.height - 200;
    const gap = 170;
    const topHeight = Math.random() * (maxHeight - minHeight) + minHeight;
    pipes.push({
        x: canvas.width + 20,
        topHeight: topHeight,
        bottomY: topHeight + gap,
        width: 58,
        scored: false
    });
}

function drawBird() {
    ctx.save();
    ctx.translate(bird.x + bird.width / 2, bird.y + bird.height / 2);
    ctx.rotate(bird.rotation);
    
    ctx.fillStyle = '#ffd93f';
    ctx.beginPath();
    ctx.ellipse(0, 0, bird.width / 2, bird.height / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#ffc832';
    ctx.beginPath();
    ctx.ellipse(-6, 3, bird.width / 3.5, bird.height / 3, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(10, -5, 7, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#1a1a2e';
    ctx.beginPath();
    ctx.arc(11, -5, 4, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = '#e55f3d';
    ctx.beginPath();
    ctx.moveTo(18, 3);
    ctx.lineTo(26, 7);
    ctx.lineTo(18, 11);
    ctx.closePath();
    ctx.fill();
    
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(26, -1);
    ctx.lineTo(20, 1);
    ctx.closePath();
    ctx.fill();
    
    ctx.restore();
}

function drawPipe(pipe) {
    const x = pipe.x;
    const w = pipe.width;
    
    const bodyGrad = ctx.createLinearGradient(x, 0, x + w, 0);
    bodyGrad.addColorStop(0, '#6bc746');
    bodyGrad.addColorStop(0.4, '#8add5b');
    bodyGrad.addColorStop(0.6, '#8add5b');
    bodyGrad.addColorStop(1, '#6bc746');
    
    ctx.fillStyle = bodyGrad;
    ctx.fillRect(x, 0, w, pipe.topHeight);
    ctx.fillRect(x, pipe.bottomY, w, canvas.height - pipe.bottomY);
    
    const capGrad = ctx.createLinearGradient(x - 4, 0, x + w + 4, 0);
    capGrad.addColorStop(0, '#4a8f29');
    capGrad.addColorStop(0.5, '#5fad39');
    capGrad.addColorStop(1, '#4a8f29');
    
    ctx.fillStyle = capGrad;
    ctx.fillRect(x - 4, pipe.topHeight - 30, w + 8, 30);
    ctx.fillRect(x - 4, pipe.bottomY, w + 8, 30);
    
    ctx.fillStyle = 'rgba(0,0,0,0.1)';
    ctx.fillRect(x, pipe.topHeight - 5, w, 5);
    ctx.fillRect(x, pipe.bottomY, w, 5);
}

function drawBackground() {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    skyGrad.addColorStop(0, '#5fd3f3');
    skyGrad.addColorStop(0.5, '#7edaf5');
    skyGrad.addColorStop(1, '#a8e8f8');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 6; i++) {
        const baseX = ((bgOffset * 0.3) % 240) - 80;
        const x = baseX + i * 150;
        const y = 80 + (i % 3) * 50;
        
        ctx.beginPath();
        ctx.arc(x, y, 50, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(x + 35, y + 20, 35, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.beginPath();
        ctx.arc(x - 25, y + 15, 28, 0, Math.PI * 2);
        ctx.fill();
    }
}

function drawGround() {
    const groundHeight = 85;
    
    const groundGrad = ctx.createLinearGradient(0, canvas.height - groundHeight, 0, canvas.height);
    groundGrad.addColorStop(0, '#c9b896');
    groundGrad.addColorStop(1, '#a89472');
    ctx.fillStyle = groundGrad;
    ctx.fillRect(0, canvas.height - groundHeight, canvas.width, groundHeight);
    
    ctx.fillStyle = '#7ab646';
    ctx.fillRect(0, canvas.height - groundHeight, canvas.width, 18);
    
    ctx.fillStyle = '#3a2a32';
    ctx.fillRect(0, canvas.height - groundHeight + 18, canvas.width, 4);
    
    ctx.fillStyle = '#558a35';
    for (let i = 0; i < 18; i++) {
        const baseX = ((groundOffset % 40) - 40);
        const x = baseX + i * 45;
        
        ctx.beginPath();
        ctx.moveTo(x, canvas.height - groundHeight + 10);
        ctx.lineTo(x + 5, canvas.height - groundHeight + 25);
        ctx.lineTo(x + 10, canvas.height - groundHeight + 10);
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(x + 14, canvas.height - groundHeight + 8);
        ctx.lineTo(x + 17, canvas.height - groundHeight + 20);
        ctx.lineTo(x + 20, canvas.height - groundHeight + 8);
        ctx.fill();
        
        ctx.beginPath();
        ctx.moveTo(x + 28, canvas.height - groundHeight + 12);
        ctx.lineTo(x + 31, canvas.height - groundHeight + 26);
        ctx.lineTo(x + 34, canvas.height - groundHeight + 12);
        ctx.fill();
    }
}

function checkCollision() {
    const groundTop = canvas.height - 85;
    
    if (bird.y + bird.height > groundTop || bird.y < 0) return true;
    
    for (const pipe of pipes) {
        if (bird.x + bird.width - 6 > pipe.x && 
            bird.x + 6 < pipe.x + pipe.width &&
            (bird.y < pipe.topHeight || bird.y + bird.height > pipe.bottomY)) {
            return true;
        }
    }
    return false;
}

function update() {
    if (gameState !== 'playing') return;

    bird.velocity += bird.gravity;
    bird.y += bird.velocity;
    bird.rotation = Math.min(Math.max(bird.velocity * 0.035, -0.6), 1.3);

    groundOffset += 2.5;
    bgOffset += 0.4;

    if (pipes.length === 0 || pipes[pipes.length - 1].x < canvas.width - 220) {
        createPipe();
    }

    for (let i = pipes.length - 1; i >= 0; i--) {
        pipes[i].x -= 2.5;
        
        if (pipes[i].x + pipes[i].width < 0) {
            pipes.splice(i, 1);
            continue;
        }
        
        if (!pipes[i].scored && pipes[i].x + pipes[i].width < bird.x) {
            pipes[i].scored = true;
            score++;
            scoreEl.textContent = score;
            playScore();
        }
    }

    if (checkCollision()) {
        gameState = 'gameover';
        playHit();
        finalScoreEl.textContent = score;
        gameOverScreen.classList.remove('hidden');
    }
}

function draw() {
    drawBackground();
    for (const pipe of pipes) {
        drawPipe(pipe);
    }
    drawGround();
    drawBird();
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function jump() {
    initAudio();
    if (gameState === 'start') {
        gameState = 'playing';
        startScreen.classList.add('hidden');
        scoreEl.classList.add('visible');
        bird.velocity = bird.jumpStrength;
        playJump();
    } else if (gameState === 'playing') {
        bird.velocity = bird.jumpStrength;
        playJump();
    }
}

function startGame() {
    gameOverScreen.classList.add('hidden');
    scoreEl.classList.remove('visible');
    resetGame();
    startScreen.classList.remove('hidden');
}

document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        if (gameState === 'gameover') {
            startGame();
        } else {
            jump();
        }
    }
});

canvas.addEventListener('mousedown', (e) => {
    e.preventDefault();
    if (gameState === 'gameover') return;
    jump();
});

restartBtn.addEventListener('click', startGame);

resetGame();
gameLoop();