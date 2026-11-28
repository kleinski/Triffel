import { TOP_DOWN_ORDER, BONUS_THRESHOLD, BONUS_POINTS } from './constants.js';

export function calculateScore(category, dice) {
    const counts = Array(6).fill(0);
    let sum = 0;
    dice.forEach(d => {
        counts[d - 1]++;
        sum += d;
    });
    switch (category) {
        case 'ones': return counts[0] * 1;
        case 'twos': return counts[1] * 2;
        case 'threes': return counts[2] * 3;
        case 'fours': return counts[3] * 4;
        case 'fives': return counts[4] * 5;
        case 'sixes': return counts[5] * 6;
        case 'threeOfAKind': return counts.some(c => c >= 3) ? sum : 0;
        case 'fourOfAKind': return counts.some(c => c >= 4) ? sum : 0;
        case 'Full House': return ((counts.includes(3) && counts.includes(2)) || counts.includes(5)) ? 25 : 0;
        case 'kniffel': return counts.some(c => c >= 5) ? 50 : 0;
        case 'chance': return sum;
        case 'smallStraight': return /1234|2345|3456/.test([...new Set(dice)].sort().join('')) ? 30 : 0;
        case 'largeStraight': return /12345|23456/.test([...new Set(dice)].sort().join('')) ? 40 : 0;
        default: return 0;
    }
}

export function calculateColumnTotals(colScores) {
    let upperTotal = 0;
    let lowerTotal = 0;

    TOP_DOWN_ORDER.forEach((catId, index) => {
        const score = colScores[catId];
        if (score > 0) {
            if (index < 6) upperTotal += score;
            else lowerTotal += score;
        }
    });

    const bonus = upperTotal >= BONUS_THRESHOLD ? BONUS_POINTS : 0;
    const upperGrandTotal = upperTotal + bonus;
    const grandTotal = upperGrandTotal + lowerTotal;

    return { upperTotal, bonus, upperGrandTotal, lowerTotal, grandTotal };
}

export function isFieldAvailable(scorecard, category, column) {
    const colData = scorecard[column];
    if (colData && colData[category] !== undefined && colData[category] !== null) {
        return false;
    }
    if (column === 'col1' || column === 'col4') return true;

    const idx = TOP_DOWN_ORDER.indexOf(category);
    if (column === 'col2') {
        for (let i = 0; i < idx; i++) {
            const prev = TOP_DOWN_ORDER[i];
            if (!colData || colData[prev] === null || colData[prev] === undefined) return false;
        }
        return true;
    }
    if (column === 'col3') {
        for (let i = idx + 1; i < TOP_DOWN_ORDER.length; i++) {
            const next = TOP_DOWN_ORDER[i];
            if (!colData || colData[next] === null || colData[next] === undefined) return false;
        }
        return true;
    }
    return false;
}

export function hasOnlyCol4Remaining(scorecard) {
    for (const col of ['col1', 'col2', 'col3']) {
        const colData = scorecard[col];
        if (!colData) return false;
        for (const catId of TOP_DOWN_ORDER) {
            if (colData[catId] === null || colData[catId] === undefined) {
                return false;
            }
        }
    }
    return true;
}
