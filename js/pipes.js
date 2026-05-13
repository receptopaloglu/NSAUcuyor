const PipeManager = (() => {
    const PIPE_W = 88;

    let pipes = [];
    let frame = 0;
    let nextSpawn = 0;

    // Basit seed'li rastgele sayı üreteci (her bina kümesi için)
    function rng(seed) {
        let s = (seed * 9301 + 49297) % 233280;
        return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    }

    function reset() {
        pipes      = [];
        frame      = 0;
        nextSpawn  = PIPE_INTERVAL;
    }

    function update(speed, canvasH) {
        frame++;
        if (frame >= nextSpawn) {
            const margin = 80;
            const topH   = Math.random() * (canvasH - PIPE_GAP - margin * 2 - 90) + margin;
            pipes.push({
                x:       490,
                topH,
                bottomY: topH + PIPE_GAP,
                scored:  false,
                seed:    Math.random() * 1000 | 0,
            });
            // Düzensiz aralık: PIPE_INTERVAL'in %60–%150'si
            nextSpawn = frame + Math.round(PIPE_INTERVAL * (0.6 + Math.random() * 0.9));
        }
        for (const p of pipes) p.x -= speed;
        pipes = pipes.filter(p => p.x + PIPE_W > -20);
    }

    // ── Üst engel: Bulut kenarı ──────────────────────────────

    function drawTopCloud(ctx, x, h) {
        if (h <= 0) return;
        const x0 = x - 10;
        const bumps = [
            { dx: -6,  r: 20 },
            { dx:  8,  r: 30 },
            { dx: 30,  r: 36 },
            { dx: 54,  r: 30 },
            { dx: 74,  r: 24 },
            { dx: 92,  r: 18 },
        ];
        ctx.fillStyle = 'rgba(190,215,235,0.72)';
        for (const b of bumps) {
            ctx.beginPath();
            ctx.arc(x0 + b.dx, h - b.r - 8, b.r * 0.82, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = '#eef6fb';
        for (const b of bumps) {
            ctx.beginPath();
            ctx.arc(x0 + b.dx, h - b.r, b.r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.fillStyle = 'rgba(160,200,225,0.32)';
        for (const b of bumps) {
            ctx.beginPath();
            ctx.arc(x0 + b.dx, h - b.r, b.r * 0.52, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // ── Alt engel: İstanbul binaları ─────────────────────────

    function drawWaterTower(ctx, cx, y) {
        ctx.fillStyle = '#6a7a82';
        ctx.fillRect(cx - 5, y - 18, 10, 12);
        ctx.fillStyle = '#788890';
        ctx.beginPath();
        ctx.ellipse(cx, y - 18, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath();
        ctx.ellipse(cx, y - 6,  7, 4, 0, 0, Math.PI * 2); ctx.fill();
        // Ayaklar
        ctx.strokeStyle = '#5a6a72'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(cx - 5, y - 6); ctx.lineTo(cx - 7, y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx + 5, y - 6); ctx.lineTo(cx + 7, y); ctx.stroke();
        ctx.lineWidth = 1;
    }

    function drawAntenna(ctx, cx, y, h) {
        ctx.strokeStyle = '#5a6a72'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(cx, y); ctx.lineTo(cx, y - h); ctx.stroke();
        ctx.lineWidth = 1;
        ctx.fillStyle = '#C8102E';
        ctx.beginPath(); ctx.arc(cx, y - h, 2, 0, Math.PI * 2); ctx.fill();
    }

    function drawACUnit(ctx, x, y, w) {
        ctx.fillStyle = '#7a8a92';
        ctx.fillRect(x, y - 6, w, 6);
        ctx.fillStyle = '#6a7a82';
        ctx.fillRect(x + 2, y - 4, w - 4, 3);
    }

    function drawBuilding(ctx, bx, by, bw, bh, shade, r) {
        // Gövde
        ctx.fillStyle = shade;
        ctx.fillRect(bx, by, bw, bh);

        // Sağ kenar gölgesi (derinlik)
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.fillRect(bx + bw - 3, by, 3, bh);

        // Sol kenar ışığı
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(bx, by, 2, bh);

        // Çatı pervazı
        ctx.fillStyle = '#6a7a82';
        ctx.fillRect(bx - 1, by, bw + 2, 4);

        // Pencereler (r ile düzensizleştir)
        const winCols = Math.max(1, Math.floor((bw - 6) / 9));
        const winRows = Math.max(1, Math.floor(Math.min(bh - 14, 120) / 13));
        for (let row = 0; row < winRows; row++) {
            for (let col = 0; col < winCols; col++) {
                const wx = bx + 4 + col * 9;
                const wy = by + 8 + row * 13;
                const lit = ((col * 7 + row * 13 + (r() * 100 | 0)) % 4) !== 0;
                ctx.fillStyle = lit ? 'rgba(255,200,80,0.75)' : 'rgba(30,50,65,0.6)';
                ctx.fillRect(wx, wy, 5, 7);
                if (lit) {
                    ctx.fillStyle = 'rgba(255,240,160,0.3)';
                    ctx.fillRect(wx, wy, 2, 3);
                }
            }
        }

        // Balkon (bazı binalarda)
        if (r() > 0.55 && bh > 50) {
            const balY = by + 20 + (r() * (bh - 40) | 0);
            ctx.fillStyle = '#6e7e88';
            ctx.fillRect(bx - 3, balY, bw + 6, 3);
            ctx.fillStyle = 'rgba(0,0,0,0.2)';
            ctx.fillRect(bx - 3, balY + 3, bw + 6, 2);
        }
    }

    function drawBuildings(ctx, x, bottomY, canvasH, seed) {
        const r    = rng(seed);
        const H    = canvasH - bottomY;
        const grey = ['#8a9ba4','#7e9098','#94a4ac','#88989e','#7a8c96','#96a6ae'];

        // Tek bina, tüm genişliği kaplar
        let cx = x - 4;
        {
            const i     = 0;
            const bw    = PIPE_W + 8;
            const shade = grey[seed % grey.length];

            drawBuilding(ctx, cx, bottomY, bw, H, shade, rng(seed + i * 37));

            // Çatı eklentileri
            const roofType = r() * 3 | 0;
            if (roofType === 0 && H > 50) {
                drawWaterTower(ctx, cx + bw / 2, bottomY);
            } else if (roofType === 1) {
                drawAntenna(ctx, cx + bw / 2, bottomY, 18 + (r() * 12 | 0));
            } else {
                drawACUnit(ctx, cx + 2, bottomY, bw - 4);
            }

        }
    }

    // ── Render ───────────────────────────────────────────────

    function draw(ctx, canvasH) {
        for (const p of pipes) {
            drawTopCloud(ctx, p.x, p.topH);
            drawBuildings(ctx, p.x, p.bottomY, canvasH, p.seed);
        }
    }

    function checkCollision(hitbox) {
        for (const p of pipes) {
            if (hitbox.x + hitbox.w > p.x - 6 && hitbox.x < p.x + PIPE_W + 6) {
                if (hitbox.y            < p.topH)    return true;
                if (hitbox.y + hitbox.h > p.bottomY) return true;
            }
        }
        return false;
    }

    function checkScore(playerX) {
        let pts = 0;
        for (const p of pipes) {
            if (!p.scored && playerX > p.x + PIPE_W) {
                p.scored = true;
                pts++;
            }
        }
        return pts;
    }

    return { reset, update, draw, checkCollision, checkScore };
})();
