const Storage = (() => {
    const KEY = 'pegasus_scores';
    const MAX_ENTRIES = 50;

    function getScores() {
        try {
            return JSON.parse(localStorage.getItem(KEY)) || [];
        } catch (_) {
            return [];
        }
    }

    function saveScore(name, score) {
        const scores = getScores();
        const idx = scores.findIndex(s => s.name === name);
        const date = new Date().toISOString().split('T')[0];

        if (idx >= 0) {
            if (score > scores[idx].score) {
                scores[idx] = { name, score, date };
            }
        } else {
            scores.push({ name, score, date });
        }

        scores.sort((a, b) => b.score - a.score);
        if (scores.length > MAX_ENTRIES) scores.length = MAX_ENTRIES;

        try {
            localStorage.setItem(KEY, JSON.stringify(scores));
        } catch (_) { /* storage dolu olabilir */ }

        return scores;
    }

    function getTopScore() {
        const s = getScores();
        return s.length > 0 ? s[0] : null;
    }

    return { getScores, saveScore, getTopScore };
})();
