# OS Intelligence (core build)

## Build
Easiest: push to GitHub, open Actions, download the `os-intelligence` artifact (installer + portable folder).
Locally (Windows, with Node, Rust and VS C++ Build Tools): `npm install`, `npx tauri icon app-icon.png`, `npx tauri dev` or `npx tauri build`.

## Offline AI
Install Ollama, then `ollama pull llama3.2:3b` (try `llama3.2:1b` on low RAM).

## Online AI
Choose Online or Hybrid, enter an OpenAI-compatible base URL, model name and key.

## Portable
Copy the `portable` folder to USB. It needs WebView2 on the host, and Ollama installed there for offline answers.

## Status
Not yet compiled or tested.
Built: PDF/text import, keyword search with page numbers, answer styles, quiz prompt, history, offline/online/hybrid.
Not built: OCR, DOCX/PPTX, semantic search, timed exams and grading, performance tracking, code sandbox, tray, auto-update, export.
