# AI Self Introduction Analyzer

An advanced, high-fidelity web application to upload self-introduction videos and receive structured speech-to-text, facial, emotion, eye contact, and speaking speed feedback, leveraging Groq AI.

## Project Structure

- **`frontend/`**: Vite + React frontend web application using premium Vanilla CSS designs.
- **`backend/`**: Python/Node.js backend API (to be implemented).
- **`models/`**: AI model weights and artifacts.
- **`uploads/`**: User-uploaded video storage.
- **`reports/`**: Generated feedback PDF and JSON reports.

## Features

- **Video Upload**: Support for MP4/MOV formats up to 2 minutes in duration.
- **Audio Extraction & Speech-to-Text**: Converts introduction speech to readable transcript.
- **Face & Eye Contact Analysis**: Calculates eye engagement percentage and detects expressions.
- **Emotion & Tone Analyzer**: Breaks down micro-expressions and speaking emotions.
- **Speaking Speed & Filler Word Detection**: Counts words per minute and identifies frequent filler words (e.g., "uh", "um", "like").
- **Groq AI Feedback**: Context-aware feedback summarizing strengths, improvement areas, and structured scores.
- **Interactive Dashboard**: Premium data visualizations of eye contact, speech rate, and emotional distributions.
- **PDF Report Generation**: Downloadable PDF version of the comprehensive analysis results.
