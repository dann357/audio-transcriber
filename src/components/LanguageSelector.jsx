import React from 'react';
import { Globe } from 'lucide-react';
import './LanguageSelector.css';

const LANGUAGES = [
  { code: 'es-ES', name: 'Español (España)' },
  { code: 'es-MX', name: 'Español (Latinoamérica)' },
  { code: 'en-US', name: 'English (US)' },
  { code: 'en-GB', name: 'English (UK)' },
  { code: 'fr-FR', name: 'Français' },
  { code: 'de-DE', name: 'Deutsch' },
  { code: 'it-IT', name: 'Italiano' },
  { code: 'pt-BR', name: 'Português (Brasil)' },
];

export const LanguageSelector = ({ currentLang, onChange }) => {
  return (
    <div className="language-selector glass-panel">
      <Globe size={18} className="lang-icon" />
      <select 
        value={currentLang}
        onChange={(e) => onChange(e.target.value)}
        className="lang-select"
      >
        {LANGUAGES.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.name}
          </option>
        ))}
      </select>
    </div>
  );
};
