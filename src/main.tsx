import './i18n';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import ErrorBoundary from './components/ErrorBoundary';
import StickerDefs from './components/StickerDefs';
import './styles/index.css';

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);
root.render(
  <React.StrictMode>
    <StickerDefs />
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);

document.getElementById('app-loading')?.remove();
