import { globalSettings } from './state.js';
import { playCommlinkChirp } from './audio.js';

export const VOICE_EVENTS = ['start', 'triffel', 'goodMove', 'strike', 'win', 'lose'];

export const VOICE_LINES = {
    data: {
        start:    ['Alle Wahrscheinlichkeits-Matrizen sind kalibriert.', 'Ich bin bereit für eine statistisch aufschlussreiche Partie.'],
        triffel:  ['Ein Triffel! Die Wahrscheinlichkeit lag bei unter 0,1 Prozent.', 'Faszinierende statistische Anomalie: fünf identische Werte.'],
        goodMove: ['Ein mathematisch optimales Ergebnis.', 'Die Berechnungen bestätigen diesen Zug.'],
        strike:   ['Ein unvermeidlicher Verlust gemäß Spieltheorie.', 'Suboptimal. Ich protokolliere dieses Streichen.'],
        win:      ['Mein positronisches Netz war heute im Vorteil, Captain.', 'Ein erwartungsgemäßes Endergebnis.'],
        lose:     ['Faszinierend. Ihre Intuition hat meine Berechnungen übertroffen.', 'Ich werde meine Heuristiken überarbeiten müssen, Captain.']
    },
    spock: {
        start:    ['Möge die Logik mit Ihnen sein, Captain.', 'Beginnen wir. Emotionales Würfeln ist nicht ratsam.'],
        triffel:  ['Faszinierend. Fünf identische Würfel.', 'Bemerkenswert unwahrscheinlich – und doch logisch möglich.'],
        goodMove: ['Höchst logisch.', 'Ein effizientes Resultat.'],
        strike:   ['Unlogisch, aber unter diesen Umständen unvermeidbar.', 'Ein kalkuliertes Opfer.'],
        win:      ['Die Logik hat sich erwartungsgemäß durchgesetzt.', 'Lebe lang und in Frieden – bis zur Revanche.'],
        lose:     ['Faszinierend. Eine bemerkenswert kluge Strategie, Captain.', 'Ich gratuliere. Ihr Spiel war erstaunlich logisch.']
    },
    seven: {
        start:    ['Widerstand ist zwecklos. Beginnen Sie.', 'Ihre Chancen auf Effizienz werden nun bewertet.'],
        triffel:  ['Perfektion. Ein Triffel wurde assimiliert.', 'Maximale Effizienz erreicht.'],
        goodMove: ['Akzeptabel. Effizienz steigt.', 'Dieser Wurf dient der Perfektion.'],
        strike:   ['Irrelevant. Die übrigen Spalten kompensieren dies.', 'Ineffizienter Wurf. Wird gestrichen.'],
        win:      ['Ihre Strategie wurde assimiliert. Ich gewinne.', 'Überlegenheit bestätigt.'],
        lose:     ['Unerwartet. Sie haben sich als anpassungsfähig erwiesen.', 'Ihre Taktik war ... effizient.']
    },
    picard: {
        start:    ['Machen Sie es so, Captain!', 'Auf eine faire und taktische Partie. Energie!'],
        triffel:  ['Ausgezeichnet! Ein Triffel auf der Brücke!', 'Tee, Earl Grey, heiß – und fünf Gleiche!'],
        goodMove: ['Sehr schön. Kurs halten!', 'Ein souveräner Zug.'],
        strike:   ['Manchmal tut man alles richtig und verliert trotzdem ein Feld.', 'Ein taktischer Rückzug – mehr nicht.'],
        win:      ['Ein ehrenvoller Sieg. Revanche gefällig?', 'Exzellente Partie, Captain.'],
        lose:     ['Meisterhaft gespielt, Captain. Meinen Glückwunsch!', 'Sie haben heute das bessere Kommando geführt.']
    },
    janeway: {
        start:    ['Erst Kaffee, dann Triffel. Legen wir los!', 'Setzen Sie Kurs auf die höchste Punktzahl.'],
        triffel:  ['Das nenne ich einen Durchbruch – Triffel!', 'Volle Kraft voraus! Fünf Gleiche!'],
        goodMove: ['Ganz nach meinem Geschmack.', 'Ein starker Kurs!'],
        strike:   ['Kein Grund zur Panik, wir improvisieren.', 'Streichen wir das und schauen nach vorn.'],
        win:      ['Mission erfüllt! Kaffee für die ganze Brücke.', 'Im Delta-Quadranten lernt man, Risiken abzuwägen.'],
        lose:     ['Respekt, Captain – da konnte selbst mein Kaffee nicht helfen.', 'Gut gespielt! Nächstes Mal nehme ich die Revanche.']
    },
    sisko: {
        start:    ['Willkommen auf Deep Space Nine. Zeigen Sie, was Sie können!', 'Die Würfel sind gefallen – fangen wir an.'],
        triffel:  ['Was für ein Wurf! Ein Triffel!', 'Volltreffer – direkt in die Mitte!'],
        goodMove: ['Solider Zug. Der Druck steigt.', 'So spielt man an der Grenze!'],
        strike:   ['Man steckt einen Treffer ein und macht weiter.', 'Das Feld ist weg, das Spiel noch lange nicht.'],
        win:      ['Die Station bleibt in meinen Händen!', 'Starke Partie – aber der Sieg geht an mich.'],
        lose:     ['Hut ab, Captain! Das war eine erstklassige Leistung.', 'Sie haben mich heute ausgespielt. Revanche!']
    },
    worf: {
        start:    ['Heute ist ein guter Tag zum Würfeln!', 'Zeigen Sie Ehre am Spielbrett, Captain!'],
        triffel:  ['Qapla’! Ein ruhmreicher Triffel!', 'Bei Kahless – fünf gleiche Würfel!'],
        goodMove: ['Ein ehrenvoller Wurf!', 'Stark wie ein Bat’leth!'],
        strike:   ['Ein Krieger fürchtet kein gestrichenes Feld!', 'Ohne Ehre ... aber notwendig.'],
        win:      ['Qapla’! Der Sieg gehört mir!', 'Ein ruhmreicher Triumph!'],
        lose:     ['Sie haben mit Ehre gekämpft und verdient gesiegt.', 'Ein würdiger Gegner. Ich fordere Revanche!']
    },
    riker: {
        start:    ['Na dann mal los – ich habe mein bestes Pokerface dabei.', 'Bereit für ein kleines Risiko, Captain?'],
        triffel:  ['Jackpot! Ein Triffel wie aus dem Lehrbuch!', 'Manchmal zahlt sich ein mutiger Bluff eben aus!'],
        goodMove: ['Nicht schlecht, oder?', 'Läuft wie geschmiert!'],
        strike:   ['Tja, das Risiko ging diesmal daneben.', 'Schwamm drüber – nächste Runde wird besser.'],
        win:      ['Ein klassischer Riker-Sieg! Nächste Runde?', 'Tja, Poker-Erfahrung zahlt sich eben aus.'],
        lose:     ['Okay, die Runde geht klar an Sie, Captain!', 'Stark gespielt – meinen Respekt!']
    },
    geordi: {
        start:    ['Antriebe laufen auf 100 Prozent – viel Erfolg!', 'Mal sehen, was die Wahrscheinlichkeit heute hergibt.'],
        triffel:  ['Unglaublich! Alle fünf Würfel in perfekter Resonanz!', 'Volle Energie – ein Triffel!'],
        goodMove: ['Die Kalibrierung passt!', 'Sauberes Ergebnis!'],
        strike:   ['Hmm, da muss ich wohl nochmal an den Relais schrauben.', 'Kein Problem, wir holen das wieder rein.'],
        win:      ['Das war saubere Ingenieursarbeit!', 'Alle Systeme im grünen Bereich – Sieg!'],
        lose:     ['Starke Leistung, Captain! Da waren meine Sensoren machtlos.', 'Glückwunsch – nächste Partie optimiere ich meine Taktik!']
    }
};

const missingSamples = new Set();
let activeAudio = null;
let lastNormalCommentAt = 0;

function pickLine(opponentId, event) {
    const charLines = VOICE_LINES[opponentId] || VOICE_LINES.data;
    const pool = charLines[event];
    if (!pool || pool.length === 0) return null;
    return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Versucht ein lokales Audio-Sample unter audio/voices/<opponentId>/<event>.(mp3|ogg)
 * abzuspielen. Gibt true zurück, wenn ein Sample gestartet wurde, sonst false.
 */
async function tryPlayLocalSample(opponentId, event) {
    if (!globalSettings.sound) return false;

    for (const ext of ['mp3', 'ogg']) {
        const path = `audio/voices/${opponentId}/${event}.${ext}`;
        if (missingSamples.has(path)) continue;

        try {
            const resp = await fetch(path, { method: 'HEAD' });
            if (!resp.ok) {
                missingSamples.add(path);
                continue;
            }
            if (activeAudio) {
                activeAudio.pause();
                activeAudio.currentTime = 0;
            }
            activeAudio = new Audio(path);
            activeAudio.volume = 0.85;
            await activeAudio.play();
            return true;
        } catch {
            missingSamples.add(path);
        }
    }
    return false;
}

/**
 * Löst eine Gegner-Reaktion aus (Commlink-Text + lokales Sample oder LCARS-Funk-Chirp).
 */
export async function triggerOpponentVoice(opponentId, event, onDisplay) {
    if (!globalSettings.voiceLines) return;

    const isPriority = ['start', 'triffel', 'win', 'lose'].includes(event);
    const now = Date.now();
    if (!isPriority && now - lastNormalCommentAt < 6500) {
        return;
    }
    if (!isPriority) {
        lastNormalCommentAt = now;
    }

    const text = pickLine(opponentId, event);
    if (!text) return;

    if (onDisplay) {
        onDisplay(opponentId, text, event);
    }

    const playedSample = await tryPlayLocalSample(opponentId, event);
    if (!playedSample) {
        playCommlinkChirp();
    }
}
