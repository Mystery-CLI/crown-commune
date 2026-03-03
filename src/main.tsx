import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Run diagnostics in development mode
if (import.meta.env.DEV) {
  import('./utils/diagnostics').then(({ runDiagnostics }) => {
    runDiagnostics();
  });
}

createRoot(document.getElementById("root")!).render(<App />);
