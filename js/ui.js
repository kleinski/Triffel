import { CATEGORIES, TOP_DOWN_ORDER, COLUMN_MULTIPLIERS, LOCK_ICON_SVG } from './constants.js';
import { state, globalSettings } from './state.js';
import { calculateScore, calculateColumnTotals } from './scoring.js';
import { evaluatePlayerMoveQualities } from './ai.js';
import { createTribbleSVG, TRIBBLE_ROLL_ICON_SVG } from './tribbles.js';
import { OPPONENTS, getOpponentById, getOpponentByName, createOpponentIconSVG } from './opponents.js';

export const dom = {
    setupScreen: document.getElementById('setup-screen'),
    setupTribble: document.getElementById('setup-tribble'),
    bridgeTribble: document.getElementById('bridge-tribble'),
    tribbleMoodBadge: document.getElementById('tribble-mood-badge'),
    tribbleTrophyRack: document.getElementById('tribble-trophy-rack'),
    gameContainer: document.getElementById('game-container'),
    startGameButton: document.getElementById('start-game-button'),
    resumeGameContainer: document.getElementById('resume-game-container'),
    resumeGameInfo: document.getElementById('resume-game-info'),
    resumeGameButton: document.getElementById('resume-game-button'),
    opponentPicker: document.getElementById('opponent-picker'),
    opponentSelectedInfo: document.getElementById('opponent-selected-info'),
    startPlayerButtons: document.querySelectorAll('.start-option-btn:not(.ai-speed-btn)'),
    playerNameInput: document.getElementById('player-name'),
    rollButton: document.getElementById('roll-button'),
    diceElements: document.querySelectorAll('.dice'),
    scoreboard: document.getElementById('scoreboard'),
    scoreboardHeader: document.getElementById('scoreboard-header'),
    scoreboardBody: document.getElementById('scoreboard-body'),
    mobileTabPlayer: document.getElementById('mobile-tab-player'),
    mobileTabComputer: document.getElementById('mobile-tab-computer'),
    rollsLeftIcons: document.getElementById('rolls-left-icons'),
    aiRollsHistory: document.getElementById('ai-rolls-history'),
    commlinkBar: document.getElementById('commlink-bar'),
    gameOverModal: document.getElementById('game-over-modal'),
    winnerInfo: document.getElementById('winner-info'),
    finalScoresTable: document.getElementById('final-scores-table'),
    newGameButton: document.getElementById('new-game-button'),
    boardingScreen: document.getElementById('boarding-screen'),
    boardingTextContainer: document.getElementById('boarding-text-container'),
    helpButton: document.getElementById('help-button'),
    helpModal: document.getElementById('help-modal'),
    closeHelpButton: document.getElementById('close-help-button'),
    showScoreButton: document.getElementById('show-score-button'),
    scoreModal: document.getElementById('score-modal'),
    scoreModalContent: document.getElementById('score-modal-content'),
    closeScoreButton: document.getElementById('close-score-button'),
    missionAnalysisModal: document.getElementById('mission-analysis-modal'),
    missionAnalysisTextContainer: document.getElementById('mission-analysis-text-container'),
    settingsButton: document.getElementById('settings-button'),
    settingsButtonSetup: document.getElementById('settings-button-setup'),
    settingsModal: document.getElementById('settings-modal'),
    closeSettingsButton: document.getElementById('close-settings-button'),
    soundToggle: document.getElementById('sound-toggle'),
    devSettings: document.getElementById('dev-settings'),
    screenshotToggle: document.getElementById('screenshot-toggle'),
    logToggle: document.getElementById('log-toggle'),
    tacticalPreviewToggle: document.getElementById('tactical-preview-toggle'),
    voiceLinesToggle: document.getElementById('voice-lines-toggle'),
    aiSpeedButtons: document.querySelectorAll('.ai-speed-btn'),
    resetGameButton: document.getElementById('reset-game-button'),
    undoButton: document.getElementById('undo-button'),
    undoModal: document.getElementById('undo-modal'),
    undoYesButton: document.getElementById('undo-yes-button'),
    undoNoButton: document.getElementById('undo-no-button')
};

function createDieFace(value, index) {
    if (value === 0 || (state.gamePhase === 'rolling' && !state.kept[index])) {
        return '?';
    }
    let dots = '';
    for (let i = 0; i < value; i++) {
        dots += '<div class="dot"></div>';
    }
    return `<div class="die-face face-${value}">${dots}</div>${LOCK_ICON_SVG}`;
}

export function renderOpponentPicker(selectedId, onSelect) {
    if (!dom.opponentPicker) return;

    const renderStars = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);

    let html = `
        <button type="button" class="opponent-card opponent-random${selectedId === 'random' ? ' active' : ''}" data-opponent="random">
            ${createOpponentIconSVG('random', 28)}
            <span class="opponent-card-meta">
                <span class="opponent-card-name">ZUFALL</span>
                <span class="opponent-stars diff-medium">ÜBERRASCHUNGS-GEGNER</span>
            </span>
        </button>`;

    OPPONENTS.forEach(opp => {
        const active = selectedId === opp.id ? ' active' : '';
        html += `
            <button type="button" class="opponent-card${active}" data-opponent="${opp.id}" title="${opp.name} (${opp.difficultyLabel}) – ${opp.trait}">
                ${createOpponentIconSVG(opp.id, 30)}
                <span class="opponent-card-meta">
                    <span class="opponent-card-name">${opp.name.toUpperCase()}</span>
                    <span class="opponent-stars diff-${opp.difficulty}">${renderStars(opp.stars)}</span>
                </span>
            </button>`;
    });

    dom.opponentPicker.innerHTML = html;

    const updateInfo = (id) => {
        if (!dom.opponentSelectedInfo) return;
        if (id === 'random') {
            dom.opponentSelectedInfo.textContent = 'ZUFALL · Wählt automatisch einen Offizier (Einfach, Mittel oder Maximal)';
        } else {
            const opp = getOpponentById(id);
            if (opp) {
                dom.opponentSelectedInfo.textContent = `${opp.name.toUpperCase()} · ${opp.difficultyLabel} – ${opp.trait}`;
            }
        }
    };
    updateInfo(selectedId);

    dom.opponentPicker.querySelectorAll('.opponent-card').forEach(card => {
        card.addEventListener('click', () => {
            const id = card.dataset.opponent;
            dom.opponentPicker.querySelectorAll('.opponent-card').forEach(c => c.classList.toggle('active', c === card));
            updateInfo(id);
            if (onSelect) onSelect(id);
        });
    });
}

export function buildScoreboard() {
    const opp = (state.computerOpponentId && getOpponentById(state.computerOpponentId)) || getOpponentByName(state.computerName);
    const oppIcon = createOpponentIconSVG(opp.id, 24);
    const oppStars = '★'.repeat(opp.stars);

    dom.scoreboardHeader.innerHTML = `
        <tr class="border-b-2 border-lcars-blue">
            <th class="p-2 text-left">KATEGORIE</th>
            <th colspan="4" class="p-2 player-header player-divider" id="player-header-p1" data-player="player">${state.playerName.toUpperCase()}</th>
            <th colspan="4" class="p-2 player-header player-divider" id="player-header-p2" data-player="computer">
                <span class="opponent-header-inline" title="${opp.name} (${opp.difficultyLabel}) – ${opp.trait}">
                    ${oppIcon}
                    <span>${state.computerName.toUpperCase()}</span>
                    <span class="opponent-header-stars">${oppStars}</span>
                </span>
            </th>
        </tr>
        <tr class="text-xs text-lcars-tan">
            <th class="p-1"></th>
            <th class="p-1 font-normal player-divider" data-player="player">x1</th>
            <th class="p-1 font-normal" data-player="player">x2 O-U</th>
            <th class="p-1 font-normal" data-player="player">x2 U-O</th>
            <th class="p-1 font-normal" data-player="player">x3 W1</th>
            <th class="p-1 font-normal player-divider" data-player="computer">x1</th>
            <th class="p-1 font-normal" data-player="computer">x2 O-U</th>
            <th class="p-1 font-normal" data-player="computer">x2 U-O</th>
            <th class="p-1 font-normal" data-player="computer">x3 W1</th>
        </tr>`;

    dom.scoreboardBody.innerHTML = '';
    const dividerBeforeRows = ['upperTotal', 'threeOfAKind', 'lowerTotal'];
    let scoreRowIndex = 0;

    CATEGORIES.forEach(cat => {
        const row = document.createElement('tr');
        if (cat.isTotal) {
            row.classList.add('total-row');
        } else {
            row.classList.add(scoreRowIndex % 2 === 0 ? 'score-row-even' : 'score-row-odd');
            scoreRowIndex++;
        }
        if (dividerBeforeRows.includes(cat.id)) {
            row.classList.add('section-divider');
        }

        row.innerHTML += `<td class="category-name">${cat.name}</td>`;
        ['player', 'computer'].forEach(player => {
            for (let i = 1; i <= 4; i++) {
                let cellClasses = 'score-cell border-l';
                if (i === 1) {
                    cellClasses += ' player-divider';
                }
                row.innerHTML += `<td id="${player}-${cat.id}-col${i}" class="${cellClasses}" data-player="${player}" data-category="${cat.id}" data-column="col${i}"></td>`;
            }
        });
        dom.scoreboardBody.appendChild(row);
    });
}

export function render() {
    dom.diceElements.forEach((die, index) => {
        die.innerHTML = createDieFace(state.dice[index], index);
        die.classList.toggle('kept', state.kept[index]);
        die.classList.toggle('rolling', state.gamePhase === 'rolling' && !state.kept[index]);
    });

    const p1Header = document.getElementById('player-header-p1');
    const p2Header = document.getElementById('player-header-p2');
    if (p1Header) p1Header.classList.toggle('active-player', state.currentPlayer === 'player');
    if (p2Header) p2Header.classList.toggle('active-player', state.currentPlayer === 'computer');

    dom.rollsLeftIcons.innerHTML = Array(state.rollsLeft).fill(TRIBBLE_ROLL_ICON_SVG).join('');
    dom.rollButton.disabled = state.currentPlayer !== 'player' || state.rollsLeft === 0 || state.gamePhase === 'rolling';
    dom.undoButton.style.display = state.lastPlayerState && !state.undoUsedThisTurn ? 'flex' : 'none';

    updateAllScoresUI();
    highlightAvailableCells();
    updateTribbleStatus();
    renderAiRollsHistory();
    updateMobileScoreTabs();
}

let mobileTabReturnTimer = null;

export function setMobileScoreboardTab(tab) {
    if (mobileTabReturnTimer) {
        clearTimeout(mobileTabReturnTimer);
        mobileTabReturnTimer = null;
    }
    const target = tab === 'computer' ? 'computer' : 'player';
    if (dom.scoreboard) {
        dom.scoreboard.classList.toggle('mobile-view-player', target === 'player');
        dom.scoreboard.classList.toggle('mobile-view-computer', target === 'computer');
    }
    if (dom.mobileTabPlayer) dom.mobileTabPlayer.classList.toggle('active', target === 'player');
    if (dom.mobileTabComputer) dom.mobileTabComputer.classList.toggle('active', target === 'computer');
}

export function scheduleMobileReturnToPlayer(delayMs = 2000) {
    if (mobileTabReturnTimer) clearTimeout(mobileTabReturnTimer);
    mobileTabReturnTimer = setTimeout(() => {
        mobileTabReturnTimer = null;
        if (state && state.currentPlayer === 'player') {
            setMobileScoreboardTab('player');
        }
    }, delayMs);
}

export function updateMobileScoreTabs() {
    if (!dom.mobileTabPlayer || !dom.mobileTabComputer || !state || !state.scores) return;

    let playerTotal = 0;
    let computerTotal = 0;
    for (let i = 1; i <= 4; i++) {
        const col = `col${i}`;
        const mult = COLUMN_MULTIPLIERS[col];
        playerTotal += calculateColumnTotals(state.scores.player[col]).grandTotal * mult;
        computerTotal += calculateColumnTotals(state.scores.computer[col]).grandTotal * mult;
    }

    const opp = (state.computerOpponentId && getOpponentById(state.computerOpponentId)) || getOpponentByName(state.computerName);

    dom.mobileTabPlayer.innerHTML = `<span>${state.playerName.toUpperCase()}</span><span class="mobile-tab-score">· ${playerTotal}</span>`;
    dom.mobileTabComputer.innerHTML = `${createOpponentIconSVG(opp.id, 20)}<span>${state.computerName.toUpperCase()}</span><span class="mobile-tab-score">· ${computerTotal}</span>`;

    dom.mobileTabPlayer.classList.toggle('is-turn', state.currentPlayer === 'player');
    dom.mobileTabComputer.classList.toggle('is-turn', state.currentPlayer === 'computer');
}

export function renderAiRollsHistory() {
    if (!dom.aiRollsHistory) return;
    const rolls = state.lastAiRolls || [];
    if (rolls.length === 0) {
        const name = state.computerName ? state.computerName.toUpperCase() : 'COMPUTER';
        dom.aiRollsHistory.innerHTML = `<span class="ai-rolls-placeholder">${name} – NOCH KEINE WÜRFE</span>`;
        return;
    }

    const chips = rolls.slice(-3).map(entry => {
        const diceHtml = entry.dice.map((val, idx) => {
            const isKept = entry.kept && entry.kept[idx];
            return `<span class="mini-die${isKept ? ' kept' : ''}">${val}</span>`;
        }).join('');
        return `<span class="ai-roll-chip"><span class="ai-roll-num">W${entry.roll}</span>${diceHtml}</span>`;
    }).join('');

    dom.aiRollsHistory.innerHTML = `<span class="ai-rolls-label">${state.computerName.toUpperCase()} – WÜRFE:</span>${chips}`;
}

export function showCommlinkMessage(opponentId, text, event = 'goodMove') {
    if (!dom.commlinkBar) return;
    const opp = getOpponentById(opponentId) || getOpponentByName(state.computerName);
    dom.commlinkBar.classList.remove('commlink-idle', 'commlink-triffel');
    if (event === 'triffel' || event === 'playerTriffel') {
        dom.commlinkBar.classList.add('commlink-triffel');
    }
    dom.commlinkBar.innerHTML = `
        <span id="commlink-avatar" class="commlink-avatar">${createOpponentIconSVG(opp.id, 52)}</span>
        <div class="commlink-bubble">
            <div class="commlink-speaker">${opp.name.toUpperCase()}</div>
            <div class="commlink-text">„${text}“</div>
        </div>`;
}

export function setCommlinkSpeaking(isSpeaking) {
    const avatar = document.getElementById('commlink-avatar');
    if (avatar) {
        avatar.classList.toggle('talking', Boolean(isSpeaking));
    }
}

export function resetCommlinkBar() {
    if (!dom.commlinkBar) return;
    dom.commlinkBar.classList.remove('commlink-triffel');
    dom.commlinkBar.classList.add('commlink-idle');
    const opp = (state.computerOpponentId && getOpponentById(state.computerOpponentId)) || getOpponentByName(state.computerName);
    dom.commlinkBar.innerHTML = `
        <span id="commlink-avatar" class="commlink-avatar" style="opacity:0.55">${createOpponentIconSVG(opp.id, 48)}</span>
        <div class="commlink-bubble" style="border-color:#2b3344;">
            <div class="commlink-speaker" style="color:#667085">${opp.name.toUpperCase()}</div>
            <div class="commlink-text" style="color:#556070;font-style:normal">Commlink bereit ...</div>
        </div>`;
}

let lastBridgeMood = null;

export function initTribbleMascots() {
    if (dom.setupTribble) {
        dom.setupTribble.innerHTML = createTribbleSVG('tan', 44);
    }
    if (dom.bridgeTribble) {
        dom.bridgeTribble.innerHTML = createTribbleSVG('tan', 42);
        lastBridgeMood = 'mood-happy';
    }
}

export function petTribble(element, bubbleText = '~purr~') {
    if (!element) return;
    element.classList.remove('purring');
    void element.offsetWidth; // Reflow für Animations-Neustart
    element.classList.add('purring');

    const bubble = document.createElement('span');
    bubble.className = 'tribble-purr-bubble';
    bubble.textContent = bubbleText;
    element.appendChild(bubble);

    setTimeout(() => {
        element.classList.remove('purring');
        bubble.remove();
    }, 950);
}

export function triggerTribbleAlertPulse() {
    if (!dom.bridgeTribble) return;
    const prevMood = lastBridgeMood || 'mood-happy';
    dom.bridgeTribble.classList.remove('mood-happy', 'mood-neutral', 'mood-alert');
    dom.bridgeTribble.classList.add('mood-alert');
    dom.bridgeTribble.innerHTML = createTribbleSVG('alert', 42);

    const bubble = document.createElement('span');
    bubble.className = 'tribble-purr-bubble';
    bubble.textContent = '?!';
    dom.bridgeTribble.appendChild(bubble);

    setTimeout(() => {
        bubble.remove();
        lastBridgeMood = null;
        if (state && state.scores) {
            updateTribbleStatus();
        } else {
            dom.bridgeTribble.classList.remove('mood-alert');
            dom.bridgeTribble.classList.add(prevMood);
            dom.bridgeTribble.innerHTML = createTribbleSVG('tan', 42);
        }
    }, 1100);
}

export function updateTribbleStatus() {
    if (!state || !state.scores || !dom.bridgeTribble) return;

    let playerTotal = 0;
    let computerTotal = 0;
    let playerTriffels = 0;
    let computerTriffels = 0;

    for (let i = 1; i <= 4; i++) {
        const col = `col${i}`;
        const mult = COLUMN_MULTIPLIERS[col];
        playerTotal += calculateColumnTotals(state.scores.player[col]).grandTotal * mult;
        computerTotal += calculateColumnTotals(state.scores.computer[col]).grandTotal * mult;
        if (state.scores.player[col].kniffel === 50) playerTriffels++;
        if (state.scores.computer[col].kniffel === 50) computerTriffels++;
    }

    const diff = playerTotal - computerTotal;
    let mood = 'mood-happy';
    let variant = 'tan';
    let label = 'SCHNURRT';

    if (diff <= -60) {
        mood = 'mood-alert';
        variant = 'alert';
        label = 'KLINGONEN-ALARM!';
    } else if (diff < 0) {
        mood = 'mood-neutral';
        variant = 'cream';
        label = 'AUFMERKSAM';
    }

    if (mood !== lastBridgeMood) {
        dom.bridgeTribble.classList.remove('mood-happy', 'mood-neutral', 'mood-alert');
        dom.bridgeTribble.classList.add(mood);
        dom.bridgeTribble.innerHTML = createTribbleSVG(variant, 42);
        lastBridgeMood = mood;
    }

    if (dom.tribbleMoodBadge) {
        dom.tribbleMoodBadge.textContent = label;
        dom.tribbleMoodBadge.classList.remove('mood-happy', 'mood-neutral', 'mood-alert');
        dom.tribbleMoodBadge.classList.add(mood);
    }

    if (dom.tribbleTrophyRack) {
        const totalTriffels = playerTriffels + computerTriffels;
        if (totalTriffels === 0) {
            dom.tribbleTrophyRack.innerHTML = '';
        } else {
            let html = '';
            for (let i = 0; i < playerTriffels; i++) html += createTribbleSVG('amber', 22);
            for (let i = 0; i < computerTriffels; i++) html += createTribbleSVG('cocoa', 22);
            dom.tribbleTrophyRack.innerHTML = html;
            dom.tribbleTrophyRack.title = `TRIFFEL in dieser Mission: ${playerTriffels}× Captain, ${computerTriffels}× Computer`;
        }
    }
}

export function updateAllScoresUI() {
    ['player', 'computer'].forEach(player => {
        for (let i = 1; i <= 4; i++) {
            const col = `col${i}`;
            const colScores = state.scores[player][col];

            TOP_DOWN_ORDER.forEach(catId => {
                const score = colScores[catId];
                const cell = document.getElementById(`${player}-${catId}-${col}`);
                if (cell) {
                    cell.classList.remove(
                        'filled', 'struck', 'available', 'strikeable', 'potential-score',
                        'last-ai-move', 'quality-weak', 'quality-solid', 'quality-top'
                    );
                    cell.innerHTML = '';

                    if (score !== null) {
                        if (score === -1) {
                            cell.innerHTML = '✗';
                            cell.classList.add('filled', 'struck');
                        } else {
                            cell.textContent = score;
                            cell.classList.add('filled');
                        }
                    }
                }
            });

            const totals = calculateColumnTotals(colScores);
            document.getElementById(`${player}-upperTotal-${col}`).textContent = totals.upperTotal;
            document.getElementById(`${player}-bonus-${col}`).textContent = totals.bonus;
            document.getElementById(`${player}-upperGrandTotal-${col}`).textContent = totals.upperGrandTotal;
            document.getElementById(`${player}-lowerTotal-${col}`).textContent = totals.lowerTotal;
            document.getElementById(`${player}-grandTotal-${col}`).textContent = totals.grandTotal;
        }
    });

    if (state.lastAiMove) {
        const lastCell = document.getElementById(`computer-${state.lastAiMove.category}-${state.lastAiMove.column}`);
        if (lastCell) lastCell.classList.add('last-ai-move');
    }
}

export function highlightAvailableCells() {
    if (state.currentPlayer !== 'player' || state.gamePhase === 'beforeRoll' || state.gamePhase === 'rolling') return;

    const isFinalScoring = state.gamePhase === 'scoring';
    const useTacticalColors = Boolean(globalSettings.tacticalPreview);
    const rollNumber = isFinalScoring ? 3 : Math.max(1, 3 - state.rollsLeft);
    const qualities = useTacticalColors
        ? evaluatePlayerMoveQualities(state.scores.player, state.dice, state.hasRolledMoreThanOnce ? Math.max(2, rollNumber) : 1)
        : {};

    const processColumn = (colNum, diceToUse, allowScoring) => {
        if (!diceToUse || diceToUse.length !== 5) return;

        const col = `col${colNum}`;
        const order = (colNum === 3) ? [...TOP_DOWN_ORDER].reverse() : TOP_DOWN_ORDER;

        for (const catId of order) {
            const cell = document.getElementById(`player-${catId}-${col}`);
            if (state.scores.player[col][catId] !== null) continue;

            const isSequentiallyAvailable = (colNum === 1 || colNum === 4) ||
                (colNum === 2 && (TOP_DOWN_ORDER.indexOf(catId) === 0 || state.scores.player[col][TOP_DOWN_ORDER[TOP_DOWN_ORDER.indexOf(catId) - 1]] !== null)) ||
                (colNum === 3 && (order.indexOf(catId) === 0 || state.scores.player[col][order[order.indexOf(catId) - 1]] !== null));

            if (isSequentiallyAvailable) {
                const score = calculateScore(catId, diceToUse);
                const qualityTier = qualities[`${col}:${catId}`];
                if (allowScoring) {
                    if (isFinalScoring) {
                        if (score > 0) {
                            cell.innerHTML = score;
                            cell.classList.add('available');
                            if (useTacticalColors && qualityTier) cell.classList.add(`quality-${qualityTier}`);
                        } else {
                            cell.innerHTML = '✗';
                            cell.classList.add('available', 'strikeable');
                        }
                    } else if (score > 0) {
                        cell.textContent = score;
                        cell.classList.add('available', 'potential-score');
                        if (useTacticalColors && qualityTier) cell.classList.add(`quality-${qualityTier}`);
                    }
                } else if (isFinalScoring) {
                    cell.innerHTML = '✗';
                    cell.classList.add('available', 'strikeable');
                }
            }
            if ((colNum === 2 || colNum === 3) && isSequentiallyAvailable) break;
        }
    };

    [1, 2, 3].forEach(colNum => processColumn(colNum, state.dice, true));
    processColumn(4, state.firstRollDice, !state.hasRolledMoreThanOnce);
}

export function getFinalScoresHTML() {
    let playerFinalTotal = 0;
    let computerFinalTotal = 0;
    const playerTotals = [];
    const computerTotals = [];

    for (let i = 1; i <= 4; i++) {
        const col = `col${i}`;
        const multiplier = COLUMN_MULTIPLIERS[col];
        const playerColTotal = calculateColumnTotals(state.scores.player[col]).grandTotal * multiplier;
        playerTotals.push(playerColTotal);
        playerFinalTotal += playerColTotal;

        const computerColTotal = calculateColumnTotals(state.scores.computer[col]).grandTotal * multiplier;
        computerTotals.push(computerColTotal);
        computerFinalTotal += computerColTotal;
    }

    return `
        <table class="w-full text-center">
            <thead>
                <tr>
                    <th></th>
                    <th class="p-2">${state.playerName.toUpperCase()}</th>
                    <th class="p-2">${state.computerName.toUpperCase()}</th>
                </tr>
            </thead>
            <tbody>
                <tr><td class="text-left p-2">Spalte 1 (x1)</td><td>${playerTotals[0]}</td><td>${computerTotals[0]}</td></tr>
                <tr><td class="text-left p-2">Spalte 2 (x2)</td><td>${playerTotals[1]}</td><td>${computerTotals[1]}</td></tr>
                <tr><td class="text-left p-2">Spalte 3 (x2)</td><td>${playerTotals[2]}</td><td>${computerTotals[2]}</td></tr>
                <tr><td class="text-left p-2">Spalte 4 (x3)</td><td>${playerTotals[3]}</td><td>${computerTotals[3]}</td></tr>
                <tr class="text-lcars-orange text-2xl section-divider"><td class="text-left p-2">GESAMT</td><td>${playerFinalTotal}</td><td>${computerFinalTotal}</td></tr>
            </tbody>
        </table>
    `;
}

export function updateScoreModal() {
    dom.scoreModalContent.innerHTML = getFinalScoresHTML();
}

export function triggerConfetti(element) {
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const colors = ['#FF9900', '#6699FF', '#CC99FF', '#FFCC99'];
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        document.body.appendChild(confetti);
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.left = rect.left + rect.width / 2 + 'px';
        confetti.style.top = rect.top + rect.height / 2 + 'px';
        const angle = Math.random() * Math.PI * 2;
        const velocity = Math.random() * 50 + 50;
        const x = Math.cos(angle) * velocity;
        const y = Math.sin(angle) * velocity - 50;
        confetti.style.transition = 'transform 1s ease-out, opacity 1s ease-out';
        confetti.style.opacity = 1;
        setTimeout(() => {
            confetti.style.transform = `translate(${x}px, ${y + 100}px) rotate(360deg)`;
            confetti.style.opacity = 0;
        }, 10);
        setTimeout(() => { confetti.remove(); }, 1010);
    }
}

export async function takeScreenshot(filename) {
    if (typeof html2canvas === 'undefined') return;
    try {
        const canvas = await html2canvas(document.body, {
            backgroundColor: '#000000',
            width: window.innerWidth,
            height: window.innerHeight
        });
        const link = document.createElement('a');
        link.download = filename;
        link.href = canvas.toDataURL('image/png');
        link.click();
    } catch (error) {
        console.error('Screenshot failed:', error);
    }
}
