const SETTINGS_KEY = 'triffel_settings_v1';
const SAVE_KEY = 'triffel_save_v1';

export function saveSettings(settings) {
    try {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (err) {
        console.warn('Einstellungen konnten nicht gespeichert werden:', err);
    }
}

export function loadSettings() {
    try {
        const raw = localStorage.getItem(SETTINGS_KEY);
        if (!raw) return null;
        return JSON.parse(raw);
    } catch (err) {
        console.warn('Einstellungen konnten nicht geladen werden:', err);
        return null;
    }
}

export function saveGameState(state) {
    if (!state || !state.scores || state.gamePhase === 'gameOver') return;
    try {
        const snapshot = {
            ...state,
            savedAt: Date.now()
        };
        localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
    } catch (err) {
        console.warn('Spielstand konnte nicht gespeichert werden:', err);
    }
}

export function loadGameState() {
    try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.scores || !parsed.scores.player || !parsed.scores.computer) {
            return null;
        }
        return parsed;
    } catch (err) {
        console.warn('Spielstand konnte nicht geladen werden:', err);
        return null;
    }
}

export function clearGameState() {
    try {
        localStorage.removeItem(SAVE_KEY);
    } catch (err) {
        console.warn('Spielstand konnte nicht gelöscht werden:', err);
    }
}
