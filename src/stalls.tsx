import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/globals.css';
import { StallsPage } from './StallsPage';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StallsPage />
  </StrictMode>,
);
