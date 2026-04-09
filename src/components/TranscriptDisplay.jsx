import React, { useRef, useEffect, useState } from 'react';
import { Copy, Trash2, CheckCircle2 } from 'lucide-react';
import './TranscriptDisplay.css';

export const TranscriptDisplay = ({ transcript, interimTranscript, onClear }) => {
  const [copied, setCopied] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [transcript, interimTranscript]);

  const handleCopy = () => {
    const fullText = (transcript + ' ' + interimTranscript).trim();
    if (!fullText) return;
    
    navigator.clipboard.writeText(fullText).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const hasContent = transcript.length > 0 || interimTranscript.length > 0;

  return (
    <div className="transcript-container glass-panel">
      <div className="transcript-header">
        <h3>Texto Transcrito</h3>
        <div className="transcript-actions">
          <button 
            className="action-btn" 
            onClick={handleCopy} 
            disabled={!hasContent}
            title="Copiar texto"
          >
            {copied ? <CheckCircle2 size={18} color="var(--success)" /> : <Copy size={18} />}
          </button>
          <button 
            className="action-btn danger-btn" 
            onClick={onClear}
            disabled={!hasContent}
            title="Borrar todo"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
      
      <div className="transcript-content" ref={containerRef}>
        {!hasContent && (
          <div className="empty-state">
            Tu transcripción aparecerá aquí...
          </div>
        )}
        <p className="final-text">
          {transcript}
          <span className="interim-text">{interimTranscript}</span>
        </p>
      </div>
    </div>
  );
};
