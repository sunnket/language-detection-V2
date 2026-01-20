from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import speech_recognition as sr
from googletrans import Translator
from langdetect import detect, detect_langs, LangDetectException
import shutil
import os
import uuid

app = FastAPI(
    title="AI Language Detector & Translator",
    description="Backend API for Language Detection and Translation",
    version="1.0.0",
    root_path="/api"
)

# CORS Configuration
origins = ["*"] # Allow all for local dev simplicity

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Models
class TextRequest(BaseModel):
    text: str

class TranslateRequest(BaseModel):
    text: str
    target_lang: str # 'hi' or 'en'

# Services
translator = Translator()
recognizer = sr.Recognizer()

@app.get("/")
async def root():
    return {"message": "AI Language API is Running"}

@app.post("/detect")
async def detect_language(request: TextRequest):
    try:
        if not request.text.strip():
            raise HTTPException(status_code=400, detail="Text is empty")
        
        # Use Google Translate for detection first (better context awareness)
        detection = translator.detect(request.text)
        
        from googletrans import LANGUAGES
        
        # detection.lang might be a list or string
        lang_code = detection.lang
        if isinstance(lang_code, list):
            lang_code = lang_code[0]
            
        full_name = LANGUAGES.get(lang_code, lang_code).title()
        
        return {
            "language": full_name, # Returns "English", "Finnish", etc.
            "confidence": detection.confidence
        }
    except Exception as e:
        # Fallback to langdetect if googletrans fails
        try:
            langs = detect_langs(request.text)
            primary_lang = langs[0]
            from googletrans import LANGUAGES
            full_name = LANGUAGES.get(primary_lang.lang, primary_lang.lang).title()
            return {
                "language": full_name,
                "confidence": primary_lang.prob
            }
        except:
             raise HTTPException(status_code=400, detail="Could not detect language")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/translate")
async def translate_text(request: TranslateRequest):
    try:
        if not request.text.strip():
             raise HTTPException(status_code=400, detail="Text is empty")

        # Map 'hi' and 'en' to googletrans codes
        target = 'hi' if request.target_lang.lower().startswith('hi') else 'en'
        
        result = translator.translate(request.text, dest=target)
        
        return {
            "original_text": request.text,
            "translated_text": result.text,
            "src_lang": result.src,
            "dest_lang": result.dest
        }
    except Exception as e:
        print(f"Translation Error: {e}")
        # Fallback for demo if googletrans fails (it can be flaky without key)
        return {
             "original_text": request.text,
             "translated_text": f"[Mock Translation to {request.target_lang}]: {request.text}",
             "error": "Translation service unavailable"
        }

@app.post("/speech-to-text")
async def speech_to_text(file: UploadFile = File(...)):
    # Save temp file
    temp_filename = f"temp_{uuid.uuid4()}.wav"
    try:
        with open(temp_filename, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Process with SpeechRecognition
        with sr.AudioFile(temp_filename) as source:
            audio_data = recognizer.record(source)
            # Detect language automatically
            text = recognizer.recognize_google(audio_data) # Default is en-US, but it can auto-detect if configured or we iterate
            # Note: recognize_google doesn't auto-detect well without hints, 
            # but for this demo we will try default or maybe just 'en-IN'/'hi-IN' mixed?
            # Actually, let's stick to default for now, or user choice if we had it.
            # Ideally we'd use a model that supports multi-lang. Google Speech API does this but requires key.
            # Free version is limited.
            
            return {"transcribed_text": text}
            
    except sr.UnknownValueError:
        raise HTTPException(status_code=400, detail="Could not understand audio")
    except sr.RequestError as e:
        raise HTTPException(status_code=503, detail=f"Could not request results; {e}")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        if os.path.exists(temp_filename):
            os.remove(temp_filename)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
