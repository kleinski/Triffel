// audio.js: Definiert und initialisiert alle Audio-Elemente mit Tone.js.

export let computerVoice, confirmBeep, warpSound, shaker, singleHit, shakeLoop, computerChatter, computerChatterSeq;

export function setupAudio() {
    const filter = new Tone.AutoFilter("4n").toDestination().start();
    computerVoice = new Tone.AMSynth({ harmonicity: 1.5, envelope: { attack: 0.01, decay: 0.2, sustain: 0.1, release: 0.1 }, modulation: { type: "sine" }, modulationEnvelope: { attack: 0.01, decay: 0.1, sustain: 0.2, release: 0.1 } }).connect(filter);
    confirmBeep = new Tone.Synth({ oscillator: { type: "sine" }, envelope: { attack: 0.005, decay: 0.1, sustain: 0.1, release: 0.1 } }).toDestination();
    warpSound = new Tone.NoiseSynth({ noise: { type: "pink" }, envelope: { attack: 0.1, decay: 1.5, sustain: 0, release: 0.1 } }).toDestination();
    shaker = new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.05, sustain: 0 } }).toDestination();
    shaker.volume.value = -20;
    singleHit = new Tone.MembraneSynth({ octaves: 4, pitchDecay: 0.1, envelope: { attack: 0.001, decay: 0.2, sustain: 0 } }).toDestination();
    singleHit.volume.value = -10;
    shakeLoop = new Tone.Loop(time => { shaker.triggerAttack(time); }, "16n").start(0);
    computerChatter = new Tone.Synth({ oscillator: { type: "sawtooth" }, volume: -25, envelope: { attack: 0.01, decay: 0.1, sustain: 0.05, release: 0.1 } }).toDestination();
    const notes = ["C4", "D4", "E4", "G4", "A4", null, "E4", null];
    computerChatterSeq = new Tone.Sequence((time, note) => {
        if (note) computerChatter.triggerAttackRelease(note, "32n", time);
    }, notes, "16n").start(0);
}