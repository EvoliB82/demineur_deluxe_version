
/* static/js/audio.js */

let audioContext = null;
let masterVolume = 0.5;
let muted = false;

const music = new Audio("/static/audio/music.mp3");
music.loop = true;
music.volume = 0.25;

function getAudioContext() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    return audioContext;
}

function playTone(frequency, duration, type = "sine", volume = 0.2, delay = 0) {
    if (muted) return;

    const ctx = getAudioContext();
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + delay);

    gain.gain.setValueAtTime(0, ctx.currentTime + delay);
    gain.gain.linearRampToValueAtTime(
        volume * masterVolume,
        ctx.currentTime + delay + 0.01
    );
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        ctx.currentTime + delay + duration
    );

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start(ctx.currentTime + delay);
    oscillator.stop(ctx.currentTime + delay + duration + 0.02);
}

function playNoise(duration, volume = 0.2) {
    if (muted) return;

    const ctx = getAudioContext();
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    const gain = ctx.createGain();

    source.buffer = buffer;
    gain.gain.setValueAtTime(volume * masterVolume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    source.connect(gain);
    gain.connect(ctx.destination);

    source.start();
}

export function playSfx(name) {
    switch (name) {
        case "reveal":
            playTone(650, 0.055, "sine", 0.12);
            break;

        case "flag":
            playTone(420, 0.08, "triangle", 0.18);
            playTone(620, 0.08, "triangle", 0.12, 0.06);
            break;

        case "unflag":
            playTone(620, 0.07, "triangle", 0.12);
            playTone(420, 0.07, "triangle", 0.12, 0.06);
            break;

        case "explosion":
            playNoise(0.35, 0.35);
            playTone(90, 0.4, "sawtooth", 0.3);
            break;

        case "victory":
            playTone(523, 0.18, "sine", 0.2);
            playTone(659, 0.18, "sine", 0.2, 0.16);
            playTone(784, 0.18, "sine", 0.2, 0.32);
            playTone(1047, 0.5, "sine", 0.25, 0.48);
            break;

        case "defeat":
            playTone(440, 0.25, "triangle", 0.2);
            playTone(349, 0.3, "triangle", 0.2, 0.22);
            playTone(262, 0.55, "sawtooth", 0.15, 0.48);
            break;

        case "purchase":
            playTone(880, 0.09, "sine", 0.18);
            playTone(1175, 0.18, "sine", 0.18, 0.09);
            break;

        case "equip":
            playTone(660, 0.1, "triangle", 0.15);
            playTone(880, 0.2, "triangle", 0.18, 0.1);
            break;
    }
}

export function setMuted(value) {
    muted = value;
    music.muted = value;
}

export function toggleMute() {
    setMuted(!muted);
    return muted;
}

export function setVolume(value) {
    masterVolume = Math.max(0, Math.min(1, value));
}

export function startMusic() {
    if (muted) return;

    music.play().catch(error => {
        console.warn("Music playback blocked:", error);
    });
}

export function stopMusic() {
    music.pause();
}

export function setMusicVolume(value) {
    music.volume = Math.max(0, Math.min(1, value));
}
