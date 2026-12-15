import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/rozha-one/latin-400.css';
import '@fontsource/bungee/latin-400.css';
import '@fontsource/kalam/latin-400.css';
import '@fontsource/kalam/latin-700.css';
import '@fontsource/baloo-2/latin-400.css';
import '@fontsource/baloo-2/latin-600.css';
import '@fontsource/baloo-2/latin-700.css';
import './index.css';
import App from './App';

// Dev-only poster capture harness: `npm run dev`, then open /?capture=1
const Capture = import.meta.env.DEV ? lazy(() => import('./dev/CaptureHarness')) : null;
const capture = import.meta.env.DEV && new URLSearchParams(location.search).has('capture');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {capture && Capture ? (
      <Suspense fallback={null}>
        <Capture />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
);
