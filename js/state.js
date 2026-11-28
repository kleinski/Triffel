import { CATEGORIES, TOP_DOWN_ORDER, STAR_TREK_NAMES } from './constants.js';

export const globalSettings = {
    sound: true,
    screenshots: false,
    logGame: false,
    tacticalPreview: true,
    aiDelayShort: 600,     // Kurze Delays (vor erstem Wurf / nach Würfelauswahl)
    aiDelayMedium: 900,    // Mittlere Delays (zwischen Würfen)
    aiDelayLong: 1200      // Lange Delays (Highlight beim Eintragen)
};

export let state = {};

export function setState(nextState) {
    state = nextState;
    return state;
}

export function applyStoredSettings(stored) {
    if (!stored || typeof stored !== 'object') return;
    Object.keys(globalSettings).forEach(key => {
        if (stored[key] !== undefined) {
            globalSettings[key] = stored[key];
        }
    });
}

export function createPlayerScores() {
    const scores = {};
    for (let i = 1; i <= 4; i++) {
        scores[`col${i}`] = {};
        CATEGORIES.forEach(cat => {
            if (!cat.isTotal) scores[`col${i}`][cat.id] = null;
        });
        scores[`col${i}`].sequentialFieldAttempts = {};
        TOP_DOWN_ORDER.forEach(catId => {
            scores[`col${i}`].sequentialFieldAttempts[catId] = 0;
        });
    }
    return scores;
}

export function createInitialState(playerName, startChoice = 'player') {
    const startingPlayer = startChoice === 'random'
        ? (Math.random() < 0.5 ? 'player' : 'computer')
        : (startChoice === 'computer' ? 'computer' : 'player');

    return {
        playerName: playerName || 'Spieler 1',
        computerName: STAR_TREK_NAMES[Math.floor(Math.random() * STAR_TREK_NAMES.length)],
        aiDifficulty: 'hard',
        startingPlayer,
        currentPlayer: startingPlayer,
        turnsPlayed: 0,
        rollsLeft: 3,
        dice: [0, 0, 0, 0, 0],
        firstRollDice: [],
        kept: [false, false, false, false, false],
        gamePhase: 'beforeRoll',
        turn: 1,
        scores: {
            player: createPlayerScores(),
            computer: createPlayerScores()
        },
        hasRolledMoreThanOnce: false,
        lastAiMove: null,
        screenshotCounter: 1,
        gameLog: [],
        settings: { ...globalSettings },
        lastPlayerState: null,
        undoUsedThisTurn: false,
        turnId: 1
    };
}
