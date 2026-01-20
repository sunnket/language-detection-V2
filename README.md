# AI Language Detector & Translator

A premium, royal-themed web application for multilingual language detection and translation, featuring voice input and real-time processing.

## Features

- **Royal UI/UX**: Glassmorphism design with Gold/Black aesthetics.
- **Multilingual Support**: Detects 100+ languages.
- **Voice Input**: Speech-to-text conversion using advanced recognition.
- **Translation**: Instant translation to Hindi or English.
- **Real-time Confidence**: Displays detection confidence scores.

## Tech Stack

- **Frontend**: React, Vite, Tailwind CSS, Framer Motion
- **Backend**: Python, FastAPI
- **AI/ML**: SpeechRecognition, GoogleTrans, LangDetect

## Project Structure

```
language-detection-model/
├── backend/            # Python FastAPI Backend
│   ├── main.py        # API Endpoints
│   └── requirements.txt
└── frontend/           # React Frontend
    ├── src/           # Components and Logic
    └── ...config files
```

## Setup Instructions

### Prerequisites
- Node.js & npm (for Frontend)
- Python 3.8+ (for Backend)

### 1. Backend Setup

Navigate to the `backend` directory:
```bash
cd backend
```

Install Python dependencies:
```bash
pip install -r requirements.txt
```

Run the server:
```bash
uvicorn main:app --reload
```
The API will start at `http://localhost:8000`.

### 2. Frontend Setup

Navigate to the `frontend` directory:
```bash
cd frontend
```

Install dependencies:
```bash
npm install
```

Run the development server:
```bash
npm run dev
```
The app will open at `http://localhost:5173`.

## Usage

1. Open the web app.
2. Type text or click the **Microphone** button to speak.
3. The app will automatically detect the language.
4. Select target language (Hindi/English) and click **Translate**.

## License
MIT
