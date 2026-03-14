# Canvas Music Generator

An interactive, AI-orchestrated piano experience built with the Web Audio API and HTML5 Canvas.

## Project Motivation

This project serves as a hands-on playground to practice orchestrating **Gemini AI Agents** and the **Gemini CLI**. It explores how AI agents can leverage tools, manage complex project structures, and maintain a live, functional codebase while delivering a polished and interactive user experience.

## Business Logic
...

### 1. Interactive Piano

The interactive piano is mapped to specific keys on the computer keyboard. When a key is pressed, the corresponding musical note is played, and the key is visually highlighted on the canvas.

- **Keyboard Mapping**:
  - `Q`: C4
  - `W`: D4
  - `E`: E4
  - `R`: F4
  - `T`: G4
  - `Y`: A4
  - `U`: B4
  - `I`: C5

### 2. Song Playback from JSON

The application can play predefined songs stored in JSON files within the `/songs` directory.

- **Song File Format**: Each song must be a JSON object with the following structure:
  - `notas` (Array of Strings|null): An array of strings representing the musical notes to be played (e.g., "C4", "G4"). `null` can be used to represent a pause.
  - `tempo` (Number): The base time in milliseconds between each note.
  - `velocidade` (Number): A playback speed multiplier. The actual delay between notes is calculated as `tempo / velocidade`.

- **Song Manifest**: The list of available songs is managed by a manifest file located at `songs/index.json`. This file contains a JSON array where each object represents a song and has two properties:
  - `name`: The display name of the song (e.g., "Ode to Joy").
  - `file`: The filename of the song's JSON file (e.g., "ode-a-alegria.json").
