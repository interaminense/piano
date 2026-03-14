const canvas = document.getElementById('piano-canvas');
const ctx = canvas.getContext('2d');

canvas.width = 800;
canvas.height = 300;

const keys = [
    { note: 'C4', freq: 261.63, key: 'Q', color: '#ff6961' },
    { note: 'D4', freq: 293.66, key: 'W', color: '#ffb480' },
    { note: 'E4', freq: 329.63, key: 'E', color: '#f8f38d' },
    { note: 'F4', freq: 349.23, key: 'R', color: '#42d6a4' },
    { note: 'G4', freq: 392.00, key: 'T', color: '#08cad1' },
    { note: 'A4', freq: 440.00, key: 'Y', color: '#59adf6' },
    { note: 'B4', freq: 493.88, key: 'U', color: '#9d94ff' },
    { note: 'C5', freq: 523.25, key: 'I', color: '#c780cf' },
];

const keyWidth = canvas.width / keys.length;
const pressedKeys = new Set();

// --- Audio API ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playNote(frequency) {
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
    const oscillator = audioCtx.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(frequency, audioCtx.currentTime);
    
    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.5);
}

// --- Drawing ---
function drawKey(key, index) {
    const isPressed = pressedKeys.has(key.key);
    key.x = index * keyWidth;
    key.y = 0;
    key.width = keyWidth;
    key.height = canvas.height;

    // Key body
    ctx.fillStyle = isPressed ? '#ccc' : key.color;
    ctx.fillRect(key.x, key.y, key.width, key.height);

    // Outline
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 3;
    ctx.strokeRect(key.x, key.y, key.width, key.height);

    // Text
    ctx.fillStyle = isPressed ? '#000' : '#fff';
    ctx.font = 'bold 40px sans-serif';
    ctx.textAlign = 'center';
    
    // Keyboard letter
    ctx.fillText(key.key, key.x + key.width / 2, key.y + 60);

    // Musical note
    ctx.font = '24px sans-serif';
    ctx.fillText(key.note, key.x + key.width / 2, key.y + canvas.height - 40);
}

function drawPiano() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    keys.forEach(drawKey);
}

function handleKeyPress(keyLetter) {
    const keyData = keys.find(k => k.key === keyLetter);
    if (keyData && !pressedKeys.has(keyData.key)) {
        playNote(keyData.freq);
        pressedKeys.add(keyData.key);
        drawPiano();
    }
}

function handleKeyRelease(keyLetter) {
    const keyData = keys.find(k => k.key === keyLetter);
    if (keyData) {
        pressedKeys.delete(keyData.key);
        drawPiano();
    }
}


// --- Event Listeners ---
window.addEventListener('keydown', (e) => {
    // Avoid repeating sound when key is held down
    if (e.repeat) return;
    const keyLetter = e.key.toUpperCase();
    handleKeyPress(keyLetter);
});

window.addEventListener('keyup', (e) => {
    const keyLetter = e.key.toUpperCase();
    handleKeyRelease(keyLetter);
});

canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const index = Math.floor(x / keyWidth);
    const keyData = keys[index];
    if (keyData) {
        handleKeyPress(keyData.key);

        // Simulate a keyup for mouse clicks after a short delay
        setTimeout(() => {
            handleKeyRelease(keyData.key);
        }, 200);
    }
});

// Initial draw
drawPiano();
