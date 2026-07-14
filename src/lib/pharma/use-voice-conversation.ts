'use client';

/**
 * Voice Conversation Hook for AI Store Manager
 *
 * Uses browser's NATIVE Web Speech API (not z-ai SDK) because:
 * - Browser SpeechRecognition supports Urdu language (ur-PK)
 * - Browser SpeechSynthesis supports Urdu voices
 * - No Chinese language issues (z-ai TTS voices are Chinese)
 * - Works offline for TTS
 * - No API round-trip latency
 *
 * Flow:
 * 1. Owner taps mic → recording starts (SpeechRecognition with ur-PK)
 * 2. Owner speaks in Urdu/Roman Urdu → browser transcribes to text
 * 3. Text sent to Store Manager AI → AI responds with text (in Urdu/Roman Urdu)
 * 4. AI text response → browser SpeechSynthesis speaks it aloud (Urdu voice)
 */

import { useState, useRef, useCallback, useEffect } from 'react';

// TypeScript declarations for Web Speech API
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}
interface SpeechRecognitionResultList {
  length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}
interface SpeechRecognitionResult {
  length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
  isFinal: boolean;
}
interface SpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}
interface SpeechRecognitionErrorEvent extends Event {
  error: string;
}
interface SpeechRecognition extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start(): void;
  stop(): void;
  abort(): void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onend: () => void;
}
declare global {
  interface Window {
    SpeechRecognition?: new () => SpeechRecognition;
    webkitSpeechRecognition?: new () => SpeechRecognition;
  }
}

export function useVoiceConversation() {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState(false);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const transcriptRef = useRef<string>('');
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    // Check if browser supports Web Speech API
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    setIsSupported(!!SR && 'speechSynthesis' in window);
  }, []);

  // PERF: Clean up SpeechRecognition and SpeechSynthesis on unmount.
  // Without this, the microphone stays active and utterances keep firing
  // setState on an unmounted component — memory + privacy leak.
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch { /* ignore */ }
        recognitionRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  /**
   * Start recording from microphone using browser's SpeechRecognition
   * Language set to 'ur-PK' (Urdu Pakistan) — falls back to 'en-US' if unsupported
   */
  const startRecording = useCallback(async () => {
    setError(null);
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setError('Browser does not support voice recognition. Please use Chrome or Edge.');
      return;
    }

    try {
      const recognition = new SR();
      recognitionRef.current = recognition;
      transcriptRef.current = '';

      // Try Urdu first, fall back to English
      recognition.lang = 'ur-PK';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        const transcript = event.results[0]?.[0]?.transcript || '';
        transcriptRef.current = transcript;
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        if (event.error === 'no-speech') {
          setError('No speech detected. Please try again.');
        } else if (event.error === 'not-allowed') {
          setError('Microphone access denied. Please allow microphone permission.');
        } else {
          setError('Voice recognition error: ' + event.error);
        }
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
        setIsProcessing(false);
      };

      recognition.start();
      setIsRecording(true);
    } catch (err: any) {
      setError('Failed to start microphone: ' + err.message);
    }
  }, []);

  /**
   * Stop recording and return transcribed text
   */
  const stopRecording = useCallback(async (): Promise<string | null> => {
    const recognition = recognitionRef.current;
    if (!recognition) return null;

    setIsProcessing(true);

    // Stop recognition — onend will fire, transcriptRef will have the text
    recognition.stop();

    // Wait a bit for onend to complete
    await new Promise(resolve => setTimeout(resolve, 500));

    setIsProcessing(false);

    if (transcriptRef.current) {
      return transcriptRef.current;
    }

    // If no transcript, try English as fallback
    if (!transcriptRef.current) {
      setError('Speech not recognized. Try speaking more clearly.');
    }
    return null;
  }, []);

  /**
   * Speak text using browser's SpeechSynthesis API
   * Uses Urdu voice if available, falls back to English
   */
  const speak = useCallback(async (text: string) => {
    setError(null);

    if (!('speechSynthesis' in window)) {
      setError('Browser does not support text-to-speech.');
      return;
    }

    // Stop any existing speech
    window.speechSynthesis.cancel();

    setIsSpeaking(true);

    try {
      // Clean text for speech (remove markdown, emojis)
      const cleanText = text
        .replace(/```[\s\S]*?```/g, ' ')
        .replace(/[*#_`~|]/g, '')
        .replace(/\n{2,}/g, '. ')
        .replace(/\n/g, '. ')
        .trim();

      // Split into chunks if too long (browser TTS has issues with very long text)
      const chunks = cleanText.match(/[^.!?]+[.!?]+/g) || [cleanText];
      const maxChunkLength = 200;
      const finalChunks: string[] = [];
      for (const chunk of chunks) {
        if (chunk.length > maxChunkLength) {
          // Further split long chunks
          const words = chunk.split(' ');
          let current = '';
          for (const word of words) {
            if ((current + ' ' + word).length > maxChunkLength) {
              if (current) finalChunks.push(current.trim());
              current = word;
            } else {
              current += ' ' + word;
            }
          }
          if (current) finalChunks.push(current.trim());
        } else {
          finalChunks.push(chunk);
        }
      }

      // Get available voices and find Urdu or English voice
      const voices = window.speechSynthesis.getVoices();
      const urduVoice = voices.find(v => v.lang.startsWith('ur'));
      const englishVoice = voices.find(v => v.lang.startsWith('en') && v.name.includes('Google')) ||
                           voices.find(v => v.lang.startsWith('en'));
      const preferredVoice = urduVoice || englishVoice || voices[0];

      let chunkIndex = 0;
      const speakNextChunk = () => {
        if (chunkIndex >= finalChunks.length) {
          setIsSpeaking(false);
          return;
        }

        const utterance = new SpeechSynthesisUtterance(finalChunks[chunkIndex]);
        utteranceRef.current = utterance;

        if (preferredVoice) utterance.voice = preferredVoice;
        utterance.lang = urduVoice ? 'ur-PK' : 'en-US';
        utterance.rate = 0.95;  // Slightly slower for clarity
        utterance.pitch = 1.0;
        utterance.volume = 1.0;

        utterance.onend = () => {
          chunkIndex++;
          speakNextChunk();
        };

        utterance.onerror = () => {
          setIsSpeaking(false);
        };

        window.speechSynthesis.speak(utterance);
      };

      speakNextChunk();
    } catch (err: any) {
      setIsSpeaking(false);
      setError('Voice playback failed: ' + err.message);
    }
  }, []);

  /**
   * Stop speaking
   */
  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  return {
    isRecording,
    isProcessing,
    isSpeaking,
    error,
    isSupported,
    startRecording,
    stopRecording,
    speak,
    stopSpeaking,
    clearError: () => setError(null),
  };
}
