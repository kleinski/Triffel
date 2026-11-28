export const OPPONENTS = [
    // MAXIMAL (3 Sterne – voller 2-Wurf-Bellman-Solver)
    {
        id: 'data',
        name: 'Data',
        difficulty: 'max',
        difficultyLabel: 'MAXIMAL',
        stars: 3,
        trait: 'Positronische Präzision',
        accent: '#E6A82E'
    },
    {
        id: 'spock',
        name: 'Spock',
        difficulty: 'max',
        difficultyLabel: 'MAXIMAL',
        stars: 3,
        trait: 'Vulkanische Logik',
        accent: '#3399CC'
    },
    {
        id: 'seven',
        name: 'Seven of Nine',
        difficulty: 'max',
        difficultyLabel: 'MAXIMAL',
        stars: 3,
        trait: 'Borg-Effizienz',
        accent: '#88AACC'
    },

    // MITTEL (2 Sterne – stark, aber leicht menschlich)
    {
        id: 'picard',
        name: 'Picard',
        difficulty: 'medium',
        difficultyLabel: 'MITTEL',
        stars: 2,
        trait: 'Strategisch ausgewogen',
        accent: '#CC3333'
    },
    {
        id: 'janeway',
        name: 'Janeway',
        difficulty: 'medium',
        difficultyLabel: 'MITTEL',
        stars: 2,
        trait: 'Entschlossen & mutig',
        accent: '#CC3333'
    },
    {
        id: 'sisko',
        name: 'Sisko',
        difficulty: 'medium',
        difficultyLabel: 'MITTEL',
        stars: 2,
        trait: 'Taktischer Druck',
        accent: '#CC3333'
    },

    // EINFACH (1 Stern – spürbare taktische Schwächen)
    {
        id: 'worf',
        name: 'Worf',
        difficulty: 'easy',
        difficultyLabel: 'EINFACH',
        stars: 1,
        trait: 'Klingonischer Risikokurs',
        accent: '#E6A82E'
    },
    {
        id: 'riker',
        name: 'Riker',
        difficulty: 'easy',
        difficultyLabel: 'EINFACH',
        stars: 1,
        trait: 'Bauchgefühl & Bluff',
        accent: '#CC3333'
    },
    {
        id: 'geordi',
        name: 'Geordi',
        difficulty: 'easy',
        difficultyLabel: 'EINFACH',
        stars: 1,
        trait: 'Experimentierfreudig',
        accent: '#E6A82E'
    }
];

export function getOpponentById(id) {
    return OPPONENTS.find(o => o.id === id) || null;
}

export function getOpponentByName(name) {
    if (!name) return OPPONENTS[0];
    const lower = name.toLowerCase();
    return OPPONENTS.find(o => o.name.toLowerCase() === lower) || OPPONENTS[0];
}

export function resolveOpponent(choice = 'random') {
    if (!choice || choice === 'random') {
        return OPPONENTS[Math.floor(Math.random() * OPPONENTS.length)];
    }
    return getOpponentById(choice) || OPPONENTS[0];
}

/**
 * Erzeugt ein kompaktes, charakteristisches LCARS-Profil-Icon (SVG) für jeden Gegner.
 */
export function createOpponentIconSVG(opponentId, size = 28) {
    if (opponentId === 'random') {
        return `
            <svg class="opponent-icon" width="${size}" height="${size}" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <circle cx="20" cy="20" r="18" fill="#181C26" stroke="#6699FF" stroke-width="2.2"/>
                <text x="20" y="26" text-anchor="middle" fill="#FFCC99" font-family="Orbitron, sans-serif" font-size="18" font-weight="800">?</text>
            </svg>`;
    }

    const opp = getOpponentById(opponentId) || OPPONENTS[0];
    const ring = opp.accent;
    let features = '';

    switch (opp.id) {
        case 'data':
            features = `
                <path d="M10 34 C10 27, 30 27, 30 34" fill="#E6A82E"/>
                <circle cx="20" cy="17" r="7.5" fill="#EDE4B8"/>
                <path d="M12.5 16 C13 10, 27 10, 27.5 16 C25 13, 15 13, 12.5 16 Z" fill="#2A2218"/>
                <circle cx="17.5" cy="17.5" r="1.1" fill="#C99A00"/>
                <circle cx="22.5" cy="17.5" r="1.1" fill="#C99A00"/>`;
            break;
        case 'spock':
            features = `
                <path d="M10 34 C10 27, 30 27, 30 34" fill="#3399CC"/>
                <polygon points="11,16 14,14 14,19" fill="#E5C7A3"/>
                <polygon points="29,16 26,14 26,19" fill="#E5C7A3"/>
                <circle cx="20" cy="17.5" r="7" fill="#E5C7A3"/>
                <path d="M13 15 L27 15 C26 10, 14 10, 13 15 Z" fill="#1B1B1B"/>
                <path d="M16 17 L19 16.2 M24 17 L21 16.2" stroke="#1B1B1B" stroke-width="1.2" stroke-linecap="round"/>`;
            break;
        case 'seven':
            features = `
                <path d="M10 34 C10 27, 30 27, 30 34" fill="#778899"/>
                <circle cx="20" cy="17" r="7.2" fill="#F2D2B6"/>
                <path d="M13 15 C14 8, 26 8, 27 15 C24 12, 16 12, 13 15 Z" fill="#E5C168"/>
                <path d="M15.5 14.5 L19.5 15.5 L18.5 19 L15 18 Z" fill="#99AABB" stroke="#334455" stroke-width="0.9"/>
                <circle cx="17.3" cy="17" r="1.1" fill="#33CCFF"/>`;
            break;
        case 'picard':
            features = `
                <path d="M10 34 C10 27, 30 27, 30 34" fill="#CC3333"/>
                <circle cx="20" cy="17" r="7.5" fill="#F0C7A5"/>
                <path d="M12.5 18 C13 20, 14 20.5, 14.5 20 M27.5 18 C27 20, 26 20.5, 25.5 20" stroke="#B8B8B8" stroke-width="1.4" stroke-linecap="round"/>
                <circle cx="17.5" cy="17.5" r="1" fill="#2A2A2A"/>
                <circle cx="22.5" cy="17.5" r="1" fill="#2A2A2A"/>`;
            break;
        case 'janeway':
            features = `
                <path d="M10 34 C10 27, 30 27, 30 34" fill="#CC3333"/>
                <circle cx="20" cy="11" r="4" fill="#7A4428"/>
                <circle cx="20" cy="17.5" r="7" fill="#F2CCB0"/>
                <path d="M13 16 C14 10, 26 10, 27 16 C24 13, 16 13, 13 16 Z" fill="#7A4428"/>
                <circle cx="17.5" cy="18" r="1" fill="#2A2A2A"/>
                <circle cx="22.5" cy="18" r="1" fill="#2A2A2A"/>`;
            break;
        case 'sisko':
            features = `
                <path d="M10 34 C10 27, 30 27, 30 34" fill="#CC3333"/>
                <circle cx="20" cy="17" r="7.5" fill="#9E6B47"/>
                <path d="M17.5 21.5 Q20 24.5 22.5 21.5" stroke="#1E140E" stroke-width="2" stroke-linecap="round"/>
                <circle cx="17.5" cy="17" r="1" fill="#1E140E"/>
                <circle cx="22.5" cy="17" r="1" fill="#1E140E"/>`;
            break;
        case 'worf':
            features = `
                <path d="M10 34 C10 27, 30 27, 30 34" fill="#E6A82E"/>
                <line x1="14" y1="28" x2="26" y2="34" stroke="#B0B8C2" stroke-width="2.6"/>
                <path d="M12 18 C11 10, 29 10, 28 18 L28 24 L12 24 Z" fill="#231B16"/>
                <circle cx="20" cy="17.5" r="6.8" fill="#8C5D3C"/>
                <path d="M16 13 L24 13 M17 15 L23 15" stroke="#5A3922" stroke-width="1.2" stroke-linecap="round"/>
                <path d="M16.5 22 Q20 25 23.5 22" stroke="#1D1511" stroke-width="2.2" stroke-linecap="round"/>`;
            break;
        case 'riker':
            features = `
                <path d="M10 34 C10 27, 30 27, 30 34" fill="#CC3333"/>
                <circle cx="20" cy="17" r="7.3" fill="#EFC3A0"/>
                <path d="M13 15 C14 9.5, 26 9.5, 27 15 C24 12.5, 16 12.5, 13 15 Z" fill="#4A3222"/>
                <path d="M14.5 19.5 Q20 26.5 25.5 19.5 Q20 23 14.5 19.5 Z" fill="#4A3222"/>
                <circle cx="17.5" cy="17" r="1" fill="#2A2A2A"/>
                <circle cx="22.5" cy="17" r="1" fill="#2A2A2A"/>`;
            break;
        case 'geordi':
            features = `
                <path d="M10 34 C10 27, 30 27, 30 34" fill="#E6A82E"/>
                <circle cx="20" cy="17" r="7.3" fill="#8D5B39"/>
                <path d="M13 14.5 C14 10, 26 10, 27 14.5 Z" fill="#1D1511"/>
                <rect x="13" y="15.2" width="14" height="3.6" rx="1.6" fill="#FFCC55" stroke="#996600" stroke-width="0.8"/>
                <line x1="14.5" y1="17" x2="25.5" y2="17" stroke="#664400" stroke-width="0.9"/>`;
            break;
    }

    return `
        <svg class="opponent-icon" width="${size}" height="${size}" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <circle cx="20" cy="20" r="18" fill="#141821" stroke="${ring}" stroke-width="2.2"/>
            <clipPath id="opp-clip-${opp.id}-${size}"><circle cx="20" cy="20" r="16.5"/></clipPath>
            <g clip-path="url(#opp-clip-${opp.id}-${size})">${features}</g>
        </svg>`;
}
