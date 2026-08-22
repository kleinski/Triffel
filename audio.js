// audio.js: Verwaltet die Sound-Engine mit Tone.js.

let synth;

/**
 * Initialisiert die Audio-Engine und die Synthesizer.
 */
export async function setupAudio() {
    // Prüfen, ob Tone.js global verfügbar ist
    if (typeof Tone === 'undefined') {
        console.error("Tone.js wurde nicht gefunden. Bitte prüfe das CDN-Link in index.html");
        return;
    }

    // Tone.js erfordert eine Benutzerinteraktion, um den Audio-Kontext zu starten.
    // Das wird bereits in main.js über Tone.start() abgefangen.
    
    // Wir verwenden einen einfacheren Synth, falls PolySynth Probleme macht
    try {
        synth = new Tone.PolySynth(Tone.Synth).toDestination();
        console.log("Audio-Engine initialisiert.");
    } catch (e) {
        console.error("Fehler beim Initialisieren des Synths:", e);
        // Fallback auf einfachen Synth
        synth = new Tone.Synth().toDestination();
    }
}

/**
 * Spielt einen "Click"-Sound ab.
 */
export const playClick = () => {
    if (!synth) return;
    synth.triggerAttackRelease("C4", "16n");
};

/**
 * Spielt einen "Roll"-Sound ab.
 */
export const playRoll = () => {
    if (!synth) return;
    synth.triggerAttackRelease("G3", "8n");
};

/**
 * Spielt einen "Success"-Sound ab (z.B. beim Punkt-Eintrag).
 */
export const playSuccess = () => {
    if (!synth) return;
    synth.triggerAttackRelease(["C4", "E4", "G4"], "8n");
};

/**
 * Spielt eine Sound-Sequenz für die Boarding-Phase ab.
 */
export const playBoardingSequence = async () => {
    playClick();
    await new Promise(r => setTimeout(r, 500));
    playClick();
};
