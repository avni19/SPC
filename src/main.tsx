import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerSW } from 'virtual:pwa-register';

registerSW({ immediate: true });

const root = document.getElementById('root')!;
try {
  createRoot(root).render(<App />);
} catch (e) {
  root.innerHTML = `<pre style="color:red;padding:24px;font-size:14px;white-space:pre-wrap">${e}</pre>`;
}
