import React, { useState, useEffect, useRef } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  Platform,
  SafeAreaView,
  KeyboardAvoidingView,
  Animated,
  Easing
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import Voice, { SpeechResultsEvent, SpeechErrorEvent } from '@react-native-voice/voice';

// Our custom language context
import { useLanguage } from '@/context/LanguageContext';

// Extend window for Web Speech API types
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export default function HomeScreen() {
  const { t, language, setLanguage } = useLanguage();

  const [inputText, setInputText] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  
  // Ref for web speech API
  const recognitionRef = useRef<any>(null);

  // Pulse animation value
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Animation Loop
  useEffect(() => {
    if (isRecording) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          })
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
      pulseAnim.stopAnimation();
    }
  }, [isRecording]);

  // Handle Native Voice (@react-native-voice/voice)
  useEffect(() => {
    if (Platform.OS !== 'web') {
      // Native App Configuration
      Voice.onSpeechStart = () => setIsRecording(true);
      Voice.onSpeechEnd = () => setIsRecording(false);
      Voice.onSpeechError = (e: SpeechErrorEvent) => {
        setErrorMessage(e.error?.message || t('micError'));
        setIsRecording(false);
      };
      Voice.onSpeechResults = (e: SpeechResultsEvent) => {
        if (e.value && e.value.length > 0) {
          setInputText(prev => prev + (prev ? " " : "") + e.value![0]);
        }
      };

      return () => {
        Voice.destroy().then(Voice.removeAllListeners);
      };
    }
  }, []);

  // Handle Web Speech API
  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== "undefined") {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

      if (!SpeechRecognition) return; // Silent block for unsupported browsers

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event: any) => {
        let currentTranscript = "";
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        setInputText(currentTranscript);
      };

      recognition.onerror = (event: any) => {
        if (event.error === "not-allowed") {
          setErrorMessage(t('micDenied'));
        } else {
          setErrorMessage(`${t('micError')}: ${event.error}`);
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
  }, [t]);

  // Update language for Web recognition when it changes
  useEffect(() => {
    if (Platform.OS === 'web' && recognitionRef.current) {
      recognitionRef.current.lang = language;
    }
  }, [language]);

  const toggleRecording = async () => {
    setErrorMessage("");

    if (isRecording) {
      if (Platform.OS === 'web') {
        recognitionRef.current?.stop();
      } else {
        await Voice.stop();
      }
      setIsRecording(false);
      return;
    }

    try {
      if (Platform.OS === 'web') {
        if (!recognitionRef.current) {
          setErrorMessage(t('notSupported'));
          return;
        }
        if (typeof navigator !== 'undefined' && navigator.mediaDevices) {
           await navigator.mediaDevices.getUserMedia({ audio: true });
        }
        recognitionRef.current?.start();
        setIsRecording(true);
      } else {
        // Start native voice record, specifying the current language locale
        await Voice.start(language);
        setIsRecording(true);
      }
    } catch (err: any) {
      setErrorMessage(Platform.OS === 'web' ? t('micDenied') : err.message);
      setIsRecording(false);
    }
  };

  const handleSubmit = () => {
    if (!inputText.trim() && !isRecording) return;
    if (isRecording) {
      Platform.OS === 'web' ? recognitionRef.current?.stop() : Voice.stop();
      setIsRecording(false);
    }
    console.log("Submitted:", inputText);
    alert(`Submitted: ${inputText}`);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <View style={styles.card}>
          
          {/* Header & Language Toggle */}
          <View style={styles.headerRow}>
            <Text style={styles.title}>{t('civicAssistant')}</Text>
            <View style={styles.langToggle}>
              <TouchableOpacity 
                style={[styles.langBtn, language === 'en-IN' && styles.langBtnActive]}
                onPress={() => setLanguage('en-IN')}
              >
                <Text style={[styles.langText, language === 'en-IN' && styles.langTextActive]}>
                  {t('english')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.langBtn, language === 'hi-IN' && styles.langBtnActive]}
                onPress={() => setLanguage('hi-IN')}
              >
                <Text style={[styles.langText, language === 'hi-IN' && styles.langTextActive]}>
                  {t('hindi')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Main Content Area */}
          <View style={styles.mainContent}>
            
            {/* Suggestion Chips */}
            <View style={styles.suggestionsContainer}>
               <TouchableOpacity style={styles.chip} onPress={() => setInputText(t('findSchemes'))}>
                  <Text style={styles.chipText}>{t('findSchemes')}</Text>
               </TouchableOpacity>
               <TouchableOpacity style={styles.chip} onPress={() => setInputText(t('financialHelp'))}>
                  <Text style={styles.chipText}>{t('financialHelp')}</Text>
               </TouchableOpacity>
               <TouchableOpacity style={styles.chip} onPress={() => setInputText(t('scholarship'))}>
                  <Text style={styles.chipText}>{t('scholarship')}</Text>
               </TouchableOpacity>
            </View>

            {/* Enhanced Text Area */}
            <View style={styles.inputWrapper}>
              <TextInput
                style={styles.textArea}
                multiline
                numberOfLines={6}
                value={inputText}
                onChangeText={setInputText}
                placeholder={t('placeholder')}
                placeholderTextColor="#A0AEC0"
                textAlignVertical="top"
              />
              {!!errorMessage && (
                <Text style={styles.errorText}>{errorMessage}</Text>
              )}
            </View>

            {/* Microphone Button & Indicator */}
            <View style={styles.micContainer}>
              <View style={styles.micCircleWrapper}>
                {isRecording && (
                  <Animated.View style={[styles.micPulse, { transform: [{ scale: pulseAnim }] }]} />
                )}
                
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={[styles.micButton, isRecording && styles.micButtonRecording]}
                  onPress={toggleRecording}
                >
                  <MaterialCommunityIcons 
                    name={isRecording ? "stop" : "microphone"} 
                    size={40} 
                    color="white" 
                  />
                </TouchableOpacity>
              </View>
              <Text style={[styles.micStatusText, isRecording && styles.micStatusTextRecording]}>
                {isRecording ? t('listening') : t('tapToSpeak')}
              </Text>
            </View>
          </View>

          {/* Primary Action Button */}
          <TouchableOpacity 
            style={[styles.submitBtn, (!inputText.trim() && !isRecording) && styles.submitBtnDisabled]}
            disabled={!inputText.trim() && !isRecording}
            onPress={handleSubmit}
          >
            <Text style={styles.submitBtnText}>{t('getHelp')}</Text>
            <MaterialCommunityIcons name="send" size={20} color="white" />
          </TouchableOpacity>
          
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F7FAFC',
  },
  container: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 450,
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 4,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2D3748',
    flexShrink: 1,
  },
  langToggle: {
    flexDirection: 'row',
    backgroundColor: '#EDF2F7',
    borderRadius: 999,
    padding: 4,
    flexShrink: 0,
    marginLeft: 8,
  },
  langBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  langBtnActive: {
    backgroundColor: '#3182CE',
  },
  langText: {
    fontSize: 14,
    color: '#718096',
    fontWeight: '600',
  },
  langTextActive: {
    color: '#FFFFFF',
  },
  mainContent: {
    width: '100%',
    alignItems: 'center',
  },
  suggestionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  chip: {
    backgroundColor: '#EBF8FF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#BEE3F8',
    margin: 4,
  },
  chipText: {
    color: '#2B6CB0',
    fontSize: 14,
    fontWeight: '600',
  },
  inputWrapper: {
    width: '100%',
    marginBottom: 24,
  },
  textArea: {
    width: '100%',
    backgroundColor: '#F7FAFC',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderRadius: 16,
    padding: 16,
    fontSize: 18,
    color: '#2D3748',
    minHeight: 150,
  },
  errorText: {
    color: '#E53E3E',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
  },
  micContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  micCircleWrapper: {
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micPulse: {
    position: 'absolute',
    width: 90,
    height: 90,
    backgroundColor: '#FC8181',
    borderRadius: 45,
    opacity: 0.6,
  },
  micButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#3182CE',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#3182CE',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  micButtonRecording: {
    backgroundColor: '#E53E3E',
    shadowColor: '#E53E3E',
    borderWidth: 4,
    borderColor: '#FED7D7',
  },
  micStatusText: {
    marginTop: 12,
    fontSize: 15,
    fontWeight: '600',
    color: '#A0AEC0',
  },
  micStatusTextRecording: {
    color: '#E53E3E',
  },
  submitBtn: {
    flexDirection: 'row',
    backgroundColor: '#1A202C',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  submitBtnDisabled: {
    backgroundColor: '#CBD5E0',
    shadowOpacity: 0,
    elevation: 0,
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 8,
  },
});
