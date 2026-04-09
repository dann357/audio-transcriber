import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { FileText, Copy, CheckCircle2 } from 'lucide-react';
import './MedicalNoteView.css';

export const MedicalNoteView = ({ note, isGenerating }) => {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    if (!note) return;
    navigator.clipboard.writeText(note).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  if (!note && !isGenerating) return null;

  return (
    <div className="medical-note-container glass-panel">
      <div className="note-header">
        <div className="note-title">
          <FileText size={20} className="icon-blue" />
          <h3>Nota SOAP Estructurada (NOM-004)</h3>
        </div>
        <button 
          className="action-btn" 
          onClick={handleCopy} 
          disabled={!note || isGenerating}
          title="Copiar al portapapeles"
        >
          {copied ? <CheckCircle2 size={18} color="var(--success)" /> : <Copy size={18} />}
        </button>
      </div>

      <div className="note-body">
        {isGenerating ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Estructurando nota médica con Inteligencia Artificial...</p>
            <p className="loading-tip">Analizando CIE-10 y NOM-004</p>
          </div>
        ) : (
          <div className="markdown-content">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {note}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
};
