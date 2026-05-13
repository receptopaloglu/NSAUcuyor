const AudioManager = (() => {
    const clips = {};

    function preload() {
        ['start', 'lose', 'flap'].forEach(name => {
            try {
                const a = new window.Audio();
                a.src = `assets/sounds/${name}.mp3`;
                a.preload = 'auto';
                clips[name] = a;
            } catch (_) { /* Ses sistemi desteklenmiyor */ }
        });
    }

    function play(name) {
        const clip = clips[name];
        if (!clip) return;
        try {
            const clone = clip.cloneNode();
            clone.volume = 0.6;
            clone.play().catch(() => {});
        } catch (_) {}
    }

    return { preload, play };
})();
