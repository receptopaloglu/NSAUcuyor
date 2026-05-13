// ── Ana karakter görseli ──────────────────────────────────────
// assets/sprites/player_custom.png dosyasını yerleştirin → otomatik yüklenir.
// Önerilen görsel boyutu: 200×200 px, şeffaf arka plan (PNG).
const Player = (() => {
    const W = 48;
    const H = 48;
    const CUSTOM_W = 90;   // ekranda gösterilecek genişlik
    const CUSTOM_H = 90;   // ekranda gösterilecek yükseklik

    let px, py, vy, rot, engineAngle;
    let customImg  = null;
    let imgChecked = false;

    function tryLoadCustomImage() {
        if (imgChecked) return;
        imgChecked = true;
        const img = new Image();
        img.onload  = () => { customImg = img; };
        img.onerror = () => {};
        img.src = 'assets/sprites/player_custom.png';
    }

    function init(canvasW, canvasH) {
        px          = canvasW * 0.25;
        py          = canvasH / 2;
        vy          = 0;
        rot         = 0;
        engineAngle = 0;
        tryLoadCustomImage();
    }

    function jump() { vy = JUMP_FORCE; }

    function update() {
        vy = Math.min(vy + GRAVITY, MAX_FALL_SPEED);
        py += vy;
        rot = Math.max(-28, Math.min(80, vy * 4.5));
        engineAngle += 0.35;
    }

    function hover(canvasW, canvasH) {
        px          = canvasW * 0.5;
        py          = canvasH * 0.38 + Math.sin(engineAngle * 0.35) * 12;
        rot         = Math.sin(engineAngle * 0.2) * 5;
        engineAngle += 0.04;
    }

    // ── Pegasus Airlines uçağı ────────────────────────────────
    function drawSprite(ctx) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate((rot * Math.PI) / 180);

        // ── Yatay stabilizer (kuyruk yatay kanat) ──
        ctx.fillStyle = '#cccccc';
        ctx.beginPath();
        ctx.moveTo(-19, -4); ctx.lineTo(-30, -11); ctx.lineTo(-17, -5); ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-19,  4); ctx.lineTo(-30,  11); ctx.lineTo(-17,  5); ctx.closePath(); ctx.fill();

        // ── Alt kanat ──
        ctx.fillStyle = '#d8d8d8';
        ctx.beginPath();
        ctx.moveTo( 2, 7); ctx.lineTo(-12, 24); ctx.lineTo(-18, 22); ctx.lineTo(-3, 7); ctx.closePath(); ctx.fill();

        // ── Motor govde (sarı - Pegasus) ──
        ctx.fillStyle = '#F5C400';
        ctx.beginPath();
        ctx.ellipse(-8, 21, 8.5, 4.5, 0.15, 0, Math.PI * 2); ctx.fill();
        // Motor arka
        ctx.fillStyle = '#D4A800';
        ctx.beginPath();
        ctx.ellipse(-3, 21, 3, 4, 0.15, 0, Math.PI * 2); ctx.fill();
        // Motor ön (intake grill)
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.ellipse(-13, 21, 4, 4, 0, 0, Math.PI * 2); ctx.fill();
        // Fan kanatları (dönen)
        ctx.strokeStyle = '#777';
        ctx.lineWidth = 1;
        for (let i = 0; i < 5; i++) {
            const a = engineAngle + (i / 5) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(-13, 21);
            ctx.lineTo(-13 + Math.cos(a) * 3.2, 21 + Math.sin(a) * 3.2);
            ctx.stroke();
        }

        // ── Gövde ──
        ctx.fillStyle = '#F7F7F7';
        ctx.beginPath();
        ctx.moveTo(-26, -9);
        ctx.lineTo( 19, -9);
        ctx.bezierCurveTo(28, -9, 34, -5, 34,  0);
        ctx.bezierCurveTo(34,  5, 28,  9, 19,  9);
        ctx.lineTo(-26,  9);
        ctx.closePath();
        ctx.fill();
        // Gövde alt gölge
        ctx.fillStyle = 'rgba(0,0,0,0.06)';
        ctx.fillRect(-24, 3, 50, 6);

        // ── Kırmızı livery şerit (pgs.com) ──
        ctx.fillStyle = '#C8102E';
        ctx.beginPath();
        ctx.moveTo(-24,  2);
        ctx.lineTo( 19,  2);
        ctx.bezierCurveTo(27, 2, 33, 0, 34, 0);
        ctx.bezierCurveTo(33, 0, 27,-2, 19,-2);
        ctx.lineTo(-24, -2);
        ctx.closePath();
        ctx.fill();

        // ── Pencereler ──
        ctx.fillStyle = '#a8d4ef';
        for (let wx = -14; wx <= 12; wx += 5) {
            ctx.beginPath();
            ctx.roundRect(wx, -7, 3.5, 4.5, 1);
            ctx.fill();
        }
        // Kokpit camları
        ctx.fillStyle = '#6aaed4';
        ctx.beginPath();
        ctx.moveTo(17, -8); ctx.lineTo(26, -5); ctx.lineTo(26, 0); ctx.lineTo(17, 0); ctx.closePath(); ctx.fill();

        // ── Üst kanat (gövde üstünde çizilir) ──
        ctx.fillStyle = '#d0d0d0';
        ctx.beginPath();
        ctx.moveTo( 2, -7); ctx.lineTo(-12, -24); ctx.lineTo(-18, -22); ctx.lineTo(-3, -7); ctx.closePath(); ctx.fill();
        // Kanat ucu winglet
        ctx.fillStyle = '#bbb';
        ctx.beginPath();
        ctx.moveTo(-18, -22); ctx.lineTo(-22, -26); ctx.lineTo(-19, -22); ctx.closePath(); ctx.fill();

        // ── Dikey kuyruk fin (SARI - Pegasus imzası) ──
        ctx.fillStyle = '#F5C400';
        ctx.beginPath();
        ctx.moveTo(-22, -9);
        ctx.lineTo(-30, -30);
        ctx.lineTo(-13, -9);
        ctx.closePath();
        ctx.fill();
        // Fin koyu sarı vurgu
        ctx.fillStyle = '#D4A800';
        ctx.beginPath();
        ctx.moveTo(-25, -9);
        ctx.lineTo(-29, -22);
        ctx.lineTo(-23, -9);
        ctx.closePath();
        ctx.fill();
        // Fin üst şekil (kırmızı üçgen)
        ctx.fillStyle = '#C8102E';
        ctx.beginPath();
        ctx.moveTo(-28, -22);
        ctx.lineTo(-30, -30);
        ctx.lineTo(-22, -22);
        ctx.closePath();
        ctx.fill();

        ctx.lineWidth = 1;
        ctx.restore();
    }

    function draw(ctx) {
        if (customImg) {
            ctx.save();
            ctx.translate(px, py);
            ctx.rotate((rot * Math.PI) / 180);
            ctx.drawImage(customImg, -CUSTOM_W / 2, -CUSTOM_H / 2, CUSTOM_W, CUSTOM_H);
            ctx.restore();
        } else {
            drawSprite(ctx);
        }
    }

    function getHitbox() {
        if (customImg) {
            // Özel görsel için hitbox — görselin %40'ı kadar (kenar boşluğu)
            const hw = CUSTOM_W * 0.28;
            const hh = CUSTOM_H * 0.22;
            return { x: px - hw, y: py - hh, w: hw * 2, h: hh * 2 };
        }
        const hw = W * 0.38;
        const hh = H * 0.22;
        return { x: px - hw, y: py - hh, w: hw * 2, h: hh * 2 };
    }

    function getX() { return px; }
    function getY() { return py; }

    return { init, jump, update, hover, draw, getHitbox, getX, getY };
})();
