import React from 'react';
import { Mic, Square } from 'lucide-react';
import './RecorderButton.css';

export const RecorderButton = ({ isRecording, onStart, onStop }) => {
  return (
    <div className="recorder-wrapper">
      <button 
        className={`recorder-btn ${isRecording ? 'recording recording-pulse' : ''}`}
        onClick={isRecording ? onStop : onStart}
        aria-label={isRecording ? "Detener grabación" : "Iniciar grabación"}
      >
        {isRecording ? <Square fill="currentColor" size={32} /> : <Mic size={32} />}
      </button>
      <div className={`recorder-status ${isRecording ? 'active' : ''}`}>
        {isRecording ? 'Grabando... Pulsa para detener' : 'Pulsa el botón y comienza a hablar'}
      </div>
    </div>
  );
};
