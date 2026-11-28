import { globalSettings } from './state.js';

let audioInitialized = false;
let computerVoice, confirmBeep, warpSound, shaker, singleHit, shakeLoop, computerChatter, computerChatterSeq, tribbleSynth;

export async function initAudio() {
    if (typeof Tone === 'undefined') return;
    try {
        await Tone.start();
        if (audioInitialized) return;

        const filter = new Tone.AutoFilter("4n").toDestination().start();
        computerVoice = new Tone.AMSynth({
            harmonicity: 1.5,
            envelope: { attack: 0.01, decay: 0.2, sustain: 0.1, release: 0.1 },
            modulation: { type: "sine" },
            modulationEnvelope: { attack: 0.01, decay: 0.1, sustain: 0.2, release: 0.1 }
        }).connect(filter);

        confirmBeep = new Tone.Synth({
            oscillator: { type: "sine" },
            envelope: { attack: 0.005, decay: 0.1, sustain: 0.1, release: 0.1 }
        }).toDestination();

        warpSound = new Tone.NoiseSynth({
            noise: { type: "pink" },
            envelope: { attack: 0.1, decay: 1.5, sustain: 0, release: 0.1 }
        }).toDestination();

        shaker = new Tone.NoiseSynth({
            noise: { type: 'white' },
            envelope: { attack: 0.001, decay: 0.05, sustain: 0 }
        }).toDestination();
        shaker.volume.value = -20;

        singleHit = new Tone.MembraneSynth({
            octaves: 4,
            pitchDecay: 0.1,
            envelope: { attack: 0.001, decay: 0.2, sustain: 0 }
        }).toDestination();
        singleHit.volume.value = -10;

        shakeLoop = new Tone.Loop(time => { shaker.triggerAttack(time); }, "16n");

        computerChatter = new Tone.Synth({
            oscillator: { type: "sawtooth" },
            volume: -25,
            envelope: { attack: 0.01, decay: 0.1, sustain: 0.05, release: 0.1 }
        }).toDestination();

        const notes = ["C4", "D4", "E4", "G4", "A4", null, "E4", null];
        computerChatterSeq = new Tone.Sequence((time, note) => {
            if (note) computerChatter.triggerAttackRelease(note, "32n", time);
        }, notes, "16n");

        tribbleSynth = new Tone.Synth({
            oscillator: { type: "sine" },
            volume: -14,
            envelope: { attack: 0.03, decay: 0.14, sustain: 0.15, release: 0.18 }
        }).toDestination();

        Tone.Master.mute = !globalSettings.sound;
        audioInitialized = true;
    } catch (err) {
        console.warn('Audio konnte nicht initialisiert werden:', err);
    }
}

export function setMuted(muted) {
    if (typeof Tone !== 'undefined' && Tone.Master) {
        Tone.Master.mute = muted;
    }
}

export function playConfirmBeep(note = "C5", duration = "8n") {
    if (globalSettings.sound && audioInitialized && confirmBeep) {
        confirmBeep.triggerAttackRelease(note, duration);
    }
}

export function playComputerVoice(note = "C2", duration = "1n") {
    if (globalSettings.sound && audioInitialized && computerVoice) {
        computerVoice.triggerAttackRelease(note, duration);
    }
}

export function playWarpSound() {
    if (globalSettings.sound && audioInitialized && warpSound) {
        warpSound.triggerAttack();
    }
}

export function playRollStart(diceCount) {
    if (!globalSettings.sound || !audioInitialized) return;
    if (diceCount > 1 && shakeLoop) {
        Tone.Transport.start();
        shakeLoop.start(0);
    } else if (diceCount === 1 && singleHit) {
        singleHit.triggerAttackRelease("C2", "8n");
    }
}

export function playRollStop(diceCount) {
    if (!globalSettings.sound || !audioInitialized) return;
    if (diceCount > 1 && shakeLoop) {
        shakeLoop.stop();
        Tone.Transport.stop();
    }
}

export function stopComputerChatterAndBeep() {
    if (!globalSettings.sound || !audioInitialized) return;
    if (computerChatterSeq) computerChatterSeq.stop();
    Tone.Transport.stop();
    if (confirmBeep) confirmBeep.triggerAttackRelease("A3", "16n");
}

export function playTribblePurr() {
    if (!globalSettings.sound || !audioInitialized || !tribbleSynth) return;
    const now = Tone.now();
    tribbleSynth.triggerAttackRelease(190, '16n', now);
    tribbleSynth.triggerAttackRelease(235, '16n', now + 0.09);
    tribbleSynth.triggerAttackRelease(175, '8n', now + 0.18);
}

export function playTribbleSqueak() {
    if (!globalSettings.sound || !audioInitialized || !tribbleSynth) return;
    const now = Tone.now();
    tribbleSynth.triggerAttackRelease(780, '32n', now);
    tribbleSynth.triggerAttackRelease(1240, '32n', now + 0.055);
    tribbleSynth.triggerAttackRelease(890, '16n', now + 0.11);
}

export function playTribbleSwarmPurr() {
    if (!globalSettings.sound || !audioInitialized || !tribbleSynth) return;
    const now = Tone.now();
    [220, 277, 330, 440].forEach((freq, idx) => {
        tribbleSynth.triggerAttackRelease(freq, '16n', now + idx * 0.08);
    });
}

export function playCommlinkChirp() {
    if (!globalSettings.sound || !audioInitialized || !confirmBeep) return;
    const now = Tone.now();
    confirmBeep.triggerAttackRelease('G5', '32n', now);
    confirmBeep.triggerAttackRelease('D6', '32n', now + 0.06);
}
