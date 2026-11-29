import { TOP_DOWN_ORDER, COLUMN_MULTIPLIERS } from './constants.js';
import { globalSettings, state, setState, applyStoredSettings, createInitialState } from './state.js';
import { calculateScore, hasOnlyCol4Remaining } from './scoring.js';
import { KniffelAI, findAvailableFieldToStrike } from './ai.js';
import {
    saveSettings, loadSettings, saveGameState, loadGameState, clearGameState
} from './storage.js';
import {
    initAudio, setMuted, playConfirmBeep, playComputerVoice,
    playWarpSound, playRollStart, playRollStop, stopComputerChatterAndBeep,
    playTribblePurr, playTribbleSqueak, playTribbleSwarmPurr
} from './audio.js';
import {
    dom, buildScoreboard, render, getFinalScoresHTML,
    updateScoreModal, triggerConfetti, takeScreenshot,
    initTribbleMascots, petTribble, triggerTribbleAlertPulse,
    renderOpponentPicker, showCommlinkMessage, setCommlinkSpeaking, resetCommlinkBar,
    setMobileScoreboardTab, scheduleMobileReturnToPlayer
} from './ui.js';
import { getOpponentByName } from './opponents.js';
import { triggerOpponentVoice } from './voices.js';
import { triggerTribbleSwarm } from './tribbles.js';

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const TOTAL_TURNS = TOP_DOWN_ORDER.length * 4 * 2; // 52 Runden × 2 Spieler = 104 Einzelzüge

const AI_SPEED_PROFILES = {
    slow:   { short: 950, medium: 1450, long: 1500 },
    normal: { short: 550, medium:  850, long: 1100 },
    fast:   { short: 250, medium:  400, long:  600 }
};

function getAiDelay(phase = 'medium') {
    const profile = AI_SPEED_PROFILES[globalSettings.aiSpeed] || AI_SPEED_PROFILES.normal;
    const base = profile[phase] || profile.medium;
    // Leichte natürliche Zufallsvariation (±20%)
    const jitter = 0.8 + Math.random() * 0.4;
    return Math.round(base * jitter);
}

let selectedStartPlayer = 'player';
let selectedOpponent = 'random';

// --- SETUP & RESUME ---
function refreshResumeBanner() {
    const saved = loadGameState();
    if (saved) {
        const round = saved.turn || 1;
        dom.resumeGameInfo.textContent = `${saved.playerName} vs. ${saved.computerName} · Runde ${round}/52`;
        dom.resumeGameContainer.classList.remove('hidden');
        if (saved.playerName) {
            dom.playerNameInput.value = saved.playerName;
        }
    } else {
        dom.resumeGameContainer.classList.add('hidden');
    }
}

async function resumeSavedGame() {
    const saved = loadGameState();
    if (!saved) return;

    await initAudio();
    saved.settings = { ...globalSettings };
    saved.turnId = (saved.turnId || 1) + 1;

    if (!saved.computerOpponentId) {
        const opp = getOpponentByName(saved.computerName);
        saved.computerOpponentId = opp.id;
        saved.aiDifficulty = opp.difficulty;
    }

    if (saved.turnsPlayed === undefined) {
        saved.turnsPlayed = Math.max(0, ((saved.turn || 1) - 1) * 2 + (saved.currentPlayer === 'computer' ? 1 : 0));
    }

    if (saved.currentPlayer === 'player' && saved.gamePhase === 'rolling') {
        saved.gamePhase = saved.rollsLeft === 0
            ? 'scoring'
            : (saved.dice && saved.dice.some(d => d > 0) ? 'afterRoll' : 'beforeRoll');
    }

    setState(saved);
    dom.setupScreen.classList.add('hidden');
    dom.setupScreen.style.opacity = 1;
    dom.gameContainer.classList.remove('hidden');
    buildScoreboard();

    if (state.currentPlayer === 'computer') {
        state.rollsLeft = 3;
        state.kept = [false, false, false, false, false];
        state.dice = [0, 0, 0, 0, 0];
        state.gamePhase = 'beforeRoll';
        setMobileScoreboardTab('computer');
        computerTurn();
    } else {
        setMobileScoreboardTab('player');
        render();
    }
}

function resetGameToSetup() {
    if (state && state.turnId) {
        state.turnId++; // Laufende KI-Züge abbrechen
    }
    clearGameState();
    dom.settingsModal.classList.add('hidden');
    dom.gameOverModal.classList.add('hidden');
    dom.gameContainer.classList.add('hidden');
    dom.boardingTextContainer.innerHTML = '';
    dom.setupScreen.style.opacity = 1;
    dom.setupScreen.classList.remove('hidden');
    refreshResumeBanner();
}

// --- BOARDING & GAME INIT ---
async function playBoardingSequence(playerName, startChoice, opponentChoice) {
    dom.setupScreen.style.opacity = 0;
    await sleep(500);
    dom.setupScreen.classList.add('hidden');
    dom.boardingScreen.style.opacity = '';
    dom.boardingScreen.classList.add('active');
    playConfirmBeep('C5', '8n');

    const lines = [
        'INITIALISIERE WARPKERN...',
        'SYNCHRONISIERE TRIFFEL-MATRIX...',
        'KALIBRIERE WAHRSCHEINLICHKEITS-ANTRIEBE...',
        `WILLKOMMEN AUF DER BRÜCKE, CAPTAIN ${playerName.toUpperCase()}`
    ];

    for (const line of lines) {
        const p = document.createElement('p');
        p.className = 'boarding-text';
        p.textContent = line;
        dom.boardingTextContainer.innerHTML = '';
        dom.boardingTextContainer.appendChild(p);
        playComputerVoice('C2', '1n');
        await sleep(100);
        p.style.opacity = 1;
        await sleep(1500);
    }

    playWarpSound();
    await sleep(500);
    dom.boardingScreen.style.opacity = 0;
    await sleep(500);
    dom.boardingScreen.classList.remove('active');
    dom.boardingScreen.style.opacity = '';
    initGame(playerName, startChoice, opponentChoice);
}

function initGame(playerName, startChoice = 'player', opponentChoice = 'random') {
    clearGameState();
    setState(createInitialState(playerName, startChoice, opponentChoice));
    dom.gameContainer.classList.remove('hidden');
    buildScoreboard();
    setMobileScoreboardTab(state.currentPlayer);
    resetCommlinkBar();
    triggerOpponentVoice(state.computerOpponentId, 'start', showCommlinkMessage, setCommlinkSpeaking);
    startTurn();
}

// --- TURN & DICE LOGIC ---
function startTurn() {
    if ((state.turnsPlayed || 0) >= TOTAL_TURNS) {
        gameOver();
        return;
    }

    state.rollsLeft = 3;
    state.kept = [false, false, false, false, false];
    state.dice = [0, 0, 0, 0, 0];
    state.firstRollDice = [];
    state.hasRolledMoreThanOnce = false;
    state.gamePhase = 'beforeRoll';
    state.undoUsedThisTurn = false;

    saveGameState(state);

    if (state.currentPlayer === 'computer') {
        computerTurn();
    } else {
        render();
    }
}

async function animateAndRollDice(diceToRollCount) {
    const rollDuration = 1200;
    playRollStart(diceToRollCount);
    state.gamePhase = 'rolling';

    dom.diceElements.forEach((die, index) => {
        if (!state.kept[index]) {
            die.style.animationDelay = `${Math.random() * 0.2}s`;
        }
    });
    render();

    await sleep(rollDuration);
    playRollStop(diceToRollCount);

    dom.diceElements.forEach((die, index) => {
        if (!state.kept[index]) {
            state.dice[index] = Math.floor(Math.random() * 6) + 1;
        }
        die.style.animationDelay = '';
    });
}

async function rollDice() {
    if (state.rollsLeft <= 0 || state.currentPlayer !== 'player' || state.gamePhase === 'rolling') return;
    setMobileScoreboardTab('player');

    const diceToRollCount = state.kept.filter(k => !k).length;
    if (diceToRollCount === 0 && state.rollsLeft > 0) {
        state.rollsLeft = 0;
        state.gamePhase = 'scoring';
        saveGameState(state);
        render();
        return;
    }

    if (state.rollsLeft < 3) {
        state.hasRolledMoreThanOnce = true;
    }
    state.rollsLeft--;
    await animateAndRollDice(diceToRollCount);

    if (state.settings.logGame) {
        state.gameLog.push({
            type: 'roll',
            player: 'player',
            dice: state.dice.slice(),
            kept: state.kept.slice(),
            turn: state.turn,
            rollsLeft: state.rollsLeft,
            timestamp: Date.now()
        });
    }

    if (state.rollsLeft === 2) {
        state.firstRollDice = [...state.dice];
        // Wenn nur noch Spalte 4 (nur 1. Wurf) offen ist, sind weitere Würfe sinnlos -> sofort werten/streichen
        if (hasOnlyCol4Remaining(state.scores.player)) {
            state.rollsLeft = 0;
        }
    }

    state.gamePhase = state.rollsLeft === 0 ? 'scoring' : 'afterRoll';
    saveGameState(state);
    render();

    if (state.settings.screenshots) {
        await takeScreenshot(`triffel_zug_${state.turn}_wurf_${3 - state.rollsLeft}.png`);
    }
}

function toggleKeep(index) {
    if (state.currentPlayer !== 'player' || state.rollsLeft === 0 || state.gamePhase === 'scoring') return;
    if (state.dice[index] === 0 || state.gamePhase === 'rolling') return;

    state.kept[index] = !state.kept[index];
    saveGameState(state);
    render();
}

async function selectScore(category, column) {
    state.lastPlayerState = JSON.parse(JSON.stringify(state));

    const cell = document.getElementById(`player-${category}-${column}`);
    const isStrike = cell.classList.contains('strikeable');
    const diceToUse = (column === 'col4' && !state.hasRolledMoreThanOnce) ? state.firstRollDice : state.dice;
    const score = isStrike ? -1 : calculateScore(category, diceToUse);

    if (score === 0 && !isStrike) return;

    state.scores.player[column][category] = score;
    if (category === 'kniffel' && score === 50) {
        triggerConfetti(cell);
        triggerTribbleSwarm(cell);
        playTribbleSwarmPurr();
        triggerOpponentVoice(state.computerOpponentId, 'playerTriffel', showCommlinkMessage, setCommlinkSpeaking);
    } else if (isStrike) {
        playTribbleSqueak();
        triggerTribbleAlertPulse();
        triggerOpponentVoice(state.computerOpponentId, 'playerStrike', showCommlinkMessage, setCommlinkSpeaking);
    } else if (
        ['largeStraight', 'Full House', 'fourOfAKind'].includes(category) ||
        (column === 'col4' && score >= 18)
    ) {
        triggerOpponentVoice(state.computerOpponentId, 'playerGood', showCommlinkMessage, setCommlinkSpeaking);
    }

    if (state.settings.logGame) {
        state.gameLog.push({
            type: isStrike ? 'strike' : 'entry',
            player: 'player',
            category,
            column,
            score,
            dice: diceToUse.slice(),
            turn: state.turn,
            rollsLeft: state.rollsLeft,
            timestamp: Date.now()
        });
    }

    if (state.settings.screenshots) {
        await takeScreenshot(`triffel_zug_${state.turn}_eintrag_${category}.png`);
    }
    endTurn();
}

function endTurn() {
    const previousPlayer = state.currentPlayer;
    state.turnsPlayed = (state.turnsPlayed || 0) + 1;
    state.turn = Math.floor(state.turnsPlayed / 2) + 1;
    state.currentPlayer = state.currentPlayer === 'player' ? 'computer' : 'player';
    if (previousPlayer === 'computer' && state.currentPlayer === 'player') {
        scheduleMobileReturnToPlayer(2000);
    }
    startTurn();
}

// --- COMPUTER TURN ---
async function executeComputerMove(move, turnId = null) {
    if (turnId !== null && turnId !== state.turnId - 1) return;

    stopComputerChatterAndBeep();

    const score = move.type === 'STREICHEN' ? -1 : calculateScore(move.category, state.dice);
    state.scores.computer[move.column][move.category] = score;
    state.lastAiMove = { category: move.category, column: move.column };

    if (state.settings.logGame) {
        state.gameLog.push({
            type: move.type === 'STREICHEN' ? 'strike' : 'entry',
            player: 'computer',
            category: move.category,
            column: move.column,
            score,
            dice: state.dice.slice(),
            turn: state.turn,
            rollsLeft: state.rollsLeft,
            timestamp: Date.now()
        });
    }

    const chosenCell = document.getElementById(`computer-${move.category}-${move.column}`);
    if (move.category === 'kniffel' && score === 50) {
        triggerTribbleSwarm(chosenCell);
        playTribbleSwarmPurr();
        triggerOpponentVoice(state.computerOpponentId, 'triffel', showCommlinkMessage, setCommlinkSpeaking);
    } else if (move.type === 'STREICHEN') {
        triggerOpponentVoice(state.computerOpponentId, 'strike', showCommlinkMessage, setCommlinkSpeaking);
    } else if (
        ['largeStraight', 'smallStraight', 'Full House', 'fourOfAKind'].includes(move.category) ||
        score >= 15 ||
        (move.column === 'col4' && score >= 12)
    ) {
        triggerOpponentVoice(state.computerOpponentId, 'goodMove', showCommlinkMessage, setCommlinkSpeaking);
    }
    if (chosenCell) {
        chosenCell.style.transition = 'background-color 0.2s';
        chosenCell.style.backgroundColor = 'var(--lcars-orange)';
        await sleep(getAiDelay('long'));
        chosenCell.style.backgroundColor = '';
    }
    endTurn();
}

async function computerTurn() {
    const turnId = state.turnId++;
    const kiPlayer = new KniffelAI(state.scores.computer, state.aiDifficulty || 'max');
    setMobileScoreboardTab('computer');

    let rollsRemaining = 3;
    let currentDice = [];

    state.rollsLeft = rollsRemaining;
    state.dice = [0, 0, 0, 0, 0];
    state.kept = [false, false, false, false, false];
    state.hasRolledMoreThanOnce = false;
    state.lastAiRolls = [];
    render();

    if (turnId !== state.turnId - 1) return;

    await sleep(getAiDelay('short'));
    if (turnId !== state.turnId - 1) return;

    // ERSTER WURF
    await animateAndRollDice(5);
    if (turnId !== state.turnId - 1) return;

    state.gamePhase = 'afterRoll';
    currentDice = [...state.dice];
    state.firstRollDice = [...state.dice];
    state.lastAiRolls = [{ roll: 1, dice: [...state.dice], kept: [false, false, false, false, false] }];
    const onlyCol4Left = hasOnlyCol4Remaining(state.scores.computer);
    rollsRemaining = onlyCol4Left ? 0 : rollsRemaining - 1;
    state.rollsLeft = rollsRemaining;
    render();

    if (state.settings.logGame) {
        state.gameLog.push({
            type: 'roll',
            player: 'computer',
            dice: state.dice.slice(),
            kept: state.kept.slice(),
            turn: state.turn,
            rollsLeft: state.rollsLeft,
            timestamp: Date.now()
        });
    }

    await sleep(getAiDelay('medium'));

    while (rollsRemaining > 0) {
        if (turnId !== state.turnId - 1) return;

        kiPlayer.scorecard = state.scores.computer;
        const rollNumber = 3 - rollsRemaining;
        const decision = kiPlayer.getBestAction(currentDice, rollNumber);

        if (decision.action === 'Eintragen' && decision.details) {
            await executeComputerMove({
                type: 'EINTRAGEN',
                category: decision.details.category,
                column: decision.details.column
            }, turnId);
            return;
        } else if (decision.action === 'Streichen' && decision.details) {
            await executeComputerMove({
                type: 'STREICHEN',
                category: decision.details.category,
                column: decision.details.column
            }, turnId);
            return;
        } else if (decision.action === 'Weiterwürfeln' && decision.details) {
            state.kept = decision.details;
            if (state.lastAiRolls.length > 0) {
                state.lastAiRolls[state.lastAiRolls.length - 1].kept = [...state.kept];
            }
            render();

            await sleep(getAiDelay('short'));
            if (turnId !== state.turnId - 1) return;

            const diceToRollCount = state.kept.filter(k => !k).length;
            if (diceToRollCount === 0) {
                rollsRemaining = 0;
                state.rollsLeft = 0;
                break;
            }

            rollsRemaining--;
            state.rollsLeft = rollsRemaining;
            state.hasRolledMoreThanOnce = true;

            await animateAndRollDice(diceToRollCount);
            if (turnId !== state.turnId - 1) return;

            state.gamePhase = 'afterRoll';
            currentDice = [...state.dice];
            state.lastAiRolls.push({
                roll: state.lastAiRolls.length + 1,
                dice: [...state.dice],
                kept: [false, false, false, false, false]
            });
            render();

            if (state.settings.logGame) {
                state.gameLog.push({
                    type: 'roll',
                    player: 'computer',
                    dice: state.dice.slice(),
                    kept: state.kept.slice(),
                    turn: state.turn,
                    rollsLeft: state.rollsLeft,
                    timestamp: Date.now()
                });
            }

            await sleep(getAiDelay('medium'));
        } else {
            rollsRemaining = 0;
            break;
        }
    }

    if (turnId !== state.turnId - 1) return;

    kiPlayer.scorecard = state.scores.computer;
    // Wenn nur noch col4 offen ist, darf nach dem 1. Wurf in col4 gepunktet werden (sonst streichen)
    let finalDecision;
    if (onlyCol4Left) {
        const col4Decision = kiPlayer.getBestAction(currentDice, 1);
        finalDecision = col4Decision.action === 'Eintragen'
            ? col4Decision
            : kiPlayer.getBestAction(currentDice, 3);
    } else {
        finalDecision = kiPlayer.getBestAction(currentDice, 3);
    }

    if (finalDecision.action === 'Eintragen' && finalDecision.details) {
        await executeComputerMove({
            type: 'EINTRAGEN',
            category: finalDecision.details.category,
            column: finalDecision.details.column
        }, turnId);
    } else if (finalDecision.action === 'Streichen' && finalDecision.details) {
        await executeComputerMove({
            type: 'STREICHEN',
            category: finalDecision.details.category,
            column: finalDecision.details.column
        }, turnId);
    } else {
        const fallbackField = findAvailableFieldToStrike(state.scores.computer, kiPlayer);
        if (fallbackField) {
            await executeComputerMove({
                type: 'STREICHEN',
                category: fallbackField.category,
                column: fallbackField.column
            }, turnId);
        } else {
            endTurn();
        }
    }
}

// --- GAME OVER ---
async function gameOver() {
    state.gamePhase = 'gameOver';
    clearGameState();
    dom.missionAnalysisModal.classList.remove('hidden');

    const lines = [
        'MISSIONSDATEN WERDEN ANALYSIERT...',
        'BERECHNE EFFIZIENZ-MATRIX...',
        'WAHRSCHEINLICHKEITS-PROTOKOLLE WERDEN ABGESCHLOSSEN...',
        'FINALE AUSWERTUNG VERFÜGBAR.'
    ];

    dom.missionAnalysisTextContainer.innerHTML = '';
    for (const line of lines) {
        const p = document.createElement('p');
        p.className = 'boarding-text';
        p.textContent = line;
        dom.missionAnalysisTextContainer.appendChild(p);
        playComputerVoice('C2', '8n');
        await sleep(100);
        p.style.opacity = 1;
        await sleep(1000);
    }

    await sleep(500);
    dom.missionAnalysisModal.classList.add('hidden');

    dom.finalScoresTable.innerHTML = getFinalScoresHTML();
    let playerScore = 0;
    let computerScore = 0;
    for (let i = 1; i <= 4; i++) {
        playerScore += (parseInt(document.getElementById(`player-grandTotal-col${i}`).textContent, 10) || 0) * COLUMN_MULTIPLIERS[`col${i}`];
        computerScore += (parseInt(document.getElementById(`computer-grandTotal-col${i}`).textContent, 10) || 0) * COLUMN_MULTIPLIERS[`col${i}`];
    }

    if (playerScore > computerScore) {
        dom.winnerInfo.textContent = `${state.playerName.toUpperCase()} HAT GEWONNEN!`;
        triggerOpponentVoice(state.computerOpponentId, 'lose', showCommlinkMessage, setCommlinkSpeaking);
    } else if (computerScore > playerScore) {
        dom.winnerInfo.textContent = `${state.computerName.toUpperCase()} HAT GEWONNEN!`;
        triggerOpponentVoice(state.computerOpponentId, 'win', showCommlinkMessage, setCommlinkSpeaking);
    } else {
        dom.winnerInfo.textContent = 'UNENTSCHIEDEN!';
    }
    dom.gameOverModal.classList.remove('hidden');

    const buttonRow = document.createElement('div');
    buttonRow.className = 'flex flex-row justify-between items-center gap-4 mt-6';

    let logDownload = document.getElementById('log-download-link');
    if (logDownload) logDownload.remove();

    if (state.settings.logGame && state.gameLog && state.gameLog.length > 0) {
        const csvHeader = Object.keys(state.gameLog[0]).join(';');
        const csvRows = state.gameLog.map(entry =>
            Object.values(entry).map(v =>
                typeof v === 'string' && v.includes(';') ? `"${v.replace(/"/g, '""')}"` : v
            ).join(';')
        );
        const csvContent = [csvHeader, ...csvRows].join('\r\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);

        logDownload = document.createElement('a');
        logDownload.id = 'log-download-link';
        logDownload.className = 'lcars-button';
        logDownload.textContent = 'Download Protokoll';
        logDownload.href = url;
        logDownload.download = `triffel_log_${Date.now()}.csv`;
        buttonRow.appendChild(logDownload);
    }

    dom.newGameButton.classList.add('ml-auto');
    buttonRow.appendChild(dom.newGameButton);

    const modalContent = dom.gameOverModal.querySelector('.modal-content');
    const oldButtonRow = modalContent.querySelector('.flex.flex-row');
    if (oldButtonRow) oldButtonRow.remove();
    modalContent.appendChild(buttonRow);
}

// --- SETTINGS & EVENT LISTENERS ---
function syncSettingsUI() {
    dom.soundToggle.checked = globalSettings.sound;
    dom.screenshotToggle.checked = globalSettings.screenshots;
    dom.logToggle.checked = globalSettings.logGame;
    dom.tacticalPreviewToggle.checked = globalSettings.tacticalPreview;
    if (dom.voiceLinesToggle) dom.voiceLinesToggle.checked = globalSettings.voiceLines;

    dom.aiSpeedButtons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.speed === globalSettings.aiSpeed);
    });

    if (dom.devSettings && new URLSearchParams(window.location.search).get('debug') === '1') {
        dom.devSettings.classList.remove('hidden');
    }
}

function persistSettings() {
    saveSettings(globalSettings);
    if (state && state.settings) {
        state.settings = { ...globalSettings };
        saveGameState(state);
    }
}

function bindSettings() {
    applyStoredSettings(loadSettings());
    syncSettingsUI();

    dom.aiSpeedButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            globalSettings.aiSpeed = btn.dataset.speed;
            dom.aiSpeedButtons.forEach(b => b.classList.toggle('active', b === btn));
            persistSettings();
        });
    });

    dom.soundToggle.addEventListener('change', (e) => {
        globalSettings.sound = e.target.checked;
        setMuted(!globalSettings.sound);
        persistSettings();
    });

    dom.screenshotToggle.addEventListener('change', (e) => {
        globalSettings.screenshots = e.target.checked;
        persistSettings();
    });

    dom.logToggle.addEventListener('change', (e) => {
        globalSettings.logGame = e.target.checked;
        persistSettings();
    });

    dom.tacticalPreviewToggle.addEventListener('change', (e) => {
        globalSettings.tacticalPreview = e.target.checked;
        persistSettings();
        if (state && state.scores) render();
    });

    if (dom.voiceLinesToggle) {
        dom.voiceLinesToggle.addEventListener('change', (e) => {
            globalSettings.voiceLines = e.target.checked;
            persistSettings();
            if (!globalSettings.voiceLines) resetCommlinkBar();
        });
    }

    dom.resetGameButton.addEventListener('click', () => {
        resetGameToSetup();
    });
}

function bindEvents() {
    dom.startPlayerButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            selectedStartPlayer = btn.dataset.start;
            dom.startPlayerButtons.forEach(b => b.classList.toggle('active', b === btn));
        });
    });

    dom.resumeGameButton.addEventListener('click', resumeSavedGame);

    renderOpponentPicker(selectedOpponent, (id) => {
        selectedOpponent = id;
    });

    dom.startGameButton.addEventListener('click', async () => {
        const playerName = dom.playerNameInput.value || 'Spieler 1';
        await initAudio();
        playBoardingSequence(playerName, selectedStartPlayer, selectedOpponent);
    });

    dom.rollButton.addEventListener('click', rollDice);
    if (dom.mobileTabPlayer) {
        dom.mobileTabPlayer.addEventListener('click', () => setMobileScoreboardTab('player'));
    }
    if (dom.mobileTabComputer) {
        dom.mobileTabComputer.addEventListener('click', () => setMobileScoreboardTab('computer'));
    }
    dom.helpButton.addEventListener('click', () => dom.helpModal.classList.remove('hidden'));
    dom.closeHelpButton.addEventListener('click', () => dom.helpModal.classList.add('hidden'));

    dom.showScoreButton.addEventListener('click', () => {
        updateScoreModal();
        dom.scoreModal.classList.remove('hidden');
    });
    dom.closeScoreButton.addEventListener('click', () => dom.scoreModal.classList.add('hidden'));

    dom.settingsButton.addEventListener('click', () => dom.settingsModal.classList.remove('hidden'));
    dom.settingsButtonSetup.addEventListener('click', () => dom.settingsModal.classList.remove('hidden'));
    dom.closeSettingsButton.addEventListener('click', () => dom.settingsModal.classList.add('hidden'));

    dom.diceElements.forEach(die => {
        die.addEventListener('click', () => toggleKeep(parseInt(die.dataset.index, 10)));
    });

    dom.scoreboardBody.addEventListener('click', (e) => {
        const cell = e.target.closest('.score-cell');
        if (!cell || !cell.classList.contains('available')) return;
        const { player, category, column } = cell.dataset;
        if (player !== 'player') return;
        selectScore(category, column);
    });

    dom.newGameButton.addEventListener('click', () => {
        resetGameToSetup();
    });

    dom.undoButton.addEventListener('click', () => dom.undoModal.classList.remove('hidden'));

    dom.undoYesButton.addEventListener('click', () => {
        if (state.lastPlayerState && !state.undoUsedThisTurn) {
            const nextTurnId = (state.turnId || 1) + 1;
            const restored = JSON.parse(JSON.stringify(state.lastPlayerState));
            restored.turnId = nextTurnId;
            restored.undoUsedThisTurn = true;
            restored.settings = { ...globalSettings };
            setState(restored);
            saveGameState(state);
            render();
        }
        dom.undoModal.classList.add('hidden');
    });

    dom.undoNoButton.addEventListener('click', () => dom.undoModal.classList.add('hidden'));

    [dom.setupTribble, dom.bridgeTribble].forEach(el => {
        if (!el) return;
        el.addEventListener('click', async () => {
            await initAudio();
            playTribblePurr();
            petTribble(el);
        });
    });
}

initTribbleMascots();
bindSettings();
bindEvents();
refreshResumeBanner();
