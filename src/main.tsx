import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import App from './App.tsx';
import { TokenEntry } from './components/TokenEntry.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<TokenEntry />} />
        <Route path="/:token" element={<App />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);