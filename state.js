// state.js: Die Single Source of Truth für den aktuellen Spielzustand.

export const state = {
    playerName: '',
    isGameOver: false,
    currentTurn: 'player', // 'player' oder 'ai'
    currentRollsLeft: 3,
    keptDice: [false, false, false, false, false], // Welcher Würfel wird gehalten
    currentDice: [0, 0, 0, 0, 0], // Aktuelle Werte der Würfel im Zug
    
    // Scores: 4 Spalten (0-3), 5 Zeilen (0-4)
    // Jedes Feld enthält den erzielten Punktwert oder null, wenn leer.
    scores: {
        player: Array(4).fill(null).map(() => Array(5).fill(null)),
        ai: Array(4).fill(null).map(() => Array(5).fill(null))
    },

    // Spielhistorie für die Undo-Funktion
    history: [] 
};

export const globalSettings = {
    sound: true,
    screenshots: false,
    logGame: true,
    aiDelayShort: 1000,
    aiDelayMedium: 1500,
    aiDelayLong: 2000
};

/**
 * Aktualisiert eine globale Einstellung.
 * @param {string} key - Der Name der Einstellung.
 * @param {any} value - Der neue Wert.
 */
export function updateGlobalSetting(key, value) {
    if (Object.prototype.hasOwnProperty.call(globalSettings, key)) {
        globalSettings[key] = value;
    }
}
