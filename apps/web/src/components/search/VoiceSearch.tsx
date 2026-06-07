import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Mic, MicOff, X } from 'lucide-react';
import { Button } from '@electron-marketplace/ui';

interface VoiceSearchProps {
  onResult: (transcript: string) => void;
  onClose: () => void;
}

export function VoiceSearch({ onResult, onClose }: VoiceSearchProps) {
  const { t } = useTranslation();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setTranscript('La reconnaissance vocale n\'est pas supportée');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'fr-FR';
    recognition.interimResults = true;
    recognition.continuous = true;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const current = event.results[event.results.length - 1][0].transcript;
      setTranscript(current);
    };
    recognition.onerror = () => {
      setIsListening(false);
      setTranscript('Erreur de reconnaissance');
    };
    recognition.start();
    setIsListening(true);
    recognitionRef.current = recognition;

    return () => {
      recognition.stop();
    };
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  const confirmResult = () => {
    if (transcript) {
      onResult(transcript);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border bg-card p-8 shadow-lg text-center">
        <div className="mb-6">
          <div className={`mx-auto h-20 w-20 rounded-full flex items-center justify-center ${isListening ? 'bg-red-100 animate-pulse' : 'bg-muted'}`}>
            {isListening ? (
              <Mic className="h-8 w-8 text-red-500" />
            ) : (
              <MicOff className="h-8 w-8 text-muted-foreground" />
            )}
          </div>
        </div>
        <p className="mb-4 text-lg font-medium">
          {isListening ? 'Je vous écoute...' : transcript || 'Cliquez pour réactiver le micro'}
        </p>
        {transcript && (
          <p className="mb-6 rounded-md bg-muted p-3 text-sm italic">&quot;{transcript}&quot;</p>
        )}
        <div className="flex justify-center gap-3">
          {transcript && (
            <Button onClick={confirmResult}>
              Rechercher
            </Button>
          )}
          <Button variant="ghost" onClick={toggleListening}>
            {isListening ? 'Arrêter' : 'Réactiver'}
          </Button>
          <Button variant="outline" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
