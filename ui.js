// ui.js: Verantwortlich für die visuelle Darstellung und das Update der DOM-Elemente.

import { state } from './state.js';
import { rollDice, selectScore, toggleKeep, restoreLastPlayerState } from './gameLogic.js';

/**
 * Aktualisiert das Scoreboard in der UI.
 */
export function updateScoreModal() {
    const scores = state.scores;
    const playerScores = scores.player;
    const aiScores = scores.ai;

    const header = document.getElementById('scoreboard-header');
    const body = document.getElementById('scoreboard-body');

    if (!header || !body) return;

    header.innerHTML = `
        <tr class="text-lcars-orange">
            <th class="p-2">Player</th>
            <th class="p-2">Spalte 1 (x1)</th>
            <th class="p-2">Spalte 2 (x2)</th>
            <th class="p-2">Spalte 3 (x2)</th>
            <th class="p-2">Spalte 4 (x3)</th>
            <th class="p-2">KI</th>
        </tr>
    `;

    let html = '';
    for (let r = 0; r < 5; r++) {
        html += `<tr>`;
        html += `<td class="p-2 border border-gray-700">Row ${r + 1}</td>`;
        for (let c = 0; c < 4; c++) {
            const val = playerScores[c][r];
            const isAvailable = val === null;
            
            // Highlight available cells for player turn
            const classList = (state.currentTurn === 'player' && isAvailable) 
                ? 'score-cell available bg-blue-900/30' 
                : 'score-cell';
            
            html += `<td class="${classList} p-2 border border-gray-700" 
                        data-player="player" 
                        data-category="col${c}" 
                        data-column="${c}" 
                        data-row="${r}">
                        ${val !== null ? val : ''}
                     </td>`;
        }
        html += `<td class="p-2 border border-gray-700">${aiScores[0][r] !== null ? aiScores[0][r] : ''}</td>`;
        html += `</tr>`;
    }
    body.innerHTML = html;
}

/**
 * Spielt die Boarding-Sequenz ab (Text-Animation).
 */
export async function playBoardingSequence() {
    const container = document.getElementById('boarding-text-container');
    const setupScreen = document.getElementById('setup-screen');
    const boardingScreen = document.getElementById('boarding-screen');
    const gameContainer = document.getElementById('game-container');

    // Stelle sicher, dass das Boarding-Screen sichtbar ist und im Vordergrund steht
    if (boardingScreen) {
        boardingScreen.classList.remove('hidden');
        boardingScreen.style.display = 'flex';
        boardingScreen.style.zIndex = '100';
    }

    const messages = [
        "Initialisiere Triffel-System...",
        "Verbindung zur Brücke hergestellt.",
        "Sicherheitsprotokolle aktiv.",
        "Bereit zum Einsatz, Captain."
    ];

    if (container) {
        container.innerHTML = '';
        for (const msg of messages) {
            const p = document.createElement('p');
            p.className = 'text-lcars-tan animate-pulse';
            p.textContent = `> ${msg}`;
            container.appendChild(p);
            await new Promise(resolve => setTimeout(resolve, 1000));
        }
    }
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Verstecke alle Übergangs-Bildschirme
    if (setupScreen) {
        setupScreen.classList.add('hidden');
        setupScreen.style.display = 'none';
    }
    
    if (boardingScreen) {
        boardingScreen.classList.add('hidden');
        boardingScreen.style.display = 'none';
    }
    
    if (gameContainer) {
        gameContainer.classList.remove('hidden');
        gameContainer.style.display = 'block';
    }

    updateScoreModal();
}

/**
 * Aktualisiert die Würfel-Anzeige in der UI.
 */
export function updateDiceUI() {
    const diceElements = document.querySelectorAll('.dice');
    state.currentDice.forEach((val, index) => {
        if (diceElements[index]) {
            diceElements[index].textContent = val;
            // Visuelle Markierung für behaltene Würfel
            if (state.keptDice[index]) {
                diceElements[index].classList.add('bg-lcars-blue', 'border-lcars-blue');
            } else {
                diceElements[index].classList.remove('bg-lcars-blue', 'border-lcars-blue');
            }
        }
    });

    // Update Rolls Left icons
    const rollsLeftIcons = document.getElementById('rolls-left-icons');
    if (rollsLeftIcons) {
        rollsLeftIcons.innerHTML = '';
        for (let i = 0; i < state.currentRollsLeft; i++) {
            const icon = document.createElement('div');
            icon.className = 'w-4 h-4 bg-lcars-orange rounded-full';
            rollsLeftIcons.appendChild(icon);
        }
    }
}

// Exportiere die Funktionen für main.js
export { rollDice, selectScore, toggleKeep, restoreLastPlayerState, updateDiceUI };
