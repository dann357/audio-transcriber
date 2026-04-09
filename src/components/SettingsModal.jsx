import React, { useState } from 'react';
import { Settings, X, KeySquare } from 'lucide-react';
import './SettingsModal.css';

export const SettingsModal = ({ open, onClose, apiKey, setApiKey }) => {
  const [inputValue, setInputValue] = useState(apiKey || '');

  if (!open) return null;

  const handleSave = () => {
    setApiKey(inputValue);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-panel">
        <div className="modal-header">
          <div className="modal-title">
            <Settings size={20} className="modal-icon" />
            <h3>Configuración de Inteligencia Artificial</h3>
          </div>
          <button className="icon-button close-btn" onClick={onClose} aria-label="Cerrar">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <p className="modal-description">
            Para generar notas clínicas automáticas, esta aplicación se conecta a <strong>Google Gemini API</strong>. 
            Tu llave se guardará exclusivamente en tu dispositivo local.
          </p>

          <div className="input-group">
            <label htmlFor="api-key">
              <KeySquare size={16} /> Gemini API Key
            </label>
            <input 
              id="api-key"
              type="password" 
              placeholder="Pega tu API Key de Google aqui..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="glass-input"
            />
          </div>
          <div className="helper-text">
            Puedes obtener una llave gratuita en <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer">Google AI Studio</a>.
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Cancelar</button>
          <button className="btn-primary" onClick={handleSave}>Guardar API Key</button>
        </div>
      </div>
    </div>
  );
};
