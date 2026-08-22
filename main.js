// main.js: Haupteinstiegspunkt der Anwendung.
// Initialisiert das Spiel und verbindet Event-Listener mit den entsprechenden Aktionen.

import * as dom from './dom.js';
import { state, globalSettings, updateGlobalSetting } from './state.js';
import { setupAudio } from './audio.js';
import { playBoardingSequence, updateScoreModal } from './ui.js';
import { rollDice, selectScore, toggleKeep, restoreLastPlayerState } from './gameLogic.js';

document.addEventListener('DOMContentLoaded', () => {
    // --- EVENT LISTENERS ---
    dom.startGameButton.addEventListener('click', () => {
        console.log("Start-Button geklickt");
        state.playerName = dom.playerNameInput.value || 'Spieler 1';
        console.log("Spielername gesetzt:", state.playerName);
        
        Tone.start().then(() => {
            console.log("Tone.start erfolgreich");
            return setupAudio();
        }).then(() => {
            console.log("setupAudio erfolgreich");
            return playBoardingSequence();
        }).then(() => {
            console.log("playBoardingSequence erfolgreich");
        }).catch(err => {
            console.error("Fehler in der Start-Sequenz:", err);
        });
    });

    dom.rollButton.addEventListener('click', rollDice);

    dom.helpButton.addEventListener('click', () => dom.helpModal.classList.remove('hidden'));
    dom.closeHelpButton.addEventListener('click', () => dom.helpModal.classList.add('hidden'));

    dom.showScoreButton.addEventListener('click', () => {
        updateScoreModal();
        dom.scoreModal.classList.remove('hidden');
    });
    dom.closeScoreButton.addEventListener('click', () => dom.scoreModal.classList.add('hidden'));

    const openSettings = () => dom.settingsModal.classList.remove('hidden');
    dom.settingsButton.addEventListener('click', openSettings);
    dom.settingsButtonSetup.addEventListener('click', openSettings);
    dom.closeSettingsButton.addEventListener('click', () => dom.settingsModal.classList.add('hidden'));

    dom.soundToggle.addEventListener('change', (e) => {
        updateGlobalSetting('sound', e.target.checked);
        Tone.Master.mute = !globalSettings.sound;
    });
    dom.screenshotToggle.addEventListener('change', (e) => {
        updateGlobalSetting('screenshots', e.target.checked);
    });
    dom.logToggle.addEventListener('change', (e) => {
        updateGlobalSetting('logGame', e.target.checked);
    });

    dom.diceElements.forEach(die => {
        die.addEventListener('click', () => toggleKeep(parseInt(die.dataset.index)));
    });

    dom.scoreboardBody.addEventListener('click', (e) => {
        const cell = e.target.closest('.score-cell');
        if (!cell || !cell.classList.contains('available')) return;
        const { player, category, column } = cell.dataset;
        if (player !== 'player') return;
        selectScore(category, column);
    });

    dom.newGameButton.addEventListener('click', () => {
        dom.gameOverModal.classList.add('hidden');
        dom.boardingTextContainer.innerHTML = '';
        dom.setupScreen.style.opacity = 1;
        dom.setupScreen.classList.remove('hidden');
        dom.gameContainer.classList.add('hidden');
    });

    dom.undoButton.addEventListener('click', () => dom.undoModal.classList.remove('hidden'));
    dom.undoYesButton.addEventListener('click', () => {
        restoreLastPlayerState();
        dom.undoModal.classList.add('hidden');
    });
    dom.undoNoButton.addEventListener('click', () => dom.undoModal.classList.add('hidden'));

    // AI Delay Sliders
    const setupSlider = (slider, valueDisplay, key) => {
        slider.value = globalSettings[key];
        valueDisplay.textContent = (globalSettings[key] / 1000).toFixed(1) + 's';
        slider.addEventListener('input', (e) => {
            const value = parseInt(e.target.value);
            updateGlobalSetting(key, value);
            valueDisplay.textContent = (value / 1000).toFixed(1) + 's';
        });
    };

    setupSlider(dom.delayShortSlider, dom.delayShortValue, 'aiDelayShort');
    setupSlider(dom.delayMediumSlider, dom.delayMediumValue, 'aiDelayMedium');
    setupSlider(dom.delayLongSlider, dom.delayLongValue, 'aiDelayLong');
});
