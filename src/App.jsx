import React, { useState } from 'react';
import axios from 'axios';
import { Mic, Globe, ArrowRight, Play, Copy, RotateCcw, Volume2, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_URL = '/api';

function App() {
    const [inputText, setInputText] = useState('');
    const [outputText, setOutputText] = useState('');
    const [detectedLang, setDetectedLang] = useState(null);
    const [targetLang, setTargetLang] = useState('hi');
    const [isLoading, setIsLoading] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [mediaRecorder, setMediaRecorder] = useState(null);

    const handleTranslate = async () => {
        if (!inputText.trim()) return;
        setIsLoading(true);
        try {
            const detectRes = await axios.post(`${API_URL}/detect`, { text: inputText });
            setDetectedLang(detectRes.data);

            const translateRes = await axios.post(`${API_URL}/translate`, {
                text: inputText,
                target_lang: targetLang
            });
            setOutputText(translateRes.data.translated_text);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSpeak = () => {
        if (!outputText) return;
        const utterance = new SpeechSynthesisUtterance(outputText);
        utterance.lang = targetLang === 'hi' ? 'hi-IN' : 'en-US';
        window.speechSynthesis.speak(utterance);
    };

    const startRecording = () => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognition = new SpeechRecognition();
            recognition.lang = 'en-US'; // Default to English, can be made dynamic
            recognition.interimResults = false;
            recognition.maxAlternatives = 1;

            recognition.onstart = () => {
                setIsRecording(true);
            };

            recognition.onend = () => {
                setIsRecording(false);
            };

            recognition.onresult = (event) => {
                const transcript = event.results[0][0].transcript;
                setInputText(prev => prev ? prev + ' ' + transcript : transcript);
            };

            recognition.onerror = (event) => {
                console.error("Speech recognition error", event.error);
                setIsRecording(false);
            };

            recognition.start();
            setMediaRecorder(recognition); // Store instance to stop if needed (though onend handles it)
        } else {
            alert("Your browser does not support speech recognition.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorder && mediaRecorder.abort) {
            mediaRecorder.abort();
        }
        setIsRecording(false);
        setMediaRecorder(null);
    };

    const toggleRecording = () => {
        if (isRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    return (
        <div className="min-h-screen bg-neutral-950 text-gray-100 p-4 md:p-8 flex flex-col items-center justify-center font-sans">

            {/* Header */}
            <div className="text-center mb-10">
                <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-gray-100 to-gray-400">
                    Language Detector & Translator
                </h1>
            </div>

            {/* Main Container */}
            <div className="w-full max-w-5xl grid md:grid-cols-2 gap-6">

                {/* Input Card */}
                <div className="bg-neutral-900/50 border border-white/10 rounded-2xl p-6 relative group focus-within:border-white/20 transition-all">
                    <div className="flex justify-between items-center mb-4">
                        <span className="text-xs font-medium tracking-wider text-gray-500 uppercase">Input Text</span>
                        {detectedLang && (
                            <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded border border-emerald-500/20">
                                Detected: {detectedLang.language}
                            </span>
                        )}
                    </div>

                    <textarea
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Type here or use the microphone..."
                        className="w-full h-64 bg-transparent border-none resize-none focus:ring-0 text-lg placeholder:text-neutral-700"
                    />

                    <button
                        onClick={toggleRecording}
                        className={`absolute bottom-6 right-6 p-4 rounded-full transition-all duration-200 ${isRecording
                            ? 'bg-red-500 hover:bg-red-600 shadow-[0_0_20px_rgba(239,68,68,0.4)] animate-pulse'
                            : 'bg-neutral-800 hover:bg-neutral-700 text-white'
                            }`}
                    >
                        {isRecording ? <div className="w-6 h-6 bg-white rounded-sm" /> : <Mic className="w-6 h-6" />}
                    </button>
                </div>

                {/* Output Card */}
                <div className="bg-neutral-900/50 border border-white/10 rounded-2xl p-6 flex flex-col">
                    <div className="flex justify-between items-center mb-4">
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-medium tracking-wider text-gray-500 uppercase">Translation</span>
                            <button
                                onClick={handleSpeak}
                                className="text-gray-400 hover:text-emerald-400 transition-colors p-1 rounded-full hover:bg-white/5"
                                title="Listen to Translation"
                            >
                                <Volume2 className="w-4 h-4" />
                            </button>
                        </div>
                        <div className="flex gap-1 bg-neutral-800 rounded-lg p-1">
                            <button
                                onClick={() => setTargetLang('hi')}
                                className={`px-3 py-1 rounded text-xs font-medium transition-all ${targetLang === 'hi' ? 'bg-white text-black' : 'text-gray-400 hover:text-white'}`}
                            >
                                Hindi
                            </button>
                            <button
                                onClick={() => setTargetLang('en')}
                                className={`px-3 py-1 rounded text-xs font-medium transition-all ${targetLang === 'en' ? 'bg-white text-black' : 'text-gray-400 hover:text-white'}`}
                            >
                                English
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 text-lg text-gray-300">
                        {isLoading && !inputText ? (
                            <div className="h-full flex items-center justify-center text-gray-600 gap-2">
                                <Loader2 className="animate-spin" /> Translating...
                            </div>
                        ) : (
                            outputText
                        )}
                    </div>
                </div>
            </div>

            {/* Action Button */}
            <div className="mt-8">
                <button
                    onClick={handleTranslate}
                    disabled={isLoading || !inputText}
                    className="bg-white text-black hover:bg-gray-200 px-8 py-3 rounded-full font-semibold text-lg flex items-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-white/5"
                >
                    {isLoading ? 'Translating...' : (
                        <>Translate Now <ArrowRight className="w-5 h-5" /></>
                    )}
                </button>
            </div>

        </div>
    );
}

export default App;
