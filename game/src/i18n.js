// Single translation table for Mini Soccer 3D.
// ALL UI strings go through here — never hardcode UI text in two places.
// Language: 'id' (default) or 'en'. Persisted in localStorage via game settings.

export const LANGS = ['id', 'en'];

export const STRINGS = {
  // Menu
  'menu.subtitle': {
    id: 'Lapangan kecil. Tempo tinggi. Bawa Metro FC menang malam ini.',
    en: 'Small pitch. High tempo. Lead Metro FC to victory tonight.',
  },
  'menu.you': { id: 'KAMU', en: 'YOU' },
  'menu.duration': { id: 'Durasi', en: 'Duration' },
  'menu.dur1': { id: '1 mnt', en: '1 min' },
  'menu.dur2': { id: '2 mnt', en: '2 min' },
  'menu.dur3': { id: '3 mnt', en: '3 min' },
  'menu.lang': { id: 'Bahasa', en: 'Language' },
  'menu.touchOn': { id: 'Kontrol sentuh: ON', en: 'Touch controls: ON' },
  'menu.touchOff': { id: 'Kontrol sentuh: OFF', en: 'Touch controls: OFF' },
  'menu.controlStick': { id: 'Kontrol: Joystick', en: 'Control: Joystick' },
  'menu.controlDpad': { id: 'Kontrol: D-pad', en: 'Control: D-pad' },
  'menu.soundOn': { id: 'Suara: ON', en: 'Sound: ON' },
  'menu.soundOff': { id: 'Suara: OFF', en: 'Sound: OFF' },
  'menu.musicOn': { id: 'Musik: ON', en: 'Music: ON' },
  'menu.musicOff': { id: 'Musik: OFF', en: 'Music: OFF' },
  'menu.play': { id: 'MULAI PERTANDINGAN', en: 'START MATCH' },
  'menu.hintMove': { id: 'gerak', en: 'move' },
  'menu.hintPass': { id: 'pass', en: 'pass' },
  'menu.hintShoot': { id: 'tembak (tahan)', en: 'shoot (hold)' },
  'menu.hintPause': { id: 'jeda', en: 'pause' },
  // HUD
  'hud.league': { id: 'MINI LEAGUE', en: 'MINI LEAGUE' },
  'hud.shots': { id: 'Tembakan', en: 'Shots' },
  // Pause
  'pause.eyebrow': { id: 'PERTANDINGAN DIJEDA', en: 'MATCH PAUSED' },
  'pause.title': { id: 'JEDA', en: 'PAUSED' },
  'pause.text': {
    id: 'Waktu berhenti. Ambil napas, lalu lanjutkan.',
    en: 'Time is stopped. Take a breath, then carry on.',
  },
  'pause.resume': { id: 'LANJUTKAN', en: 'RESUME' },
  'pause.restart': { id: 'ULANG PERTANDINGAN', en: 'RESTART MATCH' },
  'pause.menu': { id: 'KEMBALI KE MENU', en: 'BACK TO MENU' },
  'pause.hint': { id: 'untuk melanjutkan', en: 'to resume' },
  // End screen
  'end.eyebrow': { id: 'PELUIT AKHIR', en: 'FULL TIME' },
  'end.winHome': { id: 'METRO FC MENANG', en: 'METRO FC WIN' },
  'end.winAway': { id: 'AURORA UNITED MENANG', en: 'AURORA UNITED WIN' },
  'end.draw': { id: 'PERTANDINGAN SERI', en: 'DRAW' },
  'end.shots': { id: 'Tembakan', en: 'Shots' },
  'end.poss': { id: 'Penguasaan', en: 'Possession' },
  'end.again': { id: 'MAIN LAGI', en: 'PLAY AGAIN' },
  'end.menu': { id: 'MENU UTAMA', en: 'MAIN MENU' },
  // Goal / kick-off
  'goal.text': { id: 'GOL!', en: 'GOAL!' },
  'goal.replay': { id: 'TAYANGAN ULANG', en: 'REPLAY' },
  'kickoff.text': { id: 'KICK-OFF', en: 'KICK-OFF' },
  // Touch controls
  'touch.move': { id: 'GERAK', en: 'MOVE' },
  // Rotate prompt
  'rotate.title': { id: 'PUTAR PERANGKAT', en: 'ROTATE YOUR DEVICE' },
  'rotate.text': {
    id: 'Mini Soccer dimainkan dalam mode lanskap agar seluruh lapangan terlihat.',
    en: 'Mini Soccer is played in landscape so the whole pitch is visible.',
  },
  'rotate.btn': { id: 'Lanjutkan saja', en: 'Continue anyway' },
  // Aria labels
  'aria.sound': { id: 'Suara', en: 'Sound' },
  'aria.pause': { id: 'Jeda', en: 'Pause' },
  'aria.fullscreen': { id: 'Layar penuh', en: 'Fullscreen' },
  // Loading
  'loading.text': { id: 'Memuat stadion…', en: 'Loading the stadium…' },
  // WebGL fallback
  'webgl.title': { id: 'WebGL tidak tersedia', en: 'WebGL is not available' },
  'webgl.text': {
    id: 'Mini Soccer butuh browser modern dengan WebGL2. Coba Chrome atau Edge terbaru.',
    en: 'Mini Soccer needs a modern browser with WebGL2. Try the latest Chrome or Edge.',
  },
  // Player names
  'player.gk': { id: 'Kiper', en: 'Goalkeeper' },
};

let lang = 'id';

export function getLang() {
  return lang;
}

export function setLang(l) {
  lang = l === 'en' ? 'en' : 'id';
}

export function t(key) {
  const entry = STRINGS[key];
  if (!entry) return key;
  return entry[lang] ?? entry.id ?? key;
}
