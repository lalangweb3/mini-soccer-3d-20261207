import { Game } from './game.js';
import { t, setLang } from './i18n.js';

try {
  const saved = JSON.parse(localStorage.getItem('minisoccer.settings') || '{}');
  if (saved.lang) setLang(saved.lang);
} catch {
  /* ignore corrupt settings */
}

const container = document.getElementById('app');
const hideLoading = () => document.getElementById('loading')?.classList.add('done');
try {
  window.__miniSoccer = new Game(container);
  hideLoading();
} catch (error) {
  console.error(error);
  hideLoading();
  container.innerHTML = `
    <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;background:#050a12;color:#dbe9ff;font-family:system-ui,sans-serif;text-align:center">
      <div>
        <h1 style="font-size:22px;margin:0 0 8px">${t('webgl.title')}</h1>
        <p style="margin:0;opacity:.7;font-size:14px">${t('webgl.text')}</p>
      </div>
    </div>`;
}
