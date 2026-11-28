import { globalSettings } from './state.js';
import { getOpponentById } from './opponents.js';
import { playCommlinkChirp } from './audio.js';

export const VOICE_EVENTS = [
    'start', 'triffel', 'goodMove', 'strike',
    'playerTriffel', 'playerGood', 'playerStrike',
    'win', 'lose'
];

export const DEFAULT_VOICE_LINES = {
    data: {
        start:         ['Alle Wahrscheinlichkeits-Matrizen sind kalibriert.', 'Ich bin bereit für eine statistisch aufschlussreiche Partie.'],
        triffel:       ['Ein Triffel! Die Wahrscheinlichkeit lag bei unter 0,1 Prozent.'],
        goodMove:      ['Ein mathematisch optimales Ergebnis.', 'Die Berechnungen bestätigen diesen Zug.'],
        strike:        ['Ein unvermeidlicher Verlust gemäß Spieltheorie.'],
        playerTriffel: ['Bemerkenswert, Captain! Ein Triffel mit minimaler Wahrscheinlichkeit.'],
        playerGood:    ['Ein statistisch hervorragender Zug, Captain.'],
        playerStrike:  ['Statistisch gesehen verschlechtert dies Ihre Siegchancen, Captain.'],
        win:           ['Mein positronisches Netz war heute im Vorteil, Captain.'],
        lose:          ['Faszinierend. Ihre Intuition hat meine Berechnungen übertroffen.']
    },
    spock: {
        start:         ['Möge die Logik mit Ihnen sein, Captain.'],
        triffel:       ['Faszinierend. Fünf identische Würfel.'],
        goodMove:      ['Höchst logisch.', 'Ein effizientes Resultat.'],
        strike:        ['Unlogisch, aber unter diesen Umständen unvermeidbar.'],
        playerTriffel: ['Faszinierend. Ein äußerst unwahrscheinlicher Erfolg, Captain.'],
        playerGood:    ['Eine logische und effektive Entscheidung, Captain.'],
        playerStrike:  ['Bedauerlich, aber taktisch nicht ungewöhnlich.'],
        win:           ['Die Logik hat sich erwartungsgemäß durchgesetzt.'],
        lose:          ['Faszinierend. Eine bemerkenswert kluge Strategie, Captain.']
    },
    seven: {
        start:         ['Widerstand ist zwecklos. Beginnen Sie.'],
        triffel:       ['Perfektion. Ein Triffel wurde assimiliert.'],
        goodMove:      ['Akzeptabel. Effizienz steigt.'],
        strike:        ['Irrelevant. Die übrigen Spalten kompensieren dies.'],
        playerTriffel: ['Unerwartete Effizienz. Beeindruckend.'],
        playerGood:    ['Ihre Strategie nähert sich der Effizienz.'],
        playerStrike:  ['Ineffizient. Ihr Verlust ist mein Vorteil.'],
        win:           ['Ihre Strategie wurde assimiliert. Ich gewinne.'],
        lose:          ['Unerwartet. Sie haben sich als anpassungsfähig erwiesen.']
    },
    picard: {
        start:         ['Machen Sie es so, Captain! Energie!'],
        triffel:       ['Ausgezeichnet! Tee, Earl Grey, heiß – und fünf Gleiche!'],
        goodMove:      ['Sehr schön. Kurs halten!'],
        strike:        ['Manchmal tut man alles richtig und verliert trotzdem ein Feld.'],
        playerTriffel: ['Brillant, Captain! Ein Triffel der Extraklasse!'],
        playerGood:    ['Ausgezeichnet gespielt, Captain.'],
        playerStrike:  ['Kopf hoch, Captain – die Mission ist noch nicht vorbei.'],
        win:           ['Ein ehrenvoller Sieg. Revanche gefällig?'],
        lose:          ['Meisterhaft gespielt, Captain. Meinen Glückwunsch!']
    },
    janeway: {
        start:         ['Erst Kaffee, dann Triffel. Legen wir los!'],
        triffel:       ['Das nenne ich einen Durchbruch – Triffel!'],
        goodMove:      ['Ganz nach meinem Geschmack.'],
        strike:        ['Kein Grund zur Panik, wir improvisieren.'],
        playerTriffel: ['Alle Achtung, Captain – was für ein Triffel!'],
        playerGood:    ['Starker Zug! Da muss ich mich anstrengen.'],
        playerStrike:  ['Autsch – aber im Delta-Quadranten steckt man sowas weg.'],
        win:           ['Mission erfüllt! Kaffee für die ganze Brücke.'],
        lose:          ['Respekt, Captain – da konnte selbst mein Kaffee nicht helfen.']
    },
    sisko: {
        start:         ['Willkommen auf Deep Space Nine. Zeigen Sie, was Sie können!'],
        triffel:       ['Was für ein Wurf! Ein Triffel!'],
        goodMove:      ['Solider Zug. Der Druck steigt.'],
        strike:        ['Man steckt einen Treffer ein und macht weiter.'],
        playerTriffel: ['Volltreffer, Captain! Ein echter Triffel!'],
        playerGood:    ['Starker Zug – das macht die Partie erst richtig spannend!'],
        playerStrike:  ['Ein herber Rückschlag – aber geben Sie noch nicht auf.'],
        win:           ['Die Station bleibt in meinen Händen!'],
        lose:          ['Hut ab, Captain! Das war eine erstklassige Leistung.']
    },
    worf: {
        start:         ['Heute ist ein guter Tag zum Würfeln!'],
        triffel:       ['Qapla! Ein ruhmreicher Triffel!'],
        goodMove:      ['Ein ehrenvoller Wurf!'],
        strike:        ['Ein Krieger fürchtet kein gestrichenes Feld!'],
        playerTriffel: ['Bei Kahless! Ein ruhmreicher Triffel, Captain!'],
        playerGood:    ['Ein starker Schlag! Sie kämpfen mit Ehre!'],
        playerStrike:  ['Ein Rückschlag – doch ein wahrer Krieger kämpft weiter!'],
        win:           ['Qapla! Der Sieg gehört mir!'],
        lose:          ['Sie haben mit Ehre gekämpft und verdient gesiegt.']
    },
    riker: {
        start:         ['Na dann mal los – ich habe mein bestes Pokerface dabei.'],
        triffel:       ['Jackpot! Ein Triffel wie aus dem Lehrbuch!'],
        goodMove:      ['Nicht schlecht, oder?'],
        strike:        ['Tja, das Risiko ging diesmal daneben.'],
        playerTriffel: ['Wow, ein Triffel! Haben Sie gezinkte Würfel, Captain?'],
        playerGood:    ['Oha – da muss ich wohl nachlegen!'],
        playerStrike:  ['Autsch – das kenne ich nur zu gut.'],
        win:           ['Ein klassischer Riker-Sieg! Nächste Runde?'],
        lose:          ['Okay, die Runde geht klar an Sie, Captain!']
    },
    geordi: {
        start:         ['Antriebe laufen auf 100 Prozent – viel Erfolg!'],
        triffel:       ['Unglaublich! Alle fünf Würfel in perfekter Resonanz!'],
        goodMove:      ['Die Kalibrierung passt!'],
        strike:        ['Hmm, da muss ich wohl nochmal an den Relais schrauben.'],
        playerTriffel: ['Wahnsinn, Captain! Fünf Gleiche auf einen Schlag!'],
        playerGood:    ['Sauberer Wurf! Ihre Sensoren sind heute scharf.'],
        playerStrike:  ['Schade – das Feld musste wohl dran glauben.'],
        win:           ['Das war saubere Ingenieursarbeit!'],
        lose:          ['Starke Leistung, Captain! Da waren meine Sensoren machtlos.']
    }
};

// Cache geladener .txt-Sprüche pro "<opponentId>:<event>"
const txtPoolCache = new Map();
let lastNormalCommentAt = 0;

// --- WEB SPEECH API: DEUTSCHE STIMMEN ---
let cachedVoices = [];
function refreshVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    cachedVoices = window.speechSynthesis.getVoices() || [];
}
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    refreshVoices();
    window.speechSynthesis.onvoiceschanged = refreshVoices;
}

const FEMALE_HINTS = ['anna', 'petra', 'helena', 'shelley', 'sandy', 'katrin', 'vicki', 'marlene', 'female', 'frau'];
const MALE_HINTS = ['markus', 'martin', 'viktor', 'yannick', 'stefan', 'hans', 'daniel', 'eddy', 'reed', 'male', 'mann'];

function selectGermanVoice(opponent) {
    if (cachedVoices.length === 0) refreshVoices();
    const deVoices = cachedVoices.filter(v => v.lang && v.lang.toLowerCase().startsWith('de'));
    if (deVoices.length === 0) return null;

    const hints = opponent.gender === 'f' ? FEMALE_HINTS : MALE_HINTS;
    const matched = deVoices.filter(v => hints.some(h => v.name.toLowerCase().includes(h)));
    const pool = matched.length > 0 ? matched : deVoices;

    // Deterministische Zuordnung pro Charakter-ID, damit jeder Offizier seine Stimme behält
    let hash = 0;
    for (let i = 0; i < opponent.id.length; i++) hash = (hash * 31 + opponent.id.charCodeAt(i)) >>> 0;
    return pool[hash % pool.length];
}

function speakText(opponentId, text, onSpeakingChange) {
    if (!globalSettings.sound) return false;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        playCommlinkChirp();
        return false;
    }

    const opp = getOpponentById(opponentId) || { id: 'data', gender: 'm', voice: { pitch: 1, rate: 1 } };
    try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'de-DE';
        const voice = selectGermanVoice(opp);
        if (voice) utter.voice = voice;
        utter.pitch = opp.voice?.pitch ?? 1.0;
        utter.rate = opp.voice?.rate ?? 1.0;
        utter.volume = 0.95;

        utter.onstart = () => { if (onSpeakingChange) onSpeakingChange(true); };
        utter.onend = () => { if (onSpeakingChange) onSpeakingChange(false); };
        utter.onerror = () => { if (onSpeakingChange) onSpeakingChange(false); };

        window.speechSynthesis.speak(utter);
        return true;
    } catch {
        playCommlinkChirp();
        return false;
    }
}

/**
 * Lädt sequentiell Textdateien: audio/voices/<folder>/<event>01.txt, 02.txt, ...
 * Stoppt beim ersten 404 und cached die gefundenen Sprüche für diese Session.
 */
async function loadTxtPool(folder, event) {
    const key = `${folder}:${event}`;
    if (txtPoolCache.has(key)) return txtPoolCache.get(key);

    const lines = [];
    for (let i = 1; i <= 99; i++) {
        const num = String(i).padStart(2, '0');
        const path = `audio/voices/${folder}/${event}${num}.txt`;
        try {
            const resp = await fetch(path);
            if (!resp.ok) break;
            const text = (await resp.text()).trim();
            if (text) lines.push(text);
        } catch {
            break;
        }
    }

    txtPoolCache.set(key, lines);
    return lines;
}

async function pickLineFromTxtOrDefault(opponentId, event) {
    // 1. Charakter-spezifische .txt-Dateien: audio/voices/<opponentId>/<event>01.txt ...
    let pool = await loadTxtPool(opponentId, event);

    // 2. Fallback: gemeinsame .txt-Dateien: audio/voices/common/<event>01.txt ...
    if (pool.length === 0) {
        pool = await loadTxtPool('common', event);
    }

    // 3. Fallback: eingebaute Charakter-Sprüche
    if (pool.length === 0) {
        const charLines = DEFAULT_VOICE_LINES[opponentId] || DEFAULT_VOICE_LINES.data;
        pool = charLines[event] || [];
    }

    if (pool.length === 0) return null;
    return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Löst eine Gegner-Reaktion aus: lädt denselben Text für Sprechblase & Browser-Sprachsynthese.
 */
export async function triggerOpponentVoice(opponentId, event, onDisplay, onSpeakingChange = null) {
    if (!globalSettings.voiceLines) return;

    const isPriority = ['start', 'triffel', 'playerTriffel', 'win', 'lose'].includes(event);
    const now = Date.now();
    if (!isPriority && now - lastNormalCommentAt < 5000) {
        return;
    }
    if (!isPriority) {
        lastNormalCommentAt = now;
    }

    const text = await pickLineFromTxtOrDefault(opponentId, event);
    if (!text) return;

    if (onDisplay) {
        onDisplay(opponentId, text, event);
    }

    speakText(opponentId, text, onSpeakingChange);
}
