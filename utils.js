// utils.js: Hilfsfunktionen für das gesamte Projekt.

/**
 * Erzeugt eine zufällige Zahl zwischen einem Minimum und einem Maximum.
 * @param {number} min 
 * @param {number} max 
 * @returns {number}
 */
export function getRandomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Formatiert eine Zahl als String (z.B. für Punktwerte).
 * @param {number|null} value 
 * @param {number} decimals 
 * @returns {string}
 */
export function formatNumber(value, decimals = 0) {
    if (value === null || value === undefined) return '-';
    return value.toFixed(decimals);
}

/**
 * Erzeugt eine Verzögerung (Delay) basierend auf Millisekunden.
 * @param {number} ms 
 * @returns {Promise<void>}
 */
export function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Prüft, ob eine Zahl in einem Bereich liegt.
 * @param {number} value 
 * @param {number} min 
 * @param {number} max 
 * @returns {boolean}
 */
export function isWithinRange(value, min, max) {
    return value >= min && value <= max;
}

/**
 * Hilfsfunktion zum einfachen Ausführen von asynchronen Funktionen mit Error-Handling.
 * @param {Function} fn 
 * @returns {Promise<void>}
 */
export async function safeExecute(fn) {
    try {
        await fn();
    } catch (error) {
        console.error("Error during execution:", error);
    }
}
