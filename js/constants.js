export const CATEGORIES = [
    { id: 'ones', name: 'Einser', isUpper: true, value: 1 },
    { id: 'twos', name: 'Zweier', isUpper: true, value: 2 },
    { id: 'threes', name: 'Dreier', isUpper: true, value: 3 },
    { id: 'fours', name: 'Vierer', isUpper: true, value: 4 },
    { id: 'fives', name: 'Fünfer', isUpper: true, value: 5 },
    { id: 'sixes', name: 'Sechser', isUpper: true, value: 6 },
    { id: 'upperTotal', name: 'Summe Oben', isTotal: true },
    { id: 'bonus', name: 'Bonus (63+)', isTotal: true },
    { id: 'upperGrandTotal', name: 'Gesamt Oben', isTotal: true },
    { id: 'threeOfAKind', name: '3er-Pasch', isUpper: false },
    { id: 'fourOfAKind', name: '4er-Pasch', isUpper: false },
    { id: 'Full House', name: 'Full House', isUpper: false },
    { id: 'smallStraight', name: 'Kl. Straße', isUpper: false },
    { id: 'largeStraight', name: 'Gr. Straße', isUpper: false },
    { id: 'kniffel', name: 'TRIFFEL', isUpper: false },
    { id: 'chance', name: 'Chance', isUpper: false },
    { id: 'lowerTotal', name: 'Summe Unten', isTotal: true },
    { id: 'grandTotal', name: 'Gesamt', isTotal: true },
];

export const TOP_DOWN_ORDER = [
    'ones', 'twos', 'threes', 'fours', 'fives', 'sixes',
    'threeOfAKind', 'fourOfAKind', 'Full House', 'smallStraight',
    'largeStraight', 'kniffel', 'chance'
];

export const STAR_TREK_NAMES = [
    'Data', 'Spock', 'Worf', 'Picard', 'Riker',
    'Geordi', 'Seven of Nine', 'Janeway', 'Sisko'
];

export const COLUMN_MULTIPLIERS = { col1: 1, col2: 2, col3: 2, col4: 3 };
export const BONUS_THRESHOLD = 63;
export const BONUS_POINTS = 35;

export const DIE_ICON_SVG = `<svg width="24" height="24" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.15 28.33L50 5L94.85 28.33V71.67L50 95L5.15 71.67V28.33Z" stroke="var(--lcars-tan)" stroke-width="5"/><path d="M5.15 28.33L50 50M94.85 28.33L50 50M5.15 71.67L50 50" stroke="var(--lcars-tan)" stroke-width="3"/></svg>`;

export const LOCK_ICON_SVG = `<svg class="lock-icon" viewBox="0 0 24 24"><path stroke="var(--lcars-tan)" stroke-width="2" fill="var(--lcars-bg)" d="M12 1.5A5.25 5.25 0 006.75 6.75v3H6a3 3 0 00-3 3v7.5a3 3 0 003 3h12a3 3 0 003-3v-7.5a3 3 0 00-3-3h-.75v-3A5.25 5.25 0 0012 1.5zM8.25 6.75a3.75 3.75 0 017.5 0v3H8.25v-3z"></path></svg>`;
