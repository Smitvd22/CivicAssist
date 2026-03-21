import React, { createContext, useContext, useState } from 'react';

type LanguageType = 'en-IN' | 'hi-IN';

interface LanguageContextProps {
  language: LanguageType;
  setLanguage: (lang: LanguageType) => void;
  t: (key: string) => string;
}

const translations: Record<LanguageType, Record<string, string>> = {
  'en-IN': {
    "civicAssistant": "Civic Assistant",
    "english": "English",
    "hindi": "हिंदी",
    "findSchemes": "Find schemes for me",
    "financialHelp": "I need financial help",
    "scholarship": "Scholarship options",
    "placeholder": "Describe your situation (e.g., I am a student looking for scholarship)",
    "listening": "Listening... Tap to stop",
    "tapToSpeak": "Tap to speak",
    "getHelp": "Get Help",
    "micDenied": "Microphone permission denied. Please allow it or type.",
    "micError": "Speech recognition error",
    "notSupported": "Voice input is not supported. Please type.",
    "homeTab": "Home",
    "exploreTab": "Explore"
  },
  'hi-IN': {
    "civicAssistant": "नागरिक सहायक (Civic Assistant)",
    "english": "English",
    "hindi": "हिंदी",
    "findSchemes": "मेरे लिए योजनाएं खोजें",
    "financialHelp": "मुझे आर्थिक मदद चाहिए",
    "scholarship": "छात्रवृत्ति विकल्प",
    "placeholder": "अपनी स्थिति का वर्णन करें (जैसे, मैं छात्रवृत्ति की तलाश में एक छात्र हूँ)",
    "listening": "सुन रहा हूँ... रोकने के लिए टैप करें",
    "tapToSpeak": "बोलने के लिए टैप करें",
    "getHelp": "मदद प्राप्त करें",
    "micDenied": "माइक्रोफ़ोन की अनुमति नहीं है। कृपया इसे अनुमति दें या टाइप करें।",
    "micError": "आवाज़ पहचानने में त्रुटि",
    "notSupported": "वॉइस इनपुट समर्थित नहीं है। कृपया टाइप करें।",
    "homeTab": "होम",
    "exploreTab": "खोजें"
  }
};

const LanguageContext = createContext<LanguageContextProps>({
  language: 'en-IN',
  setLanguage: () => {},
  t: (key: string) => key,
});

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguage] = useState<LanguageType>('en-IN');

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
