// gameLogic.js: Das Herzstück der Spielmechanik.
// Enthält Würfeln, Behalten, Punktberechnung und KI-Logik.

import { state } from './state.js';
import { CONFIG } from './config.js';
import { getRandomInt, delay } from './utils.js';
import { playBoardingSequence, updateScoreModal } from './ui.js';

/**
 * Würfelt alle 5 Würfel.
 * Berücksichtigt die behaltenen Würfel (keptDice).
 */
export async function rollDice() {
    if (state.currentRollsLeft <= 0) return;

    // Animation-Pause simulieren
    await delay(300);

    state.currentDice = state.keptDice.map((isKept, index) => {
        return isKept ? state.currentDice[index] : getRandomInt(1, 6);
    });

    state.currentRollsLeft--;
}

/**
 * Behält einen Würfel.
 * @param {number} index - Der Index des Würfels (0-4).
 */
export function toggleKeep(index) {
    if (state.currentRollsLeft === 0) return;
    state.keptDice[index] = !state.keptDice[index];
}

/**
 * Wählt ein Ergebnis für eine Spalte aus.
 * @param {number} column - Spalten-Index (0-3).
 * @param {number} row - Zeilen-Index (0-4).
 */
export function selectScore(column, row) {
    const rule = CONFIG.RULES[`COL_${column}`];
    const currentScores = state.scores[state.currentTurn];

    if (currentScores[column][row] !== null) return;

    if (rule.type === 'ordered') {
        if (rule.direction === 'down') {
            for (let r = 0; r < row; r++) {
                if (currentScores[column][r] === null) return;
            }
        } else {
            for (let r = row + 1; r < 5; r++) {
                if (currentScores[column][r] === null) return;
            }
        }
    }

    const dice = state.currentDice;
    const counts = {};
    dice.forEach(d => counts[d] = (counts[d] || 0) + 1);
    const sum = dice.reduce((a, b) => a + b, 0);

    let points = 0;

    const isFullHouse = Object.values(counts).some(c => c === 3) && 
                        Object.values(counts).some(c => c === 2) && 
                        Object.keys(counts).length === 2;
    
    const sortedDice = [...dice].sort((a, b) => a - b);
    const isLargeStreet = /12345|23456/.test(sortedDice.join(''));
    const isSmallStreet = /1234|2345|3456/.test(sortedDice.join(''));
    
    const isKniffel = Object.values(counts).some(c => c === 5);
    const isFourOfAKind = Object.values(counts).some(c => c === 4);
    const isThreeOfAKind = Object.values(counts).some(c => c === 3);

    // Offizielle Kniffel-Punktberechnung (Priorität beachten)
    if (isKniffel) {
        points = 50;
    } else if (isLargeStreet) {
        points = 40;
    } else if (isSmallStreet) {
        points = 30;
    } else if (isFullHouse) {
        points = 25;
    } else if (isFourOfAKind) {
        // Viererpasch: Alle Augen des Wurfes werden zusammengezählt.
        points = sum;
    } else if (isThreeOfAKind) {
        // Dreierpasch: Alle Augen des Wurfes werden zusammengezählt.
        points = sum;
    } else {
        // Fallback: Summe der Augen (Chance-Regel oder Einzelzahlen)
        points = sum;
    }

    currentScores[column][row] = points;

    // Bonus-Logik pro Spalte
    let colSum = 0;
    for (let r = 0; r < 5; r++) {
        if (currentScores[column][r] !== null) colSum += currentScores[column][r];
    }
    
    if (colSum >= 63) {
        currentScores[column][row] += 35;
    }

    endTurn();
}

function endTurn() {
    state.currentRollsLeft = 3;
    state.keptDice = [false, false, false, false, false];
    state.currentDice = [0, 0, 0, 0, 0];
    
    state.currentTurn = state.currentTurn === 'player' ? 'ai' : 'player';
    
    if (state.currentTurn === 'ai') {
        setTimeout(runAiTurn, 1000);
    }
}

async function runAiTurn() {
    console.log("KI denkt nach...");
    await delay(1000);
    endTurn();
}

export function restoreLastPlayerState() {
    state.history.push(JSON.stringify(state.scores));
    if (state.history.length > 10) state.history.shift();
}
