import { CATEGORIES, TOP_DOWN_ORDER } from './constants.js';
import { resolveOpponent } from './opponents.js';

export const globalSettings = {
    sound: true,
    screenshots: false,
    logGame: false,
    tacticalPreview: true,
    voiceLines: true,
    aiSpeed: 'normal' // 'slow' | 'normal' | 'fast'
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

export function createInitialState(playerName, startChoice = 'player', opponentChoice = 'random') {
    const startingPlayer = startChoice === 'random'
        ? (Math.random() < 0.5 ? 'player' : 'computer')
        : (startChoice === 'computer' ? 'computer' : 'player');
    const opponent = resolveOpponent(opponentChoice);

    return {
        playerName: playerName || 'Spieler 1',
        computerName: opponent.name,
        computerOpponentId: opponent.id,
        aiDifficulty: opponent.difficulty,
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
        lastAiRolls: [],
        screenshotCounter: 1,
        gameLog: [],
        settings: { ...globalSettings },
        lastPlayerState: null,
        undoUsedThisTurn: false,
        turnId: 1
    };
}
