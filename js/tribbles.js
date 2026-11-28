const TRIBBLE_PALETTES = {
    tan:    { outer: '#C68642', mid: '#E8B074', highlight: '#FFDFB8', stroke: '#FF9900' },
    amber:  { outer: '#A85510', mid: '#E07B24', highlight: '#FFC27A', stroke: '#FFCC99' },
    cream:  { outer: '#B89B78', mid: '#E2C9A8', highlight: '#FFF2DF', stroke: '#FFCC99' },
    cocoa:  { outer: '#6E472B', mid: '#9B6B47', highlight: '#CFA480', stroke: '#FF9900' },
    alert:  { outer: '#992222', mid: '#CC4433', highlight: '#FF8866', stroke: '#FF3333' }
};

const PALETTE_KEYS = ['tan', 'amber', 'cream', 'cocoa'];

let uidCounter = 0;

/**
 * Erzeugt ein leichtgewichtiges, stilisiertes Tribble-SVG im LCARS-Look.
 */
export function createTribbleSVG(variant = 'tan', size = 44) {
    const p = TRIBBLE_PALETTES[variant] || TRIBBLE_PALETTES.tan;
    const gid = `tribble-grad-${++uidCounter}`;
    return `
        <svg class="tribble-svg" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
                <radialGradient id="${gid}" cx="38%" cy="32%" r="65%">
                    <stop offset="0%" stop-color="${p.highlight}"/>
                    <stop offset="55%" stop-color="${p.mid}"/>
                    <stop offset="100%" stop-color="${p.outer}"/>
                </radialGradient>
            </defs>
            <!-- Flauschige Außenkontur -->
            <path d="M32 7 C37 6, 42 9, 46 11 C51 13, 55 17, 56 23 C59 28, 59 35, 56 41 C55 47, 50 52, 44 54 C39 57, 33 58, 27 56 C21 56, 15 53, 12 48 C7 43, 6 36, 8 29 C8 23, 11 17, 16 14 C20 9, 26 7, 32 7 Z"
                  fill="url(#${gid})" stroke="${p.stroke}" stroke-width="1.8"/>
            <!-- Fell-Strähnen -->
            <path d="M18 24 Q24 19 31 22" stroke="${p.highlight}" stroke-width="1.6" stroke-linecap="round" opacity="0.75"/>
            <path d="M34 18 Q42 17 47 23" stroke="${p.highlight}" stroke-width="1.5" stroke-linecap="round" opacity="0.65"/>
            <path d="M15 35 Q23 31 30 35" stroke="${p.outer}" stroke-width="1.5" stroke-linecap="round" opacity="0.55"/>
            <path d="M33 34 Q42 31 49 36" stroke="${p.outer}" stroke-width="1.5" stroke-linecap="round" opacity="0.55"/>
            <path d="M21 45 Q31 42 42 46" stroke="${p.outer}" stroke-width="1.6" stroke-linecap="round" opacity="0.6"/>
            <path d="M24 14 Q29 12 34 14" stroke="${p.highlight}" stroke-width="1.4" stroke-linecap="round" opacity="0.7"/>
        </svg>`;
}

/**
 * Dezente Tribble-Silhouette als kleines LCARS-Icon für verbleibende Würfe.
 */
export const TRIBBLE_ROLL_ICON_SVG = `
    <svg class="tribble-roll-icon" width="24" height="24" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M32 9 C38 8, 44 11, 48 15 C54 19, 57 26, 56 34 C57 42, 52 49, 45 53 C39 57, 30 58, 23 55 C16 53, 10 47, 9 39 C7 31, 9 23, 15 17 C19 11, 26 9, 32 9 Z"
              fill="rgba(255, 204, 153, 0.2)" stroke="var(--lcars-tan)" stroke-width="4"/>
        <path d="M20 26 Q28 21 37 25" stroke="var(--lcars-orange)" stroke-width="3" stroke-linecap="round"/>
        <path d="M22 39 Q32 35 43 40" stroke="var(--lcars-tan)" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`;

/**
 * Lässt bei einem TRIFFEL (50 Punkte) eine kleine Tribble-Vermehrung ab dem Ziel-Element spawnen.
 */
export function triggerTribbleSwarm(element) {
    if (!element) return;
    const rect = element.getBoundingClientRect();
    const originX = rect.left + rect.width / 2;
    const originY = rect.top + rect.height / 2;

    const totalWaves = [6, 8]; // Welle 1 -> vermehrt sich zu Welle 2!
    totalWaves.forEach((count, waveIdx) => {
        setTimeout(() => {
            for (let i = 0; i < count; i++) {
                const wrapper = document.createElement('div');
                wrapper.className = 'tribble-particle';
                const variant = PALETTE_KEYS[Math.floor(Math.random() * PALETTE_KEYS.length)];
                const size = 24 + Math.floor(Math.random() * 14);
                wrapper.innerHTML = createTribbleSVG(variant, size);
                wrapper.style.left = `${originX - size / 2}px`;
                wrapper.style.top = `${originY - size / 2}px`;
                document.body.appendChild(wrapper);

                const angle = Math.random() * Math.PI * 2;
                const dist = 55 + Math.random() * 110;
                const dx = Math.cos(angle) * dist;
                const dy = Math.sin(angle) * dist - 35;
                const rot = (Math.random() * 50 - 25).toFixed(0);

                requestAnimationFrame(() => {
                    wrapper.style.opacity = '1';
                    wrapper.style.transform = `translate(${dx}px, ${dy}px) scale(1.1) rotate(${rot}deg)`;
                });

                setTimeout(() => {
                    wrapper.style.opacity = '0';
                    wrapper.style.transform = `translate(${dx}px, ${dy + 40}px) scale(0.6) rotate(${rot}deg)`;
                }, 900 + Math.random() * 300);

                setTimeout(() => wrapper.remove(), 1650);
            }
        }, waveIdx * 240);
    });
}
