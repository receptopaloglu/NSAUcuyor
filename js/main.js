// ── Sabitler ───────────────────────────────────────────────
const GRAVITY         = 0.09;
const JUMP_FORCE      = -4.0;
const MAX_FALL_SPEED  = 4;
const PIPE_GAP        = 215;
const PIPE_INTERVAL   = 260;  // frame (~4.3 sn @ 60fps)
const BASE_PIPE_SPEED = 1.1;
const CANVAS_W        = 480;
const CANVAS_H        = 640;
const GROUND_Y        = CANVAS_H - 90; // deniz seviyesi

// ── Oyun Durumu ────────────────────────────────────────────
const STATE = Object.freeze({ MENU: 'menu', READY: 'ready', PLAYING: 'playing', GAME_OVER: 'gameover' });

let state       = STATE.MENU;
let score       = 0;
let pipeSpeed   = BASE_PIPE_SPEED;
let currentUser = '';

const canvas = document.getElementById('gameCanvas');
const ctx    = canvas.getContext('2d');

// ── Yardımcı: Yuvarlatılmış Dikdörtgen ────────────────────
function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y,     x + w, y + h, r);
    c.arcTo(x + w, y + h, x,     y + h, r);
    c.arcTo(x,     y + h, x,     y,     r);
    c.arcTo(x,     y,     x + w, y,     r);
    c.closePath();
}

// ── HUD (Oyun İçi Bilgi) ──────────────────────────────────
function drawHUD() {
    // Sol panel: kullanıcı + skor
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    roundRect(ctx, 10, 10, 155, 52, 7);
    ctx.fill();

    ctx.textAlign    = 'left';
    ctx.fillStyle    = '#F5C400';
    ctx.font         = 'bold 12px Arial';
    ctx.fillText(currentUser, 20, 28);

    ctx.fillStyle    = '#FFFDF0';
    ctx.font         = 'bold 26px "Arial Black"';
    ctx.fillText(score, 20, 54);

    // Sağ panel: en yüksek skor
    const top = Storage.getTopScore();
    if (top) {
        ctx.fillStyle = 'rgba(0,0,0,0.42)';
        roundRect(ctx, CANVAS_W - 165, 10, 155, 52, 7);
        ctx.fill();

        ctx.textAlign = 'right';
        ctx.fillStyle = '#F5C400';
        ctx.font      = 'bold 11px Arial';
        ctx.fillText('EN YÜKSEK', CANVAS_W - 20, 28);
        ctx.fillStyle = '#FFFDF0';
        ctx.font      = 'bold 26px "Arial Black"';
        ctx.fillText(top.score, CANVAS_W - 20, 54);
    }

    ctx.textAlign = 'left';
}

// ── Ana Oyun Döngüsü ──────────────────────────────────────
function loop() {
    requestAnimationFrame(loop);

    if (state === STATE.PLAYING) {
        tickPlaying();
    } else if (state === STATE.MENU) {
        tickMenu();
    } else if (state === STATE.READY) {
        tickReady();
    }
    // GAME_OVER: canvas dondurulmuş, HTML overlay gösteriliyor
}

function tickMenu() {
    Background.update(BASE_PIPE_SPEED * 0.35);
    Background.draw(ctx, CANVAS_W, CANVAS_H);
}

function tickReady() {
    Background.update(BASE_PIPE_SPEED * 0.35);
    Background.draw(ctx, CANVAS_W, CANVAS_H);
    Player.hover(CANVAS_W, CANVAS_H);
    Player.draw(ctx);

    // "SPACE" ipucu
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    roundRect(ctx, CANVAS_W / 2 - 110, CANVAS_H * 0.62, 220, 44, 8);
    ctx.fill();
    ctx.fillStyle    = '#F5C400';
    ctx.font         = 'bold 14px "Arial Black"';
    ctx.textAlign    = 'center';
    ctx.fillText('BAŞLAMAK İÇİN SPACE', CANVAS_W / 2, CANVAS_H * 0.62 + 27);
    ctx.textAlign = 'left';
}

function tickPlaying() {
    // Güncelle
    Background.update(pipeSpeed);
    PipeManager.update(pipeSpeed, CANVAS_H);
    Player.update();

    // Skor kontrolü
    const pts = PipeManager.checkScore(Player.getX());
    if (pts > 0) {
        score     += pts;
        pipeSpeed  = BASE_PIPE_SPEED + Math.floor(score / 10) * 0.3;
    }

    // Çarpışma kontrolü
    const hb   = Player.getHitbox();
    const py   = Player.getY();
    const dead = PipeManager.checkCollision(hb)
              || py + 24 > GROUND_Y
              || py - 24 < 0;

    // Render
    Background.draw(ctx, CANVAS_W, CANVAS_H);
    PipeManager.draw(ctx, CANVAS_H);
    Player.draw(ctx);
    drawHUD();

    if (dead) endGame();
}

// ── Oyun Akış Kontrolü ────────────────────────────────────
function readyGame(username) {
    currentUser = username;
    score       = 0;
    pipeSpeed   = BASE_PIPE_SPEED;
    Background.reset();
    PipeManager.reset();
    Player.init(CANVAS_W, CANVAS_H);
    state = STATE.READY;
}

function startGame() {
    state = STATE.PLAYING;
}

function endGame() {
    state = STATE.GAME_OVER;
    AudioManager.play('lose');
    Storage.saveScore(currentUser, score);
    UIManager.showGameOver(currentUser, score);
}

function returnToMenu() {
    state = STATE.MENU;
    PipeManager.reset();
    Background.reset();
    Player.init(CANVAS_W, CANVAS_H);
}

// ── Girdi ─────────────────────────────────────────────────
function handleJump() {
    if (state !== STATE.PLAYING) return;
    Player.jump();
    AudioManager.play('flap');
}

document.addEventListener('keydown', e => {
    if (e.code !== 'Space') return;
    e.preventDefault();
    if (state === STATE.READY) {
        startGame();
        handleJump();
    } else if (state === STATE.PLAYING) {
        handleJump();
    } else if (state === STATE.GAME_OVER) {
        AudioManager.play('start');
        UIManager.hideAll();
        readyGame(currentUser);
    }
});

canvas.addEventListener('mousedown', e => {
    e.preventDefault();
    if (state === STATE.READY) { startGame(); handleJump(); }
    else handleJump();
});

canvas.addEventListener('touchstart', e => {
    e.preventDefault();
    if (state === STATE.READY) { startGame(); handleJump(); }
    else handleJump();
}, { passive: false });

// ── Başlangıç ─────────────────────────────────────────────
AudioManager.preload();
Player.init(CANVAS_W, CANVAS_H);
Background.reset();

UIManager.init({
    onStart:  name  => readyGame(name),
    onRetry:  ()    => readyGame(currentUser),
    onMenu:   ()    => returnToMenu(),
});

UIManager.showMenu();
loop();
