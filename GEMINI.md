# Project: Canvas Music Generator

## Project Overview

This is a web application that functions as a visual, interactive piano and music player. The entire interface, including the keyboard, is rendered on an HTML5 Canvas. The application generates sounds in real-time using the Web Audio API.

Key features include:

- An interactive, color-coded piano keyboard.
- Real-time sound generation for musical notes.
- Keys can be played via mouse clicks or by pressing corresponding computer keyboard keys (`Q`, `W`, E`, etc.).
- The ability to automatically play predefined songs loaded from local JSON files.
- A dropdown menu to select which song to play.

## Tech Stack

- **Frontend**: HTML5, CSS3, vanilla JavaScript (ES6+)
- **Audio**: Web Audio API
- **Development Server**: `http-server` via npm.

## Project Structure

- `index.html`: The main HTML file and entry point for the application.
- `style.css`: Contains all styles for the application.
- `script.js`: The core logic, including canvas drawing, audio synthesis, event handling, and song playback.
- `songs/`: A directory that stores all music data.
- `songs/*.json`: Individual JSON files, each representing a single song.
- `songs/index.json`: A manifest file that lists all available songs to be populated in the UI.
- `package.json`: Defines project dependencies (like `http-server`) and npm scripts.

## Agent Interaction Rules

1.  All code must be written in English.
2.  Song data must be stored in JSON files using the following structure:
    -   A `header` object containing:
        -   `bpm` (number): The beats per minute for the song.
        -   `timeSignature` (array of numbers): The time signature, e.g., `[4, 4]`.
        -   `name` (string): The name of the song.
    -   A `tracks` array, where each track object contains:
        -   `instrument` (string): The name of the instrument (e.g., "piano").
        -   An `notes` array, where each note object represents a musical event and contains:
            -   `name` (string): The scientific notation for the note (e.g., "C4", "F#5").
            -   `time` (number or string): The start time of the event in beats. Can be a number or a string in "bar:beat:sixteenth" format (e.g., "0:1:0").
            -   `velocity` (number, optional for 'noteOff' type): The velocity (volume) of the note, from 0.0 to 1.0.
            -   **Note Timing (choose one):**
                -   `duration` (string): For fixed-length notes. Defines the duration in musical notation (e.g., "1n", "2n", "4n").
                -   `type` (string): For sustained notes. Can be `"noteOn"` to start a note or `"noteOff"` to stop it.
3.  All project business logic must be documented in this `GEMINI.md` file. This includes data structures, keyboard mappings, and file formats.
