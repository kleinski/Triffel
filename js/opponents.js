export const OPPONENTS = [
    // MAXIMAL (3 Sterne – voller 2-Wurf-Bellman-Solver)
    {
        id: 'data',
        name: 'Data',
        gender: 'm',
        difficulty: 'max',
        difficultyLabel: 'MAXIMAL',
        stars: 3,
        trait: 'Positronische Präzision',
        accent: '#E6A82E',
        voice: { pitch: 0.92, rate: 1.04 }
    },
    {
        id: 'spock',
        name: 'Spock',
        gender: 'm',
        difficulty: 'max',
        difficultyLabel: 'MAXIMAL',
        stars: 3,
        trait: 'Vulkanische Logik',
        accent: '#3399CC',
        voice: { pitch: 0.80, rate: 0.92 }
    },
    {
        id: 'seven',
        name: 'Seven of Nine',
        gender: 'f',
        difficulty: 'max',
        difficultyLabel: 'MAXIMAL',
        stars: 3,
        trait: 'Borg-Effizienz',
        accent: '#88AACC',
        voice: { pitch: 1.02, rate: 1.05 }
    },

    // MITTEL (2 Sterne – stark, aber leicht menschlich)
    {
        id: 'picard',
        name: 'Picard',
        gender: 'm',
        difficulty: 'medium',
        difficultyLabel: 'MITTEL',
        stars: 2,
        trait: 'Strategisch ausgewogen',
        accent: '#CC3333',
        voice: { pitch: 0.84, rate: 0.96 }
    },
    {
        id: 'janeway',
        name: 'Janeway',
        gender: 'f',
        difficulty: 'medium',
        difficultyLabel: 'MITTEL',
        stars: 2,
        trait: 'Entschlossen & mutig',
        accent: '#CC3333',
        voice: { pitch: 1.12, rate: 1.00 }
    },
    {
        id: 'sisko',
        name: 'Sisko',
        gender: 'm',
        difficulty: 'medium',
        difficultyLabel: 'MITTEL',
        stars: 2,
        trait: 'Taktischer Druck',
        accent: '#CC3333',
        voice: { pitch: 0.78, rate: 0.98 }
    },

    // EINFACH (1 Stern – spürbare taktische Schwächen, aber fordernd)
    {
        id: 'worf',
        name: 'Worf',
        gender: 'm',
        difficulty: 'easy',
        difficultyLabel: 'EINFACH',
        stars: 1,
        trait: 'Klingonischer Risikokurs',
        accent: '#E6A82E',
        voice: { pitch: 0.66, rate: 0.90 }
    },
    {
        id: 'riker',
        name: 'Riker',
        gender: 'm',
        difficulty: 'easy',
        difficultyLabel: 'EINFACH',
        stars: 1,
        trait: 'Bauchgefühl & Bluff',
        accent: '#CC3333',
        voice: { pitch: 0.86, rate: 1.02 }
    },
    {
        id: 'geordi',
        name: 'Geordi',
        gender: 'm',
        difficulty: 'easy',
        difficultyLabel: 'EINFACH',
        stars: 1,
        trait: 'Experimentierfreudig',
        accent: '#E6A82E',
        voice: { pitch: 0.94, rate: 1.06 }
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

let svgUid = 0;

/**
 * Erzeugt ein ausdrucksstarkes LCARS-Comic-Gesichts-Portrait (Stil A) als SVG.
 */
export function createOpponentIconSVG(opponentId, size = 36) {
    if (opponentId === 'random') {
        return `
            <svg class="opponent-icon" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <circle cx="32" cy="32" r="30" fill="#141822" stroke="#6699FF" stroke-width="2.5"/>
                <text x="32" y="42" text-anchor="middle" fill="#FFCC99" font-family="Orbitron, sans-serif" font-size="28" font-weight="800">?</text>
            </svg>`;
    }

    const opp = getOpponentById(opponentId) || OPPONENTS[0];
    const cid = `opp-cp-${opp.id}-${++svgUid}`;
    const uniform = opp.accent;

    const skinMap = {
        data:    { skin: '#EFE5B8', shade: '#D2C48C' },
        spock:   { skin: '#E6C7A2', shade: '#C9A47C' },
        seven:   { skin: '#F4D5B8', shade: '#D9B190' },
        picard:  { skin: '#F0C7A5', shade: '#D3A37E' },
        janeway: { skin: '#F3CDB2', shade: '#D7A98B' },
        sisko:   { skin: '#9E6945', shade: '#7A4D30' },
        worf:    { skin: '#8E5B3A', shade: '#6A4025' },
        riker:   { skin: '#EFC3A0', shade: '#CE9F7B' },
        geordi:  { skin: '#875436', shade: '#663C23' }
    };
    const { skin, shade } = skinMap[opp.id] || skinMap.data;

    const ears = opp.id === 'spock'
        ? `<polygon points="10,27 17,22 18,32" fill="${skin}" stroke="#221C18" stroke-width="1.2"/>
           <polygon points="54,27 47,22 46,32" fill="${skin}" stroke="#221C18" stroke-width="1.2"/>`
        : `<circle cx="16" cy="31" r="3.2" fill="${skin}"/>
           <circle cx="48" cy="31" r="3.2" fill="${skin}"/>`;

    let hair = '';
    let details = '';
    let extraUniform = '';

    switch (opp.id) {
        case 'data':
            hair = `<path d="M16 27 C16 11, 48 11, 48 27 C43 18, 22 18, 16 27 Z" fill="#2A2218"/>`;
            details = `
                <path d="M21 25.5 Q25 24 29 25.5 M35 25.5 Q39 24 43 25.5" stroke="#2A2218" stroke-width="1.8" fill="none" stroke-linecap="round"/>
                <circle cx="25" cy="30" r="2.3" fill="#C99600"/><circle cx="39" cy="30" r="2.3" fill="#C99600"/>
                <circle cx="25" cy="30" r="1.1" fill="#1A1400"/><circle cx="39" cy="30" r="1.1" fill="#1A1400"/>
                <circle cx="25.7" cy="29.3" r="0.6" fill="#FFF"/><circle cx="39.7" cy="29.3" r="0.6" fill="#FFF"/>
                <path d="M32 30 L31 36 L33.5 36.4" stroke="${shade}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
                <path d="M27 42 Q32 43.2 37 42" stroke="#7A6540" stroke-width="1.7" fill="none" stroke-linecap="round"/>`;
            break;

        case 'spock':
            hair = `<path d="M15 26 C15 11, 49 11, 49 26 L47 20.5 L17 20.5 Z" fill="#191817"/>`;
            details = `
                <path d="M20.5 25 L28 27.5 M43.5 24 L36 27.5" stroke="#191817" stroke-width="2.2" stroke-linecap="round"/>
                <circle cx="25" cy="30.2" r="2.2" fill="#181818"/><circle cx="39" cy="30.2" r="2.2" fill="#181818"/>
                <circle cx="25.7" cy="29.5" r="0.7" fill="#FFF"/><circle cx="39.7" cy="29.5" r="0.7" fill="#FFF"/>
                <path d="M32 30 L31 36 L33.5 36.5" stroke="${shade}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
                <path d="M27 42 Q32 42.8 37 41.5" stroke="#5A3A2A" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
            break;

        case 'seven':
            hair = `<circle cx="32" cy="11" r="7" fill="#E4BE66"/>
                    <path d="M16 27 C16 12, 48 12, 48 27 C42 19, 22 19, 16 27 Z" fill="#E4BE66"/>`;
            details = `
                <path d="M21 26 Q25 24 29 26 M35 26 Q39 24 43 26" stroke="#9A7830" stroke-width="1.6" fill="none"/>
                <circle cx="25" cy="30.2" r="2.2" fill="#2A5577"/><circle cx="39" cy="30.2" r="2.2" fill="#2A5577"/>
                <circle cx="39.6" cy="29.6" r="0.7" fill="#FFF"/>
                <path d="M20 25 L29 26.5 L28 33 L19.5 31.5 Z" fill="#99AABB" stroke="#334455" stroke-width="1.2"/>
                <circle cx="24.5" cy="29.5" r="1.8" fill="#33DDFF"/>
                <path d="M32 31 L31.2 36 L33.2 36.4" stroke="${shade}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
                <path d="M27.5 41.5 Q32 43 36.5 41.5" stroke="#B25959" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
            break;

        case 'picard':
            hair = `<path d="M15.5 27 C16 30, 17 31.5, 18 32 M48.5 27 C48 30, 47 31.5, 46 32" stroke="#C0C0C0" stroke-width="2.4" stroke-linecap="round"/>`;
            details = `
                <path d="M25 21 Q32 20 39 21" stroke="${shade}" stroke-width="1.1" fill="none" opacity="0.8"/>
                <path d="M21 26 Q25 24.5 29 26 M35 26 Q39 24.5 43 26" stroke="#7A736E" stroke-width="1.9" fill="none" stroke-linecap="round"/>
                <circle cx="25" cy="30.5" r="2.1" fill="#222"/><circle cx="39" cy="30.5" r="2.1" fill="#222"/>
                <circle cx="25.6" cy="29.8" r="0.7" fill="#FFF"/><circle cx="39.6" cy="29.8" r="0.7" fill="#FFF"/>
                <path d="M32 30.5 L31 36.5 L33.5 37" stroke="${shade}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
                <path d="M26.5 42 Q32 44.5 37.5 42" stroke="#7D4F3A" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
            break;

        case 'janeway':
            hair = `<circle cx="32" cy="11.5" r="6.8" fill="#7A4428"/>
                    <path d="M15.5 28 C15 12, 49 12, 48.5 28 C43 19, 21 19, 15.5 28 Z" fill="#7A4428"/>`;
            details = `
                <path d="M21 26 Q25 24.5 29 26 M35 26 Q39 24.5 43 26" stroke="#5E331D" stroke-width="1.7" fill="none" stroke-linecap="round"/>
                <circle cx="25" cy="30.5" r="2.1" fill="#2B4866"/><circle cx="39" cy="30.5" r="2.1" fill="#2B4866"/>
                <circle cx="25.6" cy="29.8" r="0.7" fill="#FFF"/><circle cx="39.6" cy="29.8" r="0.7" fill="#FFF"/>
                <path d="M32 30.5 L31.2 36 L33.2 36.4" stroke="${shade}" stroke-width="1.3" fill="none" stroke-linecap="round"/>
                <path d="M26.5 41.5 Q32 44.5 37.5 41.5" stroke="#B25555" stroke-width="1.9" fill="none" stroke-linecap="round"/>`;
            break;

        case 'sisko':
            details = `
                <path d="M21 26 Q25 24.5 29 26 M35 26 Q39 24.5 43 26" stroke="#1E140E" stroke-width="2" fill="none" stroke-linecap="round"/>
                <circle cx="25" cy="30.5" r="2.2" fill="#1A120C"/><circle cx="39" cy="30.5" r="2.2" fill="#1A120C"/>
                <circle cx="25.6" cy="29.8" r="0.7" fill="#FFF"/><circle cx="39.6" cy="29.8" r="0.7" fill="#FFF"/>
                <path d="M32 30.5 L30.8 36.2 L33.8 36.6" stroke="${shade}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
                <path d="M25.5 39.5 Q32 38 38.5 39.5 L37 45.5 Q32 48.5 27 45.5 Z" fill="#1E140E"/>
                <path d="M27.5 42 Q32 43.8 36.5 42" stroke="#D2A080" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
            break;

        case 'worf':
            extraUniform = `<line x1="20" y1="49" x2="45" y2="62" stroke="#B8C0CC" stroke-width="4.2"/>
                            <line x1="20" y1="49" x2="45" y2="62" stroke="#5A6474" stroke-width="1.2" stroke-dasharray="3 3"/>`;
            hair = `<path d="M14 28 C12 10, 52 10, 50 28 L52 45 L45 43 L45 25 C43 18, 21 18, 19 25 L19 43 L12 45 Z" fill="#1E1814"/>`;
            details = `
                <path d="M24 20 L40 20 M25 23 L39 23 M27 26 L37 26" stroke="${shade}" stroke-width="1.6" stroke-linecap="round"/>
                <path d="M21 28 L28 29.8 M43 28 L36 29.8" stroke="#1E1814" stroke-width="2.3" stroke-linecap="round"/>
                <circle cx="25" cy="32.2" r="2.1" fill="#181818"/><circle cx="39" cy="32.2" r="2.1" fill="#181818"/>
                <circle cx="25.6" cy="31.5" r="0.6" fill="#FFF"/><circle cx="39.6" cy="31.5" r="0.6" fill="#FFF"/>
                <path d="M23 39 Q32 48.5 41 39 Q32 44.5 23 39 Z" fill="#1E1814"/>
                <path d="M27 41.2 Q32 39.8 37 41.2" stroke="#CFA080" stroke-width="1.5" fill="none" stroke-linecap="round"/>`;
            break;

        case 'riker':
            hair = `<path d="M16 26 C16 11, 48 11, 48 26 C42 18.5, 22 18.5, 16 26 Z" fill="#4A3222"/>`;
            details = `
                <path d="M21 26 Q25 24.5 29 26 M35 26 Q39 24.5 43 26" stroke="#4A3222" stroke-width="2" fill="none" stroke-linecap="round"/>
                <circle cx="25" cy="30.5" r="2.1" fill="#284866"/><circle cx="39" cy="30.5" r="2.1" fill="#284866"/>
                <circle cx="25.6" cy="29.8" r="0.7" fill="#FFF"/><circle cx="39.6" cy="29.8" r="0.7" fill="#FFF"/>
                <path d="M32 30.5 L31 36 L33.5 36.5" stroke="${shade}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
                <path d="M18.5 34 C19 44, 25 49, 32 49 C39 49, 45 44, 45.5 34 C43 40, 38 41, 32 41 C26 41, 21 40, 18.5 34 Z" fill="#4A3222"/>
                <path d="M27 42.5 Q32 45 37 42" stroke="#EFC3A0" stroke-width="1.7" fill="none" stroke-linecap="round"/>`;
            break;

        case 'geordi':
            hair = `<path d="M16 24 C17 11, 47 11, 48 24 C42 18, 22 18, 16 24 Z" fill="#1D1511"/>`;
            details = `
                <rect x="17" y="26" width="30" height="8" rx="3.5" fill="#FFCC44" stroke="#996600" stroke-width="1.5"/>
                <line x1="20" y1="29" x2="44" y2="29" stroke="#774D00" stroke-width="1.1"/>
                <line x1="20" y1="31.5" x2="44" y2="31.5" stroke="#774D00" stroke-width="1.1"/>
                <path d="M32 35 L31 38 L33.5 38.5" stroke="${shade}" stroke-width="1.5" fill="none" stroke-linecap="round"/>
                <path d="M26 42 Q32 46 38 42" stroke="#3A1F12" stroke-width="2" fill="none" stroke-linecap="round"/>`;
            break;
    }

    return `
        <svg class="opponent-icon" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs><clipPath id="${cid}"><circle cx="32" cy="32" r="29"/></clipPath></defs>
            <circle cx="32" cy="32" r="30" fill="#141822" stroke="${uniform}" stroke-width="2.4"/>
            <g clip-path="url(#${cid})">
                <path d="M12 62 C13 48, 51 48, 52 62 Z" fill="${uniform}"/>
                <path d="M26 50 L32 56 L38 50" fill="#111"/>
                ${extraUniform}
                <rect x="27" y="42" width="10" height="10" rx="4" fill="${shade}"/>
                ${ears}
                <ellipse cx="32" cy="31" rx="15" ry="17" fill="${skin}"/>
                ${hair}
                ${details}
            </g>
        </svg>`;
}
