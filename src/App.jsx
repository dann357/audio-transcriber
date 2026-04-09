import React, { useState, useEffect } from 'react';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { RecorderButton } from './components/RecorderButton';
import { TranscriptDisplay } from './components/TranscriptDisplay';
import { LanguageSelector } from './components/LanguageSelector';
import { SettingsModal } from './components/SettingsModal';
import { MedicalNoteView } from './components/MedicalNoteView';
import { generateMedicalNote } from './services/aiService';
import { Mic2, AlertTriangle, Settings, Wand2 } from 'lucide-react';
import './App.css';

function App() {
  const [language, setLanguage] = useState('es-ES');
  const [apiKey, setApiKey] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [generatedNote, setGeneratedNote] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [noteError, setNoteError] = useState('');
  
  const {
    isRecording,
    transcript,
    interimTranscript,
    startRecording,
    stopRecording,
    resetTranscript,
    isSupported,
    error
  } = useSpeechRecognition({ lang: language });

  // Load API Key on component mount
  useEffect(() => {
    const savedKey = localStorage.getItem('gemini_api_key');
    if (savedKey) setApiKey(savedKey);
  }, []);

  // Save API key
  const handleSaveApiKey = (key) => {
    setApiKey(key);
    localStorage.setItem('gemini_api_key', key);
  };

  const handleGenerateNote = async () => {
    const fullTranscript = (transcript + ' ' + interimTranscript).trim();
    if (!fullTranscript) return;

    if (!apiKey) {
      setIsSettingsOpen(true);
      return;
    }

    setIsGenerating(true);
    setNoteError('');
    setGeneratedNote('');

    try {
      const note = await generateMedicalNote(apiKey, fullTranscript);
      setGeneratedNote(note);
    } catch (err) {
      setNoteError(err.message || "Error al procesar la nota");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleClear = () => {
    resetTranscript();
    setGeneratedNote('');
    setNoteError('');
  };

  if (!isSupported) {
    return (
      <div className="container unsupported">
        <div className="glass-panel error-panel">
          <AlertTriangle size={48} color="var(--danger)" className="error-icon" />
          <h2>Navegador no soportado</h2>
          <p>Lo sentimos, tu navegador actual no soporta la Web Speech API.</p>
          <p>Te recomendamos utilizar <strong>Google Chrome</strong> o <strong>Safari</strong> para que el transcriptor funcione correctamente.</p>
        </div>
      </div>
    );
  }

  const hasContent = transcript.length > 0 || interimTranscript.length > 0;

  return (
    <div className="container">
      <header className="app-header">
        <div className="logo-container">
          <div className="logo-icon">
            <Mic2 size={32} color="white" />
          </div>
          <h1>DocAI Transcriptor</h1>
        </div>
        <p className="subtitle">Dictado coloquial a Notas Médicas SOAP (NOM-004) estructuradas por IA.</p>
        
        <button className="settings-btn" onClick={() => setIsSettingsOpen(true)}>
          <Settings size={20} /> Configurar API
        </button>
      </header>

      <main className="app-main">
        <div className="controls-section glass-panel">
          <LanguageSelector 
            currentLang={language} 
            onChange={setLanguage} 
          />
          
          <RecorderButton 
            isRecording={isRecording}
            onStart={startRecording}
            onStop={stopRecording}
          />
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <TranscriptDisplay 
          transcript={transcript}
          interimTranscript={interimTranscript}
          onClear={handleClear}
        />

        {hasContent && (
          <div className="generate-section">
            <button 
              className="generate-btn" 
              onClick={handleGenerateNote}
              disabled={isGenerating}
            >
              <Wand2 size={20} />
              {isGenerating ? 'Estructurando con IA...' : 'Generar Nota Médica (SOAP)'}
            </button>
            {noteError && <p className="generate-error">{noteError}</p>}
          </div>
        )}

        {(generatedNote || isGenerating) && (
          <MedicalNoteView note={generatedNote} isGenerating={isGenerating} />
        )}
      </main>

      <SettingsModal 
        open={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        apiKey={apiKey}
        setApiKey={handleSaveApiKey}
      />
    </div>
  );
}

export default App;
