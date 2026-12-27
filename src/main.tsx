import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import App from './App';
import { hydrateProgressStorage } from './storage';
import { hydrateThemeStorage } from './themes';
import './styles.css';

if ('serviceWorker' in navigator && !Capacitor.isNativePlatform()) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Ignore SW registration failure in dev/preview environments
    });
  });
}

async function bootstrap() {
  await Promise.all([hydrateProgressStorage(), hydrateThemeStorage()]);
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}

void bootstrap();
