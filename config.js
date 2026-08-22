// config.js: Zentrale Definition der Spielregeln und Konfigurationen.

export const CONFIG = {
    COLUMNS: 4,
    ROWS: 5,
    MULTIPLIERS: [1, 2, 2, 3], // Spalte 1 (x1), Spalte 2 (x2), Spalte 3 (x2), Spalte 4 (x3)
    
    // Regeln für die Spalten
    RULES: {
        COL_0: { name: 'Normal', type: 'free' }, 
        COL_1: { name: 'Top-Down', type: 'ordered', direction: 'down' }, 
        COL_2: { name: 'Bottom-Up', type: 'ordered', direction: 'up' }, 
        COL_3: { name: 'First-Throw-Only', type: 'restricted' } 
    },

    // Definition der Würfel-Aktionen
    ACTIONS: {
        ROLL: 'roll',
        KEEP: 'keep',
        SELECT_SCORE: 'select_score',
        UNDO: 'undo',
        NEW_GAME: 'new_game'
    }
};

/**
 * Hilfsfunktion zur Validierung von Bewegungen (Platzhalter für Erweiterungen)
 */
export function isValidMove(column, row, scores, turn) {
    return true; 
}
