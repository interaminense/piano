const canvas = document.getElementById("piano-canvas");
const ctx = canvas.getContext("2d");
const songSelect = document.getElementById("song-select");
const playSongBtn = document.getElementById("play-song-btn");

canvas.width = 800;
canvas.height = 300;

const keys = [
  { note: "C4", freq: 261.63, key: "Q", color: "#ff6961" },
  { note: "D4", freq: 293.66, key: "W", color: "#ffb480" },
  { note: "E4", freq: 329.63, key: "E", color: "#f8f38d" },
  { note: "F4", freq: 349.23, key: "R", color: "#42d6a4" },
  { note: "G4", freq: 392.0, key: "T", color: "#08cad1" },
  { note: "A4", freq: 440.0, key: "Y", color: "#59adf6" },
  { note: "B4", freq: 493.88, key: "U", color: "#9d94ff" },
  { note: "C5", freq: 523.25, key: "I", color: "#c780cf" },
  { note: "D5", freq: 587.33, key: "O", color: "#ff94c2" },
  { note: "E5", freq: 659.25, key: "P", color: "#ffb3ba" },
  { note: "F5", freq: 698.46, key: "[", color: "#ffdfba" },
  { note: "G5", freq: 783.99, key: "]", color: "#ffffba" }
];

const keyWidth = canvas.width / keys.length;
const pressedKeys = new Set();
const activeManualNotes = new Map();

// --- Note and Duration Mapping ---
const noteToFreq = {
  C3: 130.81, "C#3": 138.59, D3: 146.83, "D#3": 155.56, E3: 164.81, F3: 174.61,
  "F#3": 185.00, G3: 196.00, "G#3": 207.65, A3: 220.00, "A#3": 233.08, B3: 246.94,
  C4: 261.63, "C#4": 277.18, D4: 293.66, "D#4": 311.13, E4: 329.63, F4: 349.23,
  "F#4": 369.99, G4: 392.0, "G#4": 415.3, A4: 440.0, "A#4": 466.16, B4: 493.88,
  C5: 523.25, "C#5": 554.37, D5: 587.33, "D#5": 622.25, E5: 659.25, F5: 698.46,
  "F#5": 739.99, G5: 783.99, "G#5": 830.61, A5: 880.0, "A#5": 932.33, B5: 987.77,
};

const durationToBeats = {
  "1n": 4, "2n": 2, "4n": 1, "8n": 0.5, "16n": 0.25,
};

// --- Audio API ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playScheduledNote(frequency, startTime, duration, velocity) {
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  const oscillator = audioCtx.createOscillator();
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, startTime);

  const gainNode = audioCtx.createGain();
  gainNode.gain.setValueAtTime(velocity || 0.5, startTime);
  gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 0.9);

  oscillator.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  oscillator.start(startTime);
  oscillator.stop(startTime + duration);
}

function startManualNote(keyData) {
    if (activeManualNotes.has(keyData.key)) return;
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const oscillator = audioCtx.createOscillator();
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(keyData.freq, audioCtx.currentTime);

    const gainNode = audioCtx.createGain();
    gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.start();

    activeManualNotes.set(keyData.key, { oscillator, gainNode });
}

function stopManualNote(keyData) {
    const note = activeManualNotes.get(keyData.key);
    if (note) {
        note.gainNode.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.05);
        note.oscillator.stop(audioCtx.currentTime + 0.05);
        activeManualNotes.delete(keyData.key);
    }
}


// --- Drawing ---
function drawKey(key, index) {
  const isPressed = pressedKeys.has(key.key);
  key.x = index * keyWidth;
  key.y = 0;
  key.width = keyWidth;
  key.height = canvas.height;

  ctx.fillStyle = isPressed ? "#ccc" : key.color;
  ctx.fillRect(key.x, key.y, key.width, key.height);

  ctx.strokeStyle = "#222";
  ctx.lineWidth = 3;
  ctx.strokeRect(key.x, key.y, key.width, key.height);

  ctx.fillStyle = isPressed ? "#000" : "#fff";
  ctx.font = "bold 40px sans-serif";
  ctx.textAlign = "center";

  ctx.fillText(key.key, key.x + key.width / 2, key.y + 60);

  ctx.font = "24px sans-serif";
  ctx.fillText(key.note, key.x + key.width / 2, key.y + canvas.height - 40);
}

function drawPiano() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  keys.forEach(drawKey);
}

// --- Interaction & Playback ---
function handleKeyPress(keyLetter) {
  const keyData = keys.find((k) => k.key === keyLetter);
  if (keyData && !pressedKeys.has(keyData.key)) {
    startManualNote(keyData);
    pressedKeys.add(keyData.key);
    drawPiano();
  }
}

function handleKeyRelease(keyLetter) {
  const keyData = keys.find((k) => k.key === keyLetter);
  if (keyData) {
    stopManualNote(keyData);
    pressedKeys.delete(keyData.key);
    drawPiano();
  }
}

function parseTime(time, timeSignature) {
    if (typeof time === 'number') {
        return time;
    }
    if (typeof time === 'string') {
        const parts = time.split(':').map(Number);
        const [bar, beat, sixteenth] = parts;
        const beatsPerBar = timeSignature[0];
        return bar * beatsPerBar + beat + (sixteenth || 0) / 4;
    }
    return 0;
}


function playSongWithScheduling(song) {
  const bpm = song.header.bpm;
  const timeSignature = song.header.timeSignature || [4, 4];
  const secondsPerBeat = 60 / bpm;
  const songStartTime = audioCtx.currentTime + 0.1;
  const sustainedNotes = new Map();

  song.tracks.forEach((track, trackIndex) => {
    track.notes.forEach(note => {
      const freq = noteToFreq[note.name];
      if (!freq) return;

      const noteTimeInBeats = parseTime(note.time, timeSignature);
      const noteTimeInSeconds = songStartTime + noteTimeInBeats * secondsPerBeat;
      const keyData = keys.find(k => k.note === note.name);

      if (note.type === 'noteOn') {
        // Start a sustained note
        if (audioCtx.state === "suspended") audioCtx.resume();
        
        const oscillator = audioCtx.createOscillator();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(freq, noteTimeInSeconds);

        const gainNode = audioCtx.createGain();
        gainNode.gain.setValueAtTime(note.velocity || 0.5, noteTimeInSeconds);

        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.start(noteTimeInSeconds);
        
        const noteId = `${trackIndex}-${note.name}`;
        sustainedNotes.set(noteId, { oscillator, gainNode });

        // Schedule visual feedback
        if (keyData) {
          setTimeout(() => {
            pressedKeys.add(keyData.key);
            drawPiano();
          }, (noteTimeInSeconds - audioCtx.currentTime) * 1000);
        }

      } else if (note.type === 'noteOff') {
        // Stop a sustained note
        const noteId = `${trackIndex}-${note.name}`;
        const noteToStop = sustainedNotes.get(noteId);

        if (noteToStop) {
          noteToStop.gainNode.gain.setValueAtTime(0.0001, noteTimeInSeconds);
          noteToStop.oscillator.stop(noteTimeInSeconds + 0.05);
          sustainedNotes.delete(noteId);
        }
        
        // Schedule visual feedback
        if (keyData) {
          setTimeout(() => {
            pressedKeys.delete(keyData.key);
            drawPiano();
          }, (noteTimeInSeconds - audioCtx.currentTime) * 1000);
        }

      } else if (note.duration) {
        // Handle fixed-duration notes for backward compatibility
        const durationInBeats = durationToBeats[note.duration] || 1;
        const durationInSeconds = durationInBeats * secondsPerBeat;

        playScheduledNote(freq, noteTimeInSeconds, durationInSeconds, note.velocity);

        // Schedule visual feedback
        if (keyData) {
          setTimeout(() => {
            pressedKeys.add(keyData.key);
            drawPiano();
          }, (noteTimeInSeconds - audioCtx.currentTime) * 1000);

          setTimeout(() => {
            pressedKeys.delete(keyData.key);
            drawPiano();
          }, (noteTimeInSeconds + durationInSeconds - audioCtx.currentTime) * 1000);
        }
      }
    });
  });
}




async function loadSongsList() {
  try {
    const response = await fetch("songs/index.json");
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const songList = await response.json();

    songList.forEach((song) => {
      const option = document.createElement("option");
      option.value = song.file;
      option.textContent = song.name;
      songSelect.appendChild(option);
    });
  } catch (error) {
    console.error("Could not load song list:", error);
    alert("Could not load song list. See console for details.");
  }
}

// --- Event Listeners ---
window.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  const keyLetter = e.key.toUpperCase();
  handleKeyPress(keyLetter);
});

window.addEventListener("keyup", (e) => {
  const keyLetter = e.key.toUpperCase();
  handleKeyRelease(keyLetter);
});

canvas.addEventListener("mousedown", (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const index = Math.floor(x / keyWidth);
  const keyData = keys[index];
  if (keyData) {
    handleKeyPress(keyData.key);
  }
});

canvas.addEventListener("mouseup", (e) => {
    // Release all pressed keys on mouse up
    pressedKeys.forEach(keyLetter => {
        handleKeyRelease(keyLetter);
    });
});

canvas.addEventListener("mouseleave", (e) => {
    // Release all pressed keys when the mouse leaves the canvas
    pressedKeys.forEach(keyLetter => {
        handleKeyRelease(keyLetter);
    });
});

playSongBtn.addEventListener("click", async () => {
  const songFile = songSelect.value;
  if (!songFile) {
    alert("Please select a song.");
    return;
  }
  try {
    const response = await fetch(`songs/${songFile}`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const song = await response.json();
    playSongWithScheduling(song);
  } catch (error) {
    console.error("Could not load or play song:", error);
    alert("Could not load or play the selected song.");
  }
});

// Initial draw and song list load
drawPiano();
loadSongsList();
