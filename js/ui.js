const UIManager = (() => {
    const ADMIN_PIN = '5353';
    let _cb = {};

    function showScreen(id) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        const el = document.getElementById(`screen-${id}`);
        if (el) el.classList.add('active');
    }

    function hideAll() {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    }

    function refreshTopScore() {
        const top = Storage.getTopScore();
        const el  = document.getElementById('top-score-text');
        if (!el) return;
        el.textContent = top ? `En Yüksek: ${top.name}  —  ${top.score} puan` : '';
    }

    // ── Normal skor tablosu ──────────────────────────────────
    function renderScores() {
        const scores = Storage.getScores().slice(0, 20);
        const list   = document.getElementById('scores-list');
        list.innerHTML = '';

        if (scores.length === 0) {
            list.innerHTML = '<p class="no-scores">Henüz hiç skor yok!</p>';
            return;
        }

        scores.forEach((entry, i) => {
            const rank = i + 1;
            const div  = document.createElement('div');
            div.className = `score-entry rank-${rank <= 3 ? rank : 'other'}`;

            let medal;
            if      (rank === 1) medal = '🏆';
            else if (rank === 2) medal = '🥈';
            else if (rank === 3) medal = '🥉';
            else                 medal = `${rank}.`;

            const planeIcon = rank <= 3 ? `<span class="plane-icon"> ✈</span>` : '';
            div.innerHTML = `
                <span class="medal">${medal}</span>
                ${planeIcon}
                <span class="player-name">${entry.name}</span>
                <span class="player-score">${entry.score} puan</span>
            `;
            list.appendChild(div);
        });
    }

    // ── Admin skor tablosu (silme butonlu) ───────────────────
    function renderAdminScores() {
        const scores = Storage.getScores();
        const list   = document.getElementById('admin-scores-list');
        list.innerHTML = '';

        if (scores.length === 0) {
            list.innerHTML = '<p class="no-scores">Tablo boş.</p>';
            return;
        }

        scores.forEach((entry, i) => {
            const rank = i + 1;
            const div  = document.createElement('div');
            div.className = 'admin-entry';

            let medal;
            if      (rank === 1) medal = '🏆';
            else if (rank === 2) medal = '🥈';
            else if (rank === 3) medal = '🥉';
            else                 medal = `${rank}.`;

            div.innerHTML = `
                <span class="medal">${medal}</span>
                <span class="player-name">${entry.name}</span>
                <span class="player-score">${entry.score} puan</span>
            `;

            const delBtn = document.createElement('button');
            delBtn.className   = 'btn-delete';
            delBtn.textContent = '✕';
            delBtn.title       = `${entry.name} sil`;
            delBtn.addEventListener('click', () => {
                deleteScore(entry.name);
            });

            div.appendChild(delBtn);
            list.appendChild(div);
        });
    }

    function deleteScore(name) {
        const scores  = Storage.getScores().filter(s => s.name !== name);
        try {
            localStorage.setItem('pegasus_scores', JSON.stringify(scores));
        } catch (_) {}
        renderAdminScores();
        refreshTopScore();
    }

    function resetAllScores() {
        try {
            localStorage.removeItem('pegasus_scores');
        } catch (_) {}
        renderAdminScores();
        refreshTopScore();
    }

    // ── Şifre kontrolü ──────────────────────────────────────
    function handlePasswordSubmit() {
        const input = document.getElementById('input-password');
        const errEl = document.getElementById('password-error');
        if (input.value === ADMIN_PIN) {
            input.value    = '';
            errEl.textContent = '';
            renderAdminScores();
            showScreen('admin');
        } else {
            errEl.textContent = 'Hatalı şifre!';
            input.value = '';
            input.focus();
        }
    }

    // ── Kullanıcı adı kontrolü ───────────────────────────────
    function handleUsernameSubmit() {
        const input  = document.getElementById('input-username');
        const errEl  = document.getElementById('username-error');
        const name   = input.value.trim();

        if (!/^[A-Za-z0-9]{2,16}$/.test(name)) {
            errEl.textContent = 'Yalnızca harf ve rakam · 2–16 karakter gerekli!';
            input.focus();
            return;
        }

        const taken = Storage.getScores().some(s => s.name.toLowerCase() === name.toLowerCase());
        if (taken) {
            errEl.textContent = 'Bu kullanıcı adı zaten alınmış!';
            input.focus();
            return;
        }

        errEl.textContent = '';
        hideAll();
        if (_cb.onStart) _cb.onStart(name);
    }

    // ── Başlangıç ────────────────────────────────────────────
    function init(callbacks) {
        _cb = callbacks;

        document.getElementById('btn-start').addEventListener('click', () => {
            AudioManager.play('start');
            document.getElementById('input-username').value = '';
            document.getElementById('username-error').textContent = '';
            showScreen('username');
            setTimeout(() => document.getElementById('input-username').focus(), 60);
        });

        document.getElementById('btn-leaderboard').addEventListener('click', () => {
            renderScores();
            showScreen('leaderboard');
        });

        document.getElementById('btn-username-start').addEventListener('click', handleUsernameSubmit);
        document.getElementById('input-username').addEventListener('keydown', e => {
            if (e.key === 'Enter') handleUsernameSubmit();
        });

        document.getElementById('btn-username-back').addEventListener('click', () => {
            showScreen('menu');
        });

        document.getElementById('btn-retry').addEventListener('click', () => {
            AudioManager.play('start');
            hideAll();
            if (_cb.onRetry) _cb.onRetry();
        });

        document.getElementById('btn-menu').addEventListener('click', () => {
            refreshTopScore();
            showScreen('menu');
            if (_cb.onMenu) _cb.onMenu();
        });

        document.getElementById('btn-leaderboard-back').addEventListener('click', () => {
            showScreen('menu');
        });

        // ── Ayarlar / Şifre ──
        document.getElementById('btn-settings').addEventListener('click', () => {
            document.getElementById('input-password').value = '';
            document.getElementById('password-error').textContent = '';
            showScreen('password');
            setTimeout(() => document.getElementById('input-password').focus(), 60);
        });

        document.getElementById('btn-password-submit').addEventListener('click', handlePasswordSubmit);
        document.getElementById('input-password').addEventListener('keydown', e => {
            if (e.key === 'Enter') handlePasswordSubmit();
        });

        document.getElementById('btn-password-back').addEventListener('click', () => {
            showScreen('menu');
        });

        // ── Admin paneli ──
        document.getElementById('btn-reset-all').addEventListener('click', () => {
            if (confirm('Tüm skorlar silinecek. Emin misiniz?')) {
                resetAllScores();
            }
        });

        document.getElementById('btn-admin-back').addEventListener('click', () => {
            showScreen('menu');
        });

        refreshTopScore();
    }

    function showGameOver(username, score) {
        document.getElementById('gameover-player').textContent = username;
        document.getElementById('gameover-score').textContent  = `${score} puan`;
        showScreen('gameover');
    }

    function showMenu() {
        refreshTopScore();
        showScreen('menu');
    }

    return { init, showMenu, showGameOver, hideAll };
})();
