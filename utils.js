// utils.js: Enthält allgemeine Hilfsfunktionen.

export async function takeScreenshot(filename) {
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