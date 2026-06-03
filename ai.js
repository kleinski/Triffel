// js/ai.js: Contains the logic for the computer opponent.

import { computerChatterSeq, confirmBeep } from './audio.js';
import { COLUMN_MULTIPLIERS, TOP_DOWN_ORDER } from './config.js';
import { animateAndRollDice, calculateScore, endTurn } from './gameLogic.js';
import { state, updateState } from './state.js';
import { render } from './ui.js';

class KniffelAI {
    constructor(scorecard = {}) {
        this.scorecard = scorecard;
        this.SCORE_CATEGORIES = TOP_DOWN_ORDER;
        this.MULTIPLIERS = COLUMN_MULTIPLIERS;
        this.BONUS_THRESHOLD = 63;
    }

    _calculateBasePoints(dice, category) {
        return calculateScore(category, dice);
    }

    _isFieldAvailable(category, column) {
        if (this.scorecard[column]?.[category] !== null) {
            return false;
        }
        if (column === 'col1' || column === 'col4') return true;
        if (column === 'col2') {
            const categoryIndex = this.SCORE_CATEGORIES.indexOf(category);
            if (categoryIndex === 0) return true;
            const prevCategory = this.SCORE_CATEGORIES[categoryIndex - 1];
            return this.scorecard[column]?.[prevCategory] !== null;
        }
        if (column === 'col3') {
            const reversedCategories = [...this.SCORE_CATEGORIES].reverse();
            const categoryIndex = reversedCategories.indexOf(category);
            if (categoryIndex === 0) return true;
            const prevCategory = reversedCategories[categoryIndex - 1];
            return this.scorecard[column]?.[prevCategory] !== null;
        }
        return false;
    }

    _calculateActionScore(dice, category, column, rollNumber) {
        if (!this._isFieldAvailable(category, column)) return -Infinity;
        if (column === 'col4' && rollNumber > 1) return -Infinity;

        const diceToUse = (column === 'col4') ? state.firstRollDice : dice;
        const basePoints = this._calculateBasePoints(diceToUse, category);
        if (basePoints === 0) return -Infinity;

        const columnMultiplier = this.MULTIPLIERS[column];
        let bonusSecurityFactor = 1.0;
        let urgencyFactor = 1.0;
        const upperCategories = this.SCORE_CATEGORIES.slice(0, 6);

        if (upperCategories.includes(category)) {
            const upperScore = Object.entries(this.scorecard[column] || {})
                .filter(([c, _]) => upperCategories.includes(c))
                .reduce((sum, [_, points]) => sum + (points > 0 ? points : 0), 0);
            const potentialScore = upperScore + basePoints;
            if (potentialScore >= this.BONUS_THRESHOLD) bonusSecurityFactor = 1.8;
            else if (basePoints < 12) bonusSecurityFactor = 0.7;
            else bonusSecurityFactor = 1.0 + (potentialScore / this.BONUS_THRESHOLD) * 0.5;
        }

        if (column === 'col2' || column === 'col3') urgencyFactor = 1.5;

        let actionScore = (basePoints * columnMultiplier) * bonusSecurityFactor * urgencyFactor;

        if (column === 'col4' && rollNumber === 1 && ['kniffel', 'largeStraight', 'Full House'].includes(category)) actionScore *= 2.0;
        if (['col2', 'col3'].includes(column) && ['kniffel', 'largeStraight', 'Full House', 'fourOfAKind'].includes(category)) actionScore *= 1.5;

        return actionScore;
    }

    getBestAction(dice, rollNumber) {
        let bestAction = { score: -Infinity, action: 'Keine Aktion möglich', details: null };

        for (const column of Object.keys(this.MULTIPLIERS)) {
            for (const category of this.SCORE_CATEGORIES) {
                const score = this._calculateActionScore(dice, category, column, rollNumber);
                if (score > bestAction.score) {
                    bestAction = { score, action: 'Eintragen', details: { category, column } };
                }
            }
        }

        const rerollScore = 150; // Heuristic value for re-rolling
        if (rollNumber < 3 && bestAction.score < rerollScore) {
            return { score: rerollScore, action: 'Weiterwürfeln', details: this._determineDiceToKeep(dice) };
        }

        if (rollNumber === 3 && bestAction.action !== 'Eintragen') {
            const scratchDetails = this._determineFieldToScratch();
            if (scratchDetails) {
                return { score: 1, action: 'Streichen', details: scratchDetails };
            }
        }

        return bestAction;
    }

    _determineDiceToKeep(dice) {
        const counts = dice.reduce((acc, val) => { acc[val] = (acc[val] || 0) + 1; return acc; }, {});
        const values = Object.keys(counts).map(Number);

        if (Object.values(counts).includes(5) || /12345|23456/.test([...new Set(dice)].sort().join('')) || (Object.values(counts).includes(3) && Object.values(counts).includes(2))) {
            return [true, true, true, true, true];
        }
        if (Object.values(counts).includes(4)) {
            const val = values.find(v => counts[v] === 4);
            return dice.map(d => d === val);
        }
        if (Object.values(counts).includes(3)) {
            const val = values.find(v => counts[v] === 3);
            return dice.map(d => d === val);
        }
        const unique = [...new Set(dice)].sort((a, b) => a - b);
        if (unique.length >= 4) {
            for(let i=0; i <= unique.length - 4; i++) {
                if(unique[i+3] - unique[i] === 3) return dice.map(d => unique.slice(i, i+4).includes(d));
            }
        }
        if (Object.values(counts).includes(2)) {
            const pairVals = values.filter(v => counts[v] === 2).sort((a,b) => b-a);
            if(pairVals.length > 0) return dice.map(d => d === pairVals[0]);
        }
        return dice.map(d => d >= 5);
    }

    _determineFieldToScratch() {
        const priorities = [
            { category: 'ones', column: 'col1' }, { category: 'twos', column: 'col1' },
            { category: 'kniffel', column: 'col1' }, { category: 'chance', column: 'col1' }
        ];
        for (const field of priorities) {
            if (this._isFieldAvailable(field.category, field.column)) return field;
        }
        for (const column of Object.keys(this.MULTIPLIERS).reverse()) { // Start with less valuable columns
            for (const category of this.SCORE_CATEGORIES) {
                if (this._isFieldAvailable(category, column)) return { category, column };
            }
        }
        return null;
    }
}

async function executeComputerMove(move, turnId) {
    if (turnId !== state.turnId) return;

    if (state.settings.sound) {
        computerChatterSeq.stop();
        Tone.Transport.stop();
        confirmBeep.triggerAttackRelease("A3", "16n");
    }

    const diceToUse = (move.column === 'col4') ? state.firstRollDice : state.dice;
    const score = move.type === 'STREICHEN' ? -1 : calculateScore(move.category, diceToUse);
    state.scores.computer[move.column][move.category] = score;
    updateState({ lastAiMove: { category: move.category, column: move.column } });

    if (state.settings.logGame) {
        state.gameLog.push({ type: move.type === 'STREICHEN' ? 'strike' : 'entry', player: 'computer', category: move.category, column: move.column, score, dice: [...diceToUse], turn: state.turn, rollsLeft: state.rollsLeft, timestamp: Date.now() });
    }

    const chosenCell = document.getElementById(`computer-${move.category}-${move.column}`);
    if (chosenCell) {
        chosenCell.classList.add('ai-thinking');
        await new Promise(res => setTimeout(res, 1200));
        chosenCell.classList.remove('ai-thinking');
    }
    endTurn();
}

export async function computerTurn() {
    const turnId = ++state.turnId;
    const kiPlayer = new KniffelAI(state.scores.computer);

    updateState({ rollsLeft: 3, dice: [0, 0, 0, 0, 0], kept: [false, false, false, false, false], hasRolledMoreThanOnce: false });
    render();
    if (turnId !== state.turnId) return;
    await new Promise(res => setTimeout(res, state.settings.aiDelayLong));
    if (turnId !== state.turnId) return;

    for (let roll = 1; roll <= 3; roll++) {
        await animateAndRollDice(state.kept.filter(k => !k).length);
        updateState({ gamePhase: 'afterRoll', rollsLeft: 3 - roll });
        if (roll === 1) updateState({ firstRollDice: [...state.dice] });
        render();
        if (state.settings.logGame) state.gameLog.push({ type: 'roll', player: 'computer', dice: [...state.dice], kept: [...state.kept], turn: state.turn, rollsLeft: state.rollsLeft, timestamp: Date.now() });
        await new Promise(r => setTimeout(r, state.settings.aiDelayMedium));
        if (turnId !== state.turnId) return;

        kiPlayer.scorecard = state.scores.computer;
        const decision = kiPlayer.getBestAction(state.dice, roll);

        if (decision.action === 'Eintragen') {
            await executeComputerMove({ type: 'EINTRAGEN', ...decision.details }, turnId);
            return;
        }
        if (roll < 3 && decision.action === 'Weiterwürfeln') {
            updateState({ kept: decision.details, hasRolledMoreThanOnce: true });
            render();
            await new Promise(r => setTimeout(r, state.settings.aiDelayMedium));
            if (turnId !== state.turnId) return;
        } else {
            break;
        }
    }

    if (turnId !== state.turnId) return;
    const finalDecision = kiPlayer.getBestAction(state.dice, 3);
    const moveType = finalDecision.action === 'Eintragen' ? 'EINTRAGEN' : 'STREICHEN';
    const moveDetails = finalDecision.details || kiPlayer._determineFieldToScratch();
    if (moveDetails) {
        await executeComputerMove({ type: moveType, ...moveDetails }, turnId);
    } else {
        endTurn();
    }
}
