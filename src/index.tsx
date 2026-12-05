import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App';

const container = document.getElementById('root') as HTMLElement;
// Si el HTML ya trae el DOM prerenderizado (fase prerender), hidratar; si no, crear.
if (container.hasChildNodes()) {
  hydrateRoot(container, <StrictMode><App /></StrictMode>);
} else {
  createRoot(container).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
}