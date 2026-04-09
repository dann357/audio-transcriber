import { useState, useEffect, useCallback } from 'react';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export const useSpeechRecognition = (options = {}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [error, setError] = useState(null);
  const [recognition, setRecognition] = useState(null);

  useEffect(() => {
    if (!SpeechRecognition) {
      setError('Tu navegador no soporta el reconocimiento de voz. Te recomendamos usar Chrome o Safari.');
      return;
    }
    
    const recog = new SpeechRecognition();
    recog.continuous = true;
    recog.interimResults = true;
    recog.lang = options.lang || 'es-ES';

    recog.onresult = (event) => {
      let finalStr = '';
      let interimStr = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalStr += event.results[i][0].transcript;
        } else {
          interimStr += event.results[i][0].transcript;
        }
      }
      
      if (finalStr) {
        setTranscript((prev) => {
          // Evitar espacios dobles al concatenar
          const current = prev.trim();
          const next = finalStr.trim();
          return current ? `${current} ${next}` : next;
        });
      }
      
      setInterimTranscript(interimStr);
    };

    recog.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      if (event.error !== 'no-speech') {
        setError(`Error de reconocimiento: ${event.error}`);
        setIsRecording(false);
      }
    };

    recog.onend = () => {
      // Si la grabación debería seguir activa y se detuvo sola, la reiniciamos
      setIsRecording((prev) => {
        if (prev) {
          try {
            recog.start();
            return true;
          } catch(e) {
            return false;
          }
        }
        return false;
      });
    };

    setRecognition(recog);

    return () => {
      recog.stop();
    };
  }, [options.lang]);

  const startRecording = useCallback(() => {
    if (recognition && !isRecording) {
      setError(null);
      try {
        recognition.start();
        setIsRecording(true);
      } catch (err) {
        console.error(err);
      }
    }
  }, [recognition, isRecording]);

  const stopRecording = useCallback(() => {
    if (recognition && isRecording) {
      setIsRecording(false);
      recognition.stop();
    }
  }, [recognition, isRecording]);
  
  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
  }, []);

  return {
    isRecording,
    transcript,
    interimTranscript,
    startRecording,
    stopRecording,
    resetTranscript,
    error,
    isSupported: !!SpeechRecognition
  };
};
