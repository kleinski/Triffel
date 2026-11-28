import { TOP_DOWN_ORDER, COLUMN_MULTIPLIERS, BONUS_THRESHOLD } from './constants.js';
import { isFieldAvailable } from './scoring.js';

// --- EXACT 2-STEP BELLMAN EXPECTED-VALUE SOLVER ---

export const KNIFFEL_AI_TABLES = (() => {
    const CATS = TOP_DOWN_ORDER;
    const FACT = [1, 1, 2, 6, 24, 120];

    function genMultisets(len, minVal = 1, cur = [], out = []) {
        if (cur.length === len) {
            out.push(cur.slice());
            return out;
        }
        for (let v = minVal; v <= 6; v++) {
            cur.push(v);
            genMultisets(len, v, cur, out);
            cur.pop();
        }
        return out;
    }

    function multisetProb(arr) {
        const n = arr.length;
        if (n === 0) return 1;
        const counts = [0, 0, 0, 0, 0, 0, 0];
        for (let i = 0; i < n; i++) counts[arr[i]]++;
        let denom = 1;
        for (let v = 1; v <= 6; v++) denom *= FACT[counts[v]];
        return (FACT[n] / denom) / Math.pow(6, n);
    }

    function calcRawScore(dice, catIdx) {
        const counts = [0, 0, 0, 0, 0, 0];
        let sum = 0;
        for (let i = 0; i < 5; i++) {
            counts[dice[i] - 1]++;
            sum += dice[i];
        }
        if (catIdx < 6) return counts[catIdx] * (catIdx + 1);
        switch (catIdx) {
            case 6: return counts.some(c => c >= 3) ? sum : 0; // threeOfAKind
            case 7: return counts.some(c => c >= 4) ? sum : 0; // fourOfAKind
            case 8: return ((counts.includes(3) && counts.includes(2)) || counts.includes(5)) ? 25 : 0; // Full House
            case 9: { // smallStraight
                let mask = 0;
                for (let i = 0; i < 5; i++) mask |= (1 << (dice[i] - 1));
                return ((mask & 0b001111) === 0b001111 || (mask & 0b011110) === 0b011110 || (mask & 0b111100) === 0b111100) ? 30 : 0;
            }
            case 10: { // largeStraight
                let mask = 0;
                for (let i = 0; i < 5; i++) mask |= (1 << (dice[i] - 1));
                return (mask === 0b011111 || mask === 0b111110) ? 40 : 0;
            }
            case 11: return counts.includes(5) ? 50 : 0; // kniffel
            case 12: return sum; // chance
            default: return 0;
        }
    }

    const hands = genMultisets(5);
    const handKeyToIdx = new Map();
    const handScores = new Array(hands.length);
    for (let h = 0; h < hands.length; h++) {
        handKeyToIdx.set(hands[h].join(''), h);
        const sc = new Int8Array(13);
        for (let c = 0; c < 13; c++) sc[c] = calcRawScore(hands[h], c);
        handScores[h] = sc;
    }

    // Alle 462 möglichen Halte-Multimengen (Größe 0..5)
    const kepts = [];
    const keptKeyToIdx = new Map();
    for (let k = 0; k <= 5; k++) {
        for (const m of genMultisets(k)) {
            keptKeyToIdx.set(m.join(''), kepts.length);
            kepts.push(m);
        }
    }

    // Roll-Ergebnisse für 0..5 neu geworfene Würfel mit exakter Wahrscheinlichkeit
    const rollsByCount = [];
    for (let r = 0; r <= 5; r++) {
        rollsByCount.push(genMultisets(r).map(m => ({ dice: m, prob: multisetProb(m) })));
    }

    // Übergangstabelle: für jeden der 462 Halte-Zustände -> [handIdx, prob]
    const transitions = new Array(kepts.length);
    for (let ki = 0; ki < kepts.length; ki++) {
        const held = kepts[ki];
        const r = 5 - held.length;
        const rollList = rollsByCount[r];
        const trans = new Array(rollList.length);
        for (let ri = 0; ri < rollList.length; ri++) {
            const combined = held.concat(rollList[ri].dice).sort((a, b) => a - b);
            trans[ri] = [handKeyToIdx.get(combined.join('')), rollList[ri].prob];
        }
        transitions[ki] = trans;
    }

    // Eindeutige Halte-Optionen pro 5-Würfel-Hand (ohne alle 5 zu behalten -> das wäre Eintragen)
    const handKepts = new Array(hands.length);
    for (let h = 0; h < hands.length; h++) {
        const hand = hands[h];
        const seen = new Set();
        const list = [];
        for (let mask = 0; mask < 31; mask++) {
            const sub = [];
            for (let b = 0; b < 5; b++) {
                if (mask & (1 << b)) sub.push(hand[b]);
            }
            const key = sub.join('');
            if (!seen.has(key)) {
                seen.add(key);
                list.push(keptKeyToIdx.get(key));
            }
        }
        handKepts[h] = list;
    }

    return { CATS, hands, handKeyToIdx, handScores, kepts, keptKeyToIdx, transitions, handKepts };
})();

const DIFFICULTY_PROFILES = {
    max:    { noise: 0,    bonusScale: 1.0,  stopBias: -0.25, twoStepLookahead: true,  suboptimalKeepChance: 0    },
    medium: { noise: 7.5,  bonusScale: 0.75, stopBias:  3.0,  twoStepLookahead: false, suboptimalKeepChance: 0.12 },
    easy:   { noise: 18.0, bonusScale: 0.35, stopBias:  8.5,  twoStepLookahead: false, suboptimalKeepChance: 0.35 }
};

export class KniffelAI {
    constructor(scorecard = {}, difficulty = 'max') {
        this.scorecard = scorecard;
        this.difficulty = DIFFICULTY_PROFILES[difficulty] ? difficulty : 'max';
        this.profile = DIFFICULTY_PROFILES[this.difficulty];
        this.SCORE_CATEGORIES = KNIFFEL_AI_TABLES.CATS;
        this.COLUMNS = ['col1', 'col2', 'col3', 'col4'];
        this.MULTIPLIERS = COLUMN_MULTIPLIERS;
        this.BONUS_THRESHOLD = BONUS_THRESHOLD;

        // Realistische Basis-Erwartungswerte pro Kategorie je Spaltentyp (für Opportunitätskosten)
        this.EXPECTED_BASE = {
            free: [2.4, 5.2, 8.2, 11.2, 14.2, 17.4, 20, 21, 22, 27, 33, 20, 23],
            seq:  [2.1, 4.5, 7.2, 10.2, 13.0, 16.0, 17, 14, 17, 21, 20,  7, 21],
            col4: [1.6, 3.2, 4.8,  6.5,  8.5, 11.0, 15, 11, 14, 19, 16,  4, 22]
        };
    }

    _isFieldAvailable(category, column) {
        return isFieldAvailable(this.scorecard, category, column);
    }

    _getColumnContext(column) {
        const colData = this.scorecard[column] || {};
        let upperTotal = 0;
        let upperFilled = 0;
        let maxRemainingUpper = 0;
        let filledCount = 0;

        for (let i = 0; i < 13; i++) {
            const cat = this.SCORE_CATEGORIES[i];
            const val = colData[cat];
            if (val !== null && val !== undefined) {
                filledCount++;
                if (i < 6) {
                    upperFilled++;
                    if (val > 0) upperTotal += val;
                }
            } else if (i < 6) {
                maxRemainingUpper += 5 * (i + 1);
            }
        }

        return {
            upperTotal,
            upperFilled,
            maxRemainingUpper,
            filledCount,
            remainingInCol: 13 - filledCount,
            bonusAlreadySecured: upperTotal >= this.BONUS_THRESHOLD,
            bonusStillPossible: (upperTotal + maxRemainingUpper) >= this.BONUS_THRESHOLD
        };
    }

    _getAvailableMoves(rollNumber, allowStrike) {
        const moves = [];
        let totalRemaining = 0;
        const colContexts = {};

        for (const col of this.COLUMNS) {
            const ctx = this._getColumnContext(col);
            colContexts[col] = ctx;
            totalRemaining += ctx.remainingInCol;
        }

        for (const col of this.COLUMNS) {
            const mult = this.MULTIPLIERS[col];
            const ctx = colContexts[col];
            const expTable = col === 'col1' ? this.EXPECTED_BASE.free : (col === 'col4' ? this.EXPECTED_BASE.col4 : this.EXPECTED_BASE.seq);
            const canScoreCol = (col !== 'col4') || (rollNumber === 1);

            let seqUrgency = 0;
            if (col === 'col2' || col === 'col3') {
                const ratio = totalRemaining > 0 ? ctx.remainingInCol / totalRemaining : 0;
                if (ratio > 0.28) seqUrgency = (ratio - 0.25) * 24;
            }

            for (let c = 0; c < 13; c++) {
                const cat = this.SCORE_CATEGORIES[c];
                if (!this._isFieldAvailable(cat, col)) continue;
                if (!canScoreCol && !allowStrike) continue;

                moves.push({
                    catIdx: c,
                    category: cat,
                    column: col,
                    mult,
                    ctx,
                    expected: expTable[c],
                    canScore: canScoreCol,
                    seqUrgency
                });
            }
        }
        return moves;
    }

    _evaluateMoveForHand(handIdx, move, allowStrike) {
        const rawPts = move.canScore ? KNIFFEL_AI_TABLES.handScores[handIdx][move.catIdx] : 0;
        const isStrike = rawPts === 0;
        if (isStrike && !allowStrike) return -Infinity;

        const { catIdx, mult, ctx, expected, seqUrgency } = move;

        let bonusDelta = 0;
        if (catIdx < 6 && !ctx.bonusAlreadySecured && ctx.bonusStillPossible) {
            const dieVal = catIdx + 1;
            const newUpper = ctx.upperTotal + rawPts;
            const otherMax = ctx.maxRemainingUpper - 5 * dieVal;

            if (newUpper >= this.BONUS_THRESHOLD) {
                bonusDelta = 35 * mult;
            } else if (newUpper + otherMax < this.BONUS_THRESHOLD) {
                bonusDelta = -18 * mult;
            } else {
                const par = 3 * dieVal;
                const diffFromPar = rawPts - par;
                const weight = move.column === 'col4' ? 0.65 : 1.35;
                bonusDelta = diffFromPar * weight * mult;
            }
        }

        let value = (rawPts - expected) * mult + bonusDelta * this.profile.bonusScale;

        if (seqUrgency > 0) {
            value += isStrike ? seqUrgency * 0.65 : seqUrgency;
        }

        if (isStrike) {
            value -= 2.0;
        }

        return value;
    }

    _bestMoveForHand(handIdx, moves, allowStrike, applyNoise = false) {
        let bestVal = -Infinity;
        let bestMove = null;
        let bestIsStrike = false;
        const noiseAmp = applyNoise ? this.profile.noise : 0;

        for (let i = 0; i < moves.length; i++) {
            const m = moves[i];
            let val = this._evaluateMoveForHand(handIdx, m, allowStrike);
            if (val === -Infinity) continue;
            if (noiseAmp > 0) {
                val += (Math.random() - 0.5) * 2 * noiseAmp;
            }
            if (val > bestVal) {
                bestVal = val;
                bestMove = m;
                bestIsStrike = (!m.canScore) || (KNIFFEL_AI_TABLES.handScores[handIdx][m.catIdx] === 0);
            }
        }
        return { value: bestVal, move: bestMove, isStrike: bestIsStrike };
    }

    _pickKeptOption(scoredOptions) {
        scoredOptions.sort((a, b) => b.ev - a.ev);
        if (scoredOptions.length > 1 && this.profile.suboptimalKeepChance > 0 && Math.random() < this.profile.suboptimalKeepChance) {
            const altIdx = Math.min(scoredOptions.length - 1, 1 + Math.floor(Math.random() * Math.min(2, scoredOptions.length - 1)));
            return scoredOptions[altIdx];
        }
        return scoredOptions[0];
    }

    _keptMultisetToMask(dice, keptMultiset) {
        const remaining = keptMultiset.slice();
        return dice.map(d => {
            const idx = remaining.indexOf(d);
            if (idx !== -1) {
                remaining.splice(idx, 1);
                return true;
            }
            return false;
        });
    }

    getBestAction(dice, rollNumber) {
        const sortedKey = [...dice].sort((a, b) => a - b).join('');
        const handIdx = KNIFFEL_AI_TABLES.handKeyToIdx.get(sortedKey);
        if (handIdx === undefined) {
            return { score: -Infinity, action: 'Keine Aktion möglich', details: null };
        }

        if (rollNumber >= 3) {
            const moves3 = this._getAvailableMoves(3, true);
            const best3 = this._bestMoveForHand(handIdx, moves3, true, true);
            if (!best3.move) {
                return { score: -Infinity, action: 'Keine Aktion möglich', details: null };
            }
            return {
                score: best3.value,
                action: best3.isStrike ? 'Streichen' : 'Eintragen',
                details: { category: best3.move.category, column: best3.move.column }
            };
        }

        const moves3 = this._getAvailableMoves(3, true);
        const V3 = new Float64Array(252);
        for (let h = 0; h < 252; h++) {
            V3[h] = this._bestMoveForHand(h, moves3, true, false).value;
        }

        const transitions = KNIFFEL_AI_TABLES.transitions;
        const Q2 = new Float64Array(transitions.length);
        for (let ki = 0; ki < transitions.length; ki++) {
            const trans = transitions[ki];
            let ev = 0;
            for (let t = 0; t < trans.length; t++) {
                ev += trans[t][1] * V3[trans[t][0]];
            }
            Q2[ki] = ev;
        }

        if (rollNumber === 2) {
            const moves2 = this._getAvailableMoves(2, false);
            const bestNow = this._bestMoveForHand(handIdx, moves2, false, true);

            const keptOptions = KNIFFEL_AI_TABLES.handKepts[handIdx];
            const scored = keptOptions.map(ki => ({ ki, ev: Q2[ki] }));
            const chosenKeep = this._pickKeptOption(scored);

            if (bestNow.move && bestNow.value + this.profile.stopBias >= chosenKeep.ev) {
                return {
                    score: bestNow.value,
                    action: 'Eintragen',
                    details: { category: bestNow.move.category, column: bestNow.move.column }
                };
            }
            return {
                score: chosenKeep.ev,
                action: 'Weiterwürfeln',
                details: this._keptMultisetToMask(dice, KNIFFEL_AI_TABLES.kepts[chosenKeep.ki])
            };
        }

        const handKepts = KNIFFEL_AI_TABLES.handKepts;
        const moves1 = this._getAvailableMoves(1, false);
        const bestNow1 = this._bestMoveForHand(handIdx, moves1, false, true);

        let targetValues;
        if (this.profile.twoStepLookahead) {
            const moves2 = this._getAvailableMoves(2, false);
            const V2 = new Float64Array(252);
            for (let h = 0; h < 252; h++) {
                let bestVal = this._bestMoveForHand(h, moves2, false, false).value;
                const opts = handKepts[h];
                for (let i = 0; i < opts.length; i++) {
                    const ev = Q2[opts[i]];
                    if (ev > bestVal) bestVal = ev;
                }
                V2[h] = bestVal;
            }
            targetValues = V2;
        } else {
            // 1-Schritt-Lookahead für leichtere/mittlere Gegner
            targetValues = V3;
        }

        const keptOptions1 = handKepts[handIdx];
        const scored1 = keptOptions1.map(ki => {
            const trans = transitions[ki];
            let ev = 0;
            for (let t = 0; t < trans.length; t++) {
                ev += trans[t][1] * targetValues[trans[t][0]];
            }
            return { ki, ev };
        });
        const chosenKeep1 = this._pickKeptOption(scored1);

        if (bestNow1.move && bestNow1.value + this.profile.stopBias >= chosenKeep1.ev) {
            return {
                score: bestNow1.value,
                action: 'Eintragen',
                details: { category: bestNow1.move.category, column: bestNow1.move.column }
            };
        }
        return {
            score: chosenKeep1.ev,
            action: 'Weiterwürfeln',
            details: this._keptMultisetToMask(dice, KNIFFEL_AI_TABLES.kepts[chosenKeep1.ki])
        };
    }
}

export function evaluatePlayerMoveQualities(scorecard, dice, rollNumber) {
    const qualities = {};
    if (!dice || dice.length !== 5 || dice.some(d => d < 1 || d > 6)) return qualities;

    const sortedKey = [...dice].sort((a, b) => a - b).join('');
    const handIdx = KNIFFEL_AI_TABLES.handKeyToIdx.get(sortedKey);
    if (handIdx === undefined) return qualities;

    const ai = new KniffelAI(scorecard);
    const moves = ai._getAvailableMoves(rollNumber, false);

    for (const move of moves) {
        const val = ai._evaluateMoveForHand(handIdx, move, false);
        if (val === -Infinity) continue;

        let tier = 'solid';
        if (val >= 12) tier = 'top';
        else if (val < -4) tier = 'weak';

        qualities[`${move.column}:${move.category}`] = tier;
    }

    return qualities;
}

export function findAvailableFieldToStrike(scorecard, kiPlayer = null) {
    const ai = kiPlayer || new KniffelAI(scorecard);
    const priorities = [
        { category: 'ones', column: 'col1' },
        { category: 'twos', column: 'col1' },
        { category: 'kniffel', column: 'col1' },
        { category: 'chance', column: 'col1' }
    ];

    for (const field of priorities) {
        if (ai._isFieldAvailable(field.category, field.column)) {
            return field;
        }
    }

    for (let i = 1; i <= 4; i++) {
        const col = `col${i}`;
        const order = (i === 3) ? [...TOP_DOWN_ORDER].reverse() : TOP_DOWN_ORDER;
        for (const catId of order) {
            if (ai._isFieldAvailable(catId, col)) {
                return { category: catId, column: col };
            }
        }
    }

    return null;
}
