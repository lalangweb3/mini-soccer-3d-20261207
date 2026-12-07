import { Game } from './game.js';

const container = document.getElementById('app');
try {
  window.__miniSoccer = new Game(container);
} catch (error) {
  console.error(error);
  container.innerHTML = `
    <div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;background:#050a12;color:#dbe9ff;font-family:system-ui,sans-serif;text-align:center">
      <div>
        <h1 style="font-size:22px;margin:0 0 8px">WebGL tidak tersedia</h1>
        <p style="margin:0;opacity:.7;font-size:14px">Mini Soccer butuh browser modern dengan WebGL2. Coba Chrome atau Edge terbaru.</p>
      </div>
    </div>`;
}
