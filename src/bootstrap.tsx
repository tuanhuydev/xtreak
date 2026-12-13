import { createRoot } from 'react-dom/client';

import App from './App';

async function start() {
  // Standalone dev only: `?mock` fakes the shell and the /xtreak API.
  if (
    process.env.NODE_ENV !== 'production' &&
    new URLSearchParams(window.location.search).has('mock')
  ) {
    await import('./dev/mockShell');
  }

  const container = document.getElementById('root');
  if (!container) throw new Error('Failed to find the root element');
  createRoot(container).render(<App />);
}

start();
