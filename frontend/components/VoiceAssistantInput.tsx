"use client";

import React, { useState, useEffect, useRef } from "react";

// SpeechRecognition Types
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

interface VoiceAssistantInputProps {
  onSubmit?: (text: string) => void;
}

const SUGGESTIONS = [
  "Find schemes for me",
  "I need financial help",
  "Scholarship options",
];

export default function VoiceAssistantInput({ onSubmit }: VoiceAssistantInputProps) {
  const [inputText, setInputText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [language, setLanguage] = useState<"en-IN" | "hi-IN">("en-IN");
  const [errorMessage, setErrorMessage] = useState("");
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

      if (!SpeechRecognition) {
        setErrorMessage(
          "Voice input is not supported in this browser. Please type your request."
        );
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event: any) => {
        let finalTranscript = "";
        let interimTranscript = "";

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const transcript = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalTranscript += transcript + " ";
          } else {
            interimTranscript += transcript;
          }
        }

        setInputText((prev) => {
          // If we want continuous dictation, we append final words.
          // For simplicity, we just replace the whole text field while speaking.
          // Here, we combine previous text if needed, or simply overwrite.
          // Because users might type and then speak, appending is safer.
          // However, using `interimTranscript` requires replacing the current phrase. 
          // Let's keep it simple: overwrite the entire input for exactly what was said this session.
          // But to be robust if they resume speaking, we should append.
          const newText = prev + finalTranscript + interimTranscript;
          // Clean up to prevent duplicating text in React state due to `continuous = true`.
          // A better approach for continuous updating the input field natively:
          let completeCurrentTranscript = "";
          for(let j = 0; j < event.results.length; j++) {
             completeCurrentTranscript += event.results[j][0].transcript;
          }
          return completeCurrentTranscript;
        });
      };

      recognition.onerror = (event: any) => {
        if (event.error === "not-allowed") {
          setErrorMessage("Microphone permission denied. Please allow it or type.");
        } else {
          setErrorMessage(`Speech recognition error: ${event.error}`);
        }
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  // Update language when it changes
  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = language;
    }
  }, [language]);

  const toggleRecording = async () => {
    setErrorMessage("");

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    try {
      // Explicitly request mic permission first
      await navigator.mediaDevices.getUserMedia({ audio: true });
      recognitionRef.current?.start();
      setIsRecording(true);
    } catch (err) {
      setErrorMessage("Could not access microphone.");
      setIsRecording(false);
    }
  };

  const handleSubmit = () => {
    if (!inputText.trim()) return;
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    }
    if (onSubmit) {
      onSubmit(inputText);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-4 bg-white min-h-[500px] flex flex-col items-center justify-between rounded-2xl shadow-lg border border-gray-100 font-sans">
      {/* Header & Language Toggle */}
      <div className="w-full flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">Civic Assistant</h2>
        <div className="flex bg-gray-100 rounded-full p-1">
          <button
            onClick={() => setLanguage("en-IN")}
            className={`px-3 py-1 text-sm rounded-full transition-colors ${
              language === "en-IN"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            English
          </button>
          <button
            onClick={() => setLanguage("hi-IN")}
            className={`px-3 py-1 text-sm rounded-full transition-colors ${
              language === "hi-IN"
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            हिंदी
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="w-full flex flex-col items-center flex-1 space-y-8">
        {/* Suggestion Chips */}
        <div className="w-full flex flex-wrap gap-2 justify-center mb-2">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              onClick={() => setInputText(suggestion)}
              className="bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-sm font-medium border border-blue-100 hover:bg-blue-100 hover:border-blue-200 transition-all active:scale-95 text-center"
            >
              {suggestion}
            </button>
          ))}
        </div>

        {/* Text Area */}
        <div className="w-full relative">
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Describe your situation (e.g., I am a student looking for scholarship)"
            className="w-full h-40 p-5 bg-gray-50 border-2 rounded-2xl text-lg text-gray-800 leading-relaxed resize-none focus:outline-none focus:ring-4 focus:ring-blue-100 focus:border-blue-400 transition-all placeholder:text-gray-400 shadow-inner"
          />
          {errorMessage && (
            <p className="text-red-500 text-sm mt-2 text-center break-words absolute -bottom-6 w-full">
              {errorMessage}
            </p>
          )}
        </div>

        {/* Microphone Button */}
        <div className="flex flex-col items-center justify-center mt-4">
          <div className="relative">
            {/* Animated Pulse Ring */}
            {isRecording && (
              <div className="absolute inset-0 bg-red-400 rounded-full animate-ping opacity-75 ring-8 ring-red-200" />
            )}
            
            <button
              onClick={toggleRecording}
              className={`relative z-10 w-20 h-20 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 transform active:scale-90 ${
                isRecording
                  ? "bg-red-500 hover:bg-red-600 outline outline-4 outline-red-200 outline-offset-4"
                  : "bg-blue-600 hover:bg-blue-700 hover:shadow-2xl"
              }`}
            >
              {isRecording ? (
                // Stop/Recording Icon
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="animate-pulse"
                >
                  <rect x="6" y="6" width="12" height="12" rx="2" ry="2" fill="white" />
                </svg>
              ) : (
                // Mic Icon
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="36"
                  height="36"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" x2="12" y1="19" y2="22" />
                </svg>
              )}
            </button>
          </div>
          <span className={`mt-4 text-sm font-semibold transition-colors ${isRecording ? "text-red-500 animate-pulse" : "text-gray-500"}`}>
            {isRecording ? "Listening... Tap to stop" : "Tap to speak"}
          </span>
        </div>
      </div>

      {/* Primary Action Button */}
      <div className="w-full mt-8">
        <button
          onClick={handleSubmit}
          disabled={!inputText.trim() && !isRecording}
          className="w-full bg-black text-white py-4 rounded-xl text-lg font-bold shadow-lg hover:bg-gray-800 transition-all hover:-translate-y-1 active:translate-y-0 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed disabled:transform-none disabled:shadow-none flex items-center justify-center gap-2"
        >
          <span>Get Help</span>
          {/* Send Arrow Icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m22 2-7 20-4-9-9-4Z" />
            <path d="M22 2 11 13" />
          </svg>
        </button>
      </div>
    </div>
  );
}
