import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from '@/components';
import { GumixProvider } from '@/context/GumixContext';
import { storage } from '@wxt-dev/storage';
import '@/styles/global.css';
/**
 * Popup Entry Point - Extension popup UI initialization
 * @author AzanoRivers | Claude Sonnet 4.5
 */

// Load theme from storage before mounting React
const initTheme = async () => {
  const savedTheme = await storage.getItem<string>('local:userTheme');
  const theme = savedTheme || 'dark';
  if (theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
};

initTheme().then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <GumixProvider>
        <App />
      </GumixProvider>
    </React.StrictMode>,
  );
});
