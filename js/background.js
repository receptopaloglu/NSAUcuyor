const Background = (() => {
    let farOff  = 0;
    let midOff  = 0;
    let nearOff = 0;

    const FAR_W  = 700;
    const MID_W  = 960;
    const NEAR_W = 720;

    // ── Çizim yardımcıları ──────────────────────────────────

    function drawDome(ctx, cx, baseY, rx, ry) {
        ctx.beginPath();
        ctx.ellipse(cx, baseY, rx, ry, 0, Math.PI, 0, true);
        ctx.lineTo(cx + rx, baseY);
        ctx.lineTo(cx - rx, baseY);
        ctx.closePath();
        ctx.fill();
    }

    function drawMinaret(ctx, cx, baseY, h, w) {
        ctx.fillRect(cx - w / 2, baseY - h, w, h);
        // Şerefe (balkon)
        ctx.fillRect(cx - w * 1.5, baseY - h * 0.65, w * 3, w * 0.45);
        // Külah
        ctx.beginPath();
        ctx.moveTo(cx - w * 0.7, baseY - h);
        ctx.lineTo(cx, baseY - h - h * 0.2);
        ctx.lineTo(cx + w * 0.7, baseY - h);
        ctx.closePath();
        ctx.fill();
        // Alem
        ctx.beginPath();
        ctx.arc(cx, baseY - h - h * 0.2 - 4, 2.5, 0, Math.PI * 2);
        ctx.fill();
    }

    // Büyük cami (Sultanahmet / Ayasofya tipi)
    function drawMosque(ctx, cx, baseY, s) {
        // Ana beden
        ctx.fillRect(cx - 65 * s, baseY, 130 * s, 22 * s);
        // Arka küçük kubbeler
        drawDome(ctx, cx - 52 * s, baseY, 22 * s, 24 * s);
        drawDome(ctx, cx + 52 * s, baseY, 22 * s, 24 * s);
        // Orta kubbe
        drawDome(ctx, cx, baseY - 8 * s, 28 * s, 30 * s);
        // Ana büyük kubbe
        drawDome(ctx, cx, baseY - 6 * s, 46 * s, 50 * s);
        // 4 minare
        drawMinaret(ctx, cx - 74 * s, baseY + 22 * s, 100 * s, 8.5 * s);
        drawMinaret(ctx, cx + 74 * s, baseY + 22 * s, 100 * s, 8.5 * s);
        drawMinaret(ctx, cx - 57 * s, baseY + 22 * s, 78 * s,  7 * s);
        drawMinaret(ctx, cx + 57 * s, baseY + 22 * s, 78 * s,  7 * s);
    }

    // Sultanahmet (6 minareli)
    function drawSultanahmet(ctx, cx, baseY) {
        drawMosque(ctx, cx, baseY, 1.0);
        drawMinaret(ctx, cx - 92, baseY + 22, 65, 6.5);
        drawMinaret(ctx, cx + 92, baseY + 22, 65, 6.5);
    }

    // Küçük mahalle camisi
    function drawSmallMosque(ctx, cx, baseY) {
        ctx.fillRect(cx - 28, baseY, 56, 16);
        drawDome(ctx, cx, baseY, 26, 28);
        drawMinaret(ctx, cx - 36, baseY + 16, 60, 6.5);
        drawMinaret(ctx, cx + 36, baseY + 16, 60, 6.5);
    }

    // Galata Kulesi
    function drawGalataTower(ctx, cx, baseY) {
        ctx.fillRect(cx - 15, baseY - 145, 30, 145);
        // Orta platform
        ctx.fillRect(cx - 20, baseY - 145, 40, 12);
        // Konik çatı
        ctx.beginPath();
        ctx.moveTo(cx - 18, baseY - 145);
        ctx.lineTo(cx, baseY - 193);
        ctx.lineTo(cx + 18, baseY - 145);
        ctx.closePath();
        ctx.fill();
        // Bayrak direği
        ctx.fillRect(cx - 1.5, baseY - 207, 3, 18);
    }

    // ── Boğaz Köprüsü ───────────────────────────────────────

    function drawBridgeTower(ctx, cx, baseY, h) {
        // Ana direk
        ctx.fillRect(cx - 7, baseY - h, 14, h);
        // Üst başlık
        ctx.fillRect(cx - 10, baseY - h, 20, 12);
        ctx.fillRect(cx - 10, baseY - h - 10, 20, 10);
        // Enine kiriş (orta)
        ctx.fillRect(cx - 10, baseY - h * 0.45, 20, 7);
    }

    function drawBridge(ctx, x, baseY) {
        const span   = 340;
        const towerH = 118;
        const deckY  = baseY - 26;
        const t1x    = x + 55;
        const t2x    = x + 55 + span;
        const topY   = baseY - towerH;
        const sag    = span / 8; // kablo sarkması

        // Kuleler
        drawBridgeTower(ctx, t1x, baseY, towerH);
        drawBridgeTower(ctx, t2x, baseY, towerH);

        // Ana halatlar
        ctx.lineWidth = 3;
        for (const offset of [0, 6]) {
            ctx.beginPath();
            ctx.moveTo(t1x, topY + offset);
            ctx.quadraticCurveTo((t1x + t2x) / 2, topY + sag + offset, t2x, topY + offset);
            ctx.stroke();
        }

        // Askı kablolar (hanger wires)
        ctx.lineWidth = 1;
        for (let dx = 20; dx < span; dx += 22) {
            const t = dx / span;
            const cy = topY + sag * 4 * t * (1 - t);
            ctx.beginPath();
            ctx.moveTo(t1x + dx, cy);
            ctx.lineTo(t1x + dx, deckY);
            ctx.stroke();
        }

        // Köprü yolu
        ctx.lineWidth = 1;
        ctx.fillRect(x, deckY, span + 110, 10);

        // Yol yüzeyi (koyu gri asfalt)
        ctx.fillStyle = '#1a1a1a';
        ctx.fillRect(x + 2, deckY + 1, span + 106, 8);

        // Yol orta çizgisi (kesik beyaz)
        ctx.fillStyle = '#f0e060';
        for (let lx = x + 10; lx < x + span + 100; lx += 36) {
            ctx.fillRect(lx, deckY + 4, 18, 2);
        }

        // Araçlar
        drawVehicles(ctx, x, deckY, span);
    }

    function drawVehicles(ctx, x, deckY, span) {
        const vehicles = [
            { rel: 0.08, w: 22, h: 8,  lane: -1, color: '#cc3300' },
            { rel: 0.22, w: 18, h: 8,  lane:  1, color: '#224488' },
            { rel: 0.38, w: 32, h: 9,  lane: -1, color: '#333333' }, // kamyon
            { rel: 0.53, w: 20, h: 8,  lane:  1, color: '#226622' },
            { rel: 0.67, w: 18, h: 8,  lane: -1, color: '#884400' },
            { rel: 0.80, w: 28, h: 9,  lane:  1, color: '#222255' }, // minibüs
            { rel: 0.93, w: 18, h: 8,  lane: -1, color: '#aa2222' },
        ];

        for (const v of vehicles) {
            const cx  = x + 55 + v.rel * span;
            const laneOffset = v.lane * 3.5; // sol şerit / sağ şerit
            const vy  = deckY - v.h - 1 + laneOffset;

            // Gövde
            ctx.fillStyle = v.color;
            ctx.fillRect(cx - v.w / 2, vy, v.w, v.h);

            // Cam (ön/arka)
            ctx.fillStyle = 'rgba(180,210,240,0.55)';
            ctx.fillRect(cx - v.w / 2 + 2, vy + 1, Math.floor(v.w * 0.28), v.h - 2);
            ctx.fillRect(cx + v.w / 2 - 2 - Math.floor(v.w * 0.22), vy + 1, Math.floor(v.w * 0.22), v.h - 2);

            // Tekerlekler
            ctx.fillStyle = '#111';
            ctx.fillRect(cx - v.w / 2 + 3, vy + v.h - 1, 5, 3);
            ctx.fillRect(cx + v.w / 2 - 8, vy + v.h - 1, 5, 3);
        }
    }

    // ── Katman 1: Uzak tepeler (Anadolu yakası) ─────────────

    function drawFarHills(ctx, W, H) {
        const baseY = H - 95;
        const off   = farOff % FAR_W;
        ctx.fillStyle = 'rgba(60, 110, 70, 0.55)';
        for (let i = -1; i <= 1; i++) {
            const ox = -off + i * FAR_W;
            ctx.beginPath();
            ctx.moveTo(ox, baseY);
            ctx.bezierCurveTo(ox + 70,  baseY,      ox + 90,  baseY - 120, ox + 165, baseY - 120);
            ctx.bezierCurveTo(ox + 240, baseY - 120, ox + 265, baseY - 68, ox + 330, baseY - 68);
            ctx.bezierCurveTo(ox + 405, baseY - 68, ox + 430, baseY - 150, ox + 500, baseY - 150);
            ctx.bezierCurveTo(ox + 575, baseY - 150, ox + 605, baseY - 88, ox + 700, baseY - 88);
            ctx.lineTo(ox + 700, baseY);
            ctx.closePath();
            ctx.fill();
        }
    }

    // ── Katman 2: İstanbul silueti ───────────────────────────

    function drawMidSkyline(ctx, W, H) {
        const baseY = H - 95;
        const off   = midOff % MID_W;
        const color = '#1a2a3a';
        ctx.fillStyle   = color;
        ctx.strokeStyle = color;

        for (let i = -1; i <= 1; i++) {
            const ox = -off + i * MID_W;

            // Ayasofya tipi (büyük kubbe + 2 minare)
            ctx.save();
            ctx.translate(ox + 130, 0);
            ctx.fillStyle = color;
            drawMosque(ctx, 0, baseY, 0.9);
            ctx.restore();

            // Aradaki binalar
            ctx.fillStyle = color;
            for (const [bx, bw, bh] of [
                [255, 22, 55], [285, 16, 72], [308, 25, 44],
                [340, 14, 65], [362, 20, 50],
            ]) {
                ctx.fillRect(ox + bx, baseY - bh, bw, bh + 1);
            }

            // Galata Kulesi
            ctx.save();
            ctx.translate(ox + 410, 0);
            ctx.fillStyle = color;
            drawGalataTower(ctx, 0, baseY);
            ctx.restore();

            // Daha fazla bina
            ctx.fillStyle = color;
            for (const [bx, bw, bh] of [
                [450, 18, 48], [475, 28, 62], [510, 16, 40],
                [535, 22, 55], [565, 14, 70],
            ]) {
                ctx.fillRect(ox + bx, baseY - bh, bw, bh + 1);
            }

            // Sultanahmet (6 minareli)
            ctx.save();
            ctx.translate(ox + 740, 0);
            ctx.fillStyle = color;
            drawSultanahmet(ctx, 0, baseY);
            ctx.restore();

            // Son binalar
            ctx.fillStyle = color;
            for (const [bx, bw, bh] of [
                [840, 20, 50], [868, 26, 68], [900, 16, 43], [925, 22, 58],
            ]) {
                ctx.fillRect(ox + bx, baseY - bh, bw, bh + 1);
            }

            // Küçük mahalle camisi
            ctx.save();
            ctx.translate(ox + 580, 0);
            ctx.fillStyle = color;
            drawSmallMosque(ctx, 0, baseY);
            ctx.restore();
        }
        ctx.strokeStyle = '#000';
        ctx.lineWidth   = 1;
    }

    // ── Katman 3: Boğaz Köprüsü ─────────────────────────────

    function drawNearLayer(ctx, W, H) {
        const baseY = H - 95;
        const off   = nearOff % NEAR_W;
        const color = '#080808';
        ctx.fillStyle   = color;
        ctx.strokeStyle = color;

        for (let i = -1; i <= 1; i++) {
            const ox = -off + i * NEAR_W;
            drawBridge(ctx, ox + 30, baseY);
        }
        ctx.lineWidth = 1;
    }

    // ── Boğaz suyu ───────────────────────────────────────────

    function drawBosphorus(ctx, W, H) {
        const grad = ctx.createLinearGradient(0, H - 95, 0, H);
        grad.addColorStop(0,   '#1e8bb5');
        grad.addColorStop(0.5, '#1677a0');
        grad.addColorStop(1,   '#0f5a7e');
        ctx.fillStyle = grad;
        ctx.fillRect(0, H - 95, W, 95);

        // Güneş yansıması ortada
        const refGrad = ctx.createLinearGradient(W * 0.55, 0, W * 0.95, 0);
        refGrad.addColorStop(0,   'rgba(255,255,180,0)');
        refGrad.addColorStop(0.5, 'rgba(255,255,180,0.22)');
        refGrad.addColorStop(1,   'rgba(255,255,180,0)');
        ctx.fillStyle = refGrad;
        ctx.fillRect(W * 0.55, H - 95, W * 0.40, 95);

        // Dalgalar (açık)
        const wOff = (nearOff * 0.3) % 65;
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 1.5;
        for (let x = -wOff; x < W + 65; x += 65) {
            ctx.beginPath();
            ctx.moveTo(x, H - 68);
            ctx.bezierCurveTo(x + 16, H - 76, x + 49, H - 60, x + 65, H - 68);
            ctx.stroke();
        }
        const wOff2 = (nearOff * 0.18) % 48;
        ctx.strokeStyle = 'rgba(255,255,255,0.15)';
        for (let x = -wOff2; x < W; x += 48) {
            ctx.beginPath();
            ctx.moveTo(x, H - 44);
            ctx.bezierCurveTo(x + 12, H - 51, x + 36, H - 37, x + 48, H - 44);
            ctx.stroke();
        }
        ctx.lineWidth = 1;
    }

    // ── Güneş (sabit) ────────────────────────────────────────

    function drawSun(ctx, W, H) {
        const sx = W * 0.82;
        const sy = 72;
        const r  = 30;

        // Işın hâlesi
        const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 5);
        glow.addColorStop(0,   'rgba(255,240,100,0.55)');
        glow.addColorStop(0.3, 'rgba(255,220,60,0.2)');
        glow.addColorStop(1,   'rgba(255,200,0,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(sx, sy, r * 5, 0, Math.PI * 2);
        ctx.fill();

        // Güneş diski
        ctx.fillStyle = '#ffe033';
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();

        // Üst parlak highlight
        ctx.fillStyle = 'rgba(255,255,200,0.45)';
        ctx.beginPath();
        ctx.arc(sx - 6, sy - 8, r * 0.55, 0, Math.PI * 2);
        ctx.fill();
    }

    // ── Ana fonksiyonlar ─────────────────────────────────────

    function update(pipeSpeed) {
        farOff  += pipeSpeed * 0.2;
        midOff  += pipeSpeed * 0.4;
        nearOff += pipeSpeed * 0.7;
    }

    function draw(ctx, W, H) {
        // Güneşli gündüz gökyüzü
        const sky = ctx.createLinearGradient(0, 0, 0, H - 95);
        sky.addColorStop(0,   '#1a6bbf');
        sky.addColorStop(0.4, '#3a9de0');
        sky.addColorStop(0.75,'#72c1f0');
        sky.addColorStop(1,   '#b8e4f9');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, W, H - 95);

        drawSun(ctx, W, H);
        drawDecoClouds(ctx, W);
        drawFarHills(ctx, W, H);
        drawMidSkyline(ctx, W, H);
        drawNearLayer(ctx, W, H);
        drawBosphorus(ctx, W, H);
    }

    const DECO_CLOUDS = [
        { x:  55, y:  52, r: 38 },
        { x: 195, y:  78, r: 26 },
        { x: 335, y:  44, r: 32 },
        { x: 470, y:  68, r: 22 },
        { x: 600, y:  56, r: 30 },
        { x: 740, y:  82, r: 24 },
    ];
    const DECO_W = 780;

    function drawDecoCloud(ctx, cx, cy, r) {
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath(); ctx.arc(cx,            cy,      r,        0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + r * 0.9,  cy + 5,  r * 0.68, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx - r * 0.85, cy + 7,  r * 0.58, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + r * 1.75, cy + 12, r * 0.45, 0, Math.PI * 2); ctx.fill();
    }

    function drawDecoClouds(ctx, W) {
        const off = farOff % DECO_W;
        for (let i = -1; i <= 1; i++) {
            for (const c of DECO_CLOUDS) {
                const cx = ((c.x - off + DECO_W * 10) % DECO_W) + i * DECO_W;
                drawDecoCloud(ctx, cx, c.y, c.r);
            }
        }
    }

    function reset() {
        farOff  = 0;
        midOff  = 0;
        nearOff = 0;
    }

    return { update, draw, reset };
})();
