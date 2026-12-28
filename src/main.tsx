import '@fontsource/syne/800.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/atkinson-hyperlegible/400.css';
import '@fontsource/atkinson-hyperlegible/700.css';
import './ui/styles/base.css';
import './lenses/harmony.css';
import './lenses/frequency.css';
import './lenses/witnesses.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
