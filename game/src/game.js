import * as THREE from 'three';
import { createArena, createPlayer, createBall, Confetti, BallTrail, GoalGlow, CrowdPhones, CrowdSpectators } from './builders.js';
import { Sfx } from './audio.js';
import { t, setLang } from './i18n.js';

const TEAMS = {
  home: { name: 'Metro FC', short: 'MFC', color: 0x2f7df6, attack: 1, goalX: 16 },
  away: { name: 'Aurora United', short: 'AUR', color: 0xe8433f, attack: -1, goalX: -16 },
};
const PITCH = { halfX: 16, halfZ: 10, goalHalf: 2.4, goalH: 2.2, ballR: 0.35 };
const FORMATION = [
  { x: -8.5, z: -4.6 },
  { x: -8.5, z: 4.6 },
  { x: -1.6, z: -3.4 },
  { x: -1.6, z: 3.4 },
];
const HOME_NAMES = ['Raka', 'Bima', 'Naufal', 'Adit'];
const AWAY_NAMES = ['Luca', 'Marco', 'Enzo', 'Davi'];
const DEFAULT_SETTINGS = {
  duration: 120,
  touch: typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches,
  control: 'stick',
  sound: true,
  music: true,
  lang: 'id',
};

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const damp = (a, b, lambda, dt) => a + (b - a) * (1 - Math.exp(-lambda * dt));
const dampAngle = (a, b, lambda, dt) => {
  const delta = ((((b - a + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) - Math.PI;
  return a + delta * (1 - Math.exp(-lambda * dt));
};
const fmtTime = (seconds) => {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

function loadSettings() {
  try {
    const raw = JSON.parse(localStorage.getItem('minisoccer.settings') || '{}');
    return { ...DEFAULT_SETTINGS, ...raw };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export class Game {
  constructor(container) {
    this.settings = loadSettings();
    if (!['id', 'en'].includes(this.settings.lang)) this.settings.lang = 'id';
    setLang(this.settings.lang);
    this.sfx = new Sfx();
    this.sfx.setMuted(!this.settings.sound);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.domElement.style.display = 'block';
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0x14293e, 60, 130);
    this.camera = new THREE.PerspectiveCamera(46, 1, 0.1, 220);
    this.camera.position.set(0, 13.5, 23.5);
    this.lookTarget = new THREE.Vector3(0, 0.5, 0);

    this.scene.add(createArena());
    this.scene.add(new THREE.HemisphereLight(0xbcd8ff, 0x21402c, 1.15));
    const sun = new THREE.DirectionalLight(0xfff1d6, 2.3);
    sun.position.set(14, 26, 12);
    this.scene.add(sun);
    const fill = new THREE.DirectionalLight(0x7fb6ff, 0.85);
    fill.position.set(-16, 16, -14);
    this.scene.add(fill);

    this.players = [];
    this.ballParts = createBall();
    this.ball = {
      mesh: this.ballParts.mesh,
      shadow: this.ballParts.shadow,
      pos: new THREE.Vector3(0, PITCH.ballR, 0),
      vel: new THREE.Vector3(),
      owner: null,
      lastTouch: null,
    };
    this.scene.add(this.ball.mesh, this.ball.shadow);
    this.confetti = new Confetti(this.scene);
    this.trail = new BallTrail(this.scene);
    this.goalGlow = new GoalGlow(this.scene);
    this.phones = new CrowdPhones(this.scene);
    this.crowd = new CrowdSpectators(this.scene); // seated 3D figures on every stand
    this.timeScale = 1;
    this.hitstop = 0;
    this.dpad = { x: 0, y: 0 };
    // Quality scaler (Stage 5): step down pixel ratio / particles /
    // render rate when FPS stays low; lowest level is sticky (a low-end
    // device stays low until reload — no mid-match stutter from scaling).
    this.quality = 2;
    this.fpsAvg = 0;
    this._fpsAcc = 0;
    this._fpsFrames = 0;
    this._fpsLast = 0;
    this._frameToggle = false;
    this._goodTime = 0;

    this.state = 'menu';
    this.score = { home: 0, away: 0 };
    this.stats = { home: { shots: 0, possession: 0 }, away: { shots: 0, possession: 0 } };
    this.aiPasses = 0;
    this.aiShots = 0;
    this.lastGoal = null;
    this.time = this.settings.duration;
    this.kickoffTimer = 0;
    this.goalTimer = 0;
    this.goalConceded = 'home';
    this.shake = 0;
    this.elapsed = 0;
    this.active = null;
    this.switchTimer = 0;
    this.chasers = { home: [], away: [] };
    this.keys = new Set();
    this.stick = { x: 0, y: 0, pointer: null };
    this.shootHeld = false;
    this.charge = 0;

    this.buildTeams();
    this.bindUI();
    this.applySettings();
    this.applyI18n();
    this.resize();
    window.addEventListener('resize', () => this.resize());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && (this.state === 'play' || this.state === 'kickoff')) this.pause();
    });

    this.showMenu();
    this.clock = new THREE.Clock();
    this.renderer.setAnimationLoop(() => this.frame());
  }

  makePlayer(team, isGK, variant, slot, x, z) {
    const parts = createPlayer(team, isGK, variant);
    this.scene.add(parts.group);
    const names = team === 'home' ? HOME_NAMES : AWAY_NAMES;
    const p = {
      team,
      isGK,
      slot,
      number: isGK ? '1' : ['7', '9', '10', '11'][(slot - 1) % 4],
      name: isGK ? t('player.gk') : names[(slot - 1) % names.length],
      mesh: parts.group,
      legs: parts.legs,
      arms: parts.arms,
      ring: parts.ring,
      pos: new THREE.Vector3(x, 0, z),
      base: new THREE.Vector3(x, 0, z),
      vel: new THREE.Vector3(),
      speed: isGK ? 7 : 6.9,
      kickTimer: 0,
      pickupCooldown: 0,
      stealTimer: 0,
      decision: 0,
      hold: 0,
      animPhase: Math.random() * 7,
      kickAnim: 0,
      bob: 0,
      jitter: Math.random() * 6,
    };
    p.mesh.position.copy(p.pos);
    p.mesh.rotation.y = TEAMS[team].attack > 0 ? Math.PI / 2 : -Math.PI / 2;
    return p;
  }

  buildTeams() {
    for (const team of ['home', 'away']) {
      const t = TEAMS[team];
      this.players.push(this.makePlayer(team, true, 0, 0, -15.2 * t.attack, 0));
      FORMATION.forEach((f, i) => {
        this.players.push(this.makePlayer(team, false, i + 1, i + 1, f.x * t.attack, f.z));
      });
    }
  }

  bindUI() {
    this.el = {
      menu: $('menu'),
      hud: $('hud'),
      pause: $('pause'),
      end: $('end'),
      clock: $('clock'),
      scoreHome: $('score-home'),
      scoreAway: $('score-away'),
      posHome: $('pos-home'),
      posAway: $('pos-away'),
      touchBtn: $('btn-touch'),
      controlBtn: $('btn-control'),
      soundBtn: $('btn-sound-menu'),
      musicBtn: $('btn-music'),
      hudSound: $('btn-sound-hud'),
      shootBtn: $('btn-shoot'),
      stick: $('stick'),
      knob: $('knob'),
      kickoff: $('kickoff'),
      goal: $('goal-banner'),
      goalText: $('goal-text'),
      goalSub: $('goal-sub'),
      endTitle: $('end-title'),
      endScore: $('end-score'),
      endSub: $('end-sub'),
      shotsLine: $('shots-line'),
      chargeBar: $('charge-bar'),
      chargeFill: $('charge-fill'),
    };

    for (const btn of document.querySelectorAll('.lang-btn[data-lang]')) {
      btn.addEventListener('click', () => {
        this.settings.lang = btn.dataset.lang;
        this.saveSettings();
        this.applyI18n();
        this.sfx.click();
      });
    }

    $('btn-play').addEventListener('click', () => {
      this.sfx.ensure();
      this.sfx.click();
      this.startMatch();
    });
    $('btn-again').addEventListener('click', () => {
      this.sfx.ensure();
      this.sfx.click();
      this.startMatch();
    });
    $('btn-end-menu').addEventListener('click', () => this.showMenu());
    $('btn-resume').addEventListener('click', () => this.resume());
    $('btn-restart').addEventListener('click', () => this.startMatch());
    $('btn-pause-menu').addEventListener('click', () => this.showMenu());
    $('btn-pause').addEventListener('click', () => this.pause());
    $('btn-fullscreen').addEventListener('click', () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    });
    $('btn-rotate').addEventListener('click', () => document.body.classList.add('rotate-ok'));

    for (const btn of document.querySelectorAll('.seg-btn[data-min]')) {
      btn.addEventListener('click', () => {
        this.settings.duration = Number(btn.dataset.min) * 60;
        this.saveSettings();
        this.applySettings();
        this.sfx.click();
      });
    }

    this.el.touchBtn.addEventListener('click', () => {
      this.settings.touch = !this.settings.touch;
      this.saveSettings();
      this.applySettings();
    });
    this.el.controlBtn.addEventListener('click', () => {
      this.settings.control = this.settings.control === 'dpad' ? 'stick' : 'dpad';
      this.saveSettings();
      this.applySettings();
      this.sfx.click();
    });
    const dpadBtns = { 'dpad-up': [0, 1], 'dpad-down': [0, -1], 'dpad-left': [-1, 0], 'dpad-right': [1, 0] };
    for (const [id, [dx, dy]] of Object.entries(dpadBtns)) {
      const btn = document.getElementById(id);
      btn.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        this.dpad.x = dx;
        this.dpad.y = dy;
      });
      const release = () => {
        this.dpad.x = 0;
        this.dpad.y = 0;
      };
      btn.addEventListener('pointerup', release);
      btn.addEventListener('pointercancel', release);
      btn.addEventListener('pointerleave', release);
    }
    this.el.soundBtn.addEventListener('click', () => this.toggleSound());
    this.el.musicBtn.addEventListener('click', () => this.toggleMusic());
    this.el.hudSound.addEventListener('click', () => this.toggleSound());

    const stick = this.el.stick;
    const knob = this.el.knob;
    const setKnob = (x, y) => {
      knob.style.transform = `translate(${x}px, ${y}px)`;
    };
    const updateStick = (event) => {
      const rect = stick.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = event.clientX - cx;
      let dy = event.clientY - cy;
      const max = rect.width * 0.34;
      const len = Math.hypot(dx, dy);
      if (len > max) {
        dx = (dx / len) * max;
        dy = (dy / len) * max;
      }
      this.stick.x = dx / max;
      this.stick.y = -dy / max;
      setKnob(dx, dy);
    };
    stick.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.stick.pointer = event.pointerId;
      stick.setPointerCapture(event.pointerId);
      updateStick(event);
    });
    stick.addEventListener('pointermove', (event) => {
      if (this.stick.pointer === event.pointerId) updateStick(event);
    });
    const releaseStick = (event) => {
      if (this.stick.pointer !== event.pointerId) return;
      this.stick.pointer = null;
      this.stick.x = 0;
      this.stick.y = 0;
      setKnob(0, 0);
    };
    stick.addEventListener('pointerup', releaseStick);
    stick.addEventListener('pointercancel', releaseStick);

    $('btn-pass').addEventListener('pointerdown', (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.tryPass();
    });
    this.el.shootBtn.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.beginCharge();
    });
    const releaseShoot = () => this.releaseShot();
    window.addEventListener('pointerup', releaseShoot);
    window.addEventListener('pointercancel', releaseShoot);

    window.addEventListener('keydown', (event) => {
      if (event.code === 'Space') event.preventDefault();
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) event.preventDefault();
      if (event.repeat) return;
      this.keys.add(event.code);
      if (event.code === 'KeyX') this.tryPass();
      if (event.code === 'Space') this.beginCharge();
      if (event.code === 'Escape' || event.code === 'KeyP') {
        if (this.state === 'paused') this.resume();
        else this.pause();
      }
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.code);
      if (event.code === 'Space') this.releaseShot();
    });
  }

  saveSettings() {
    localStorage.setItem('minisoccer.settings', JSON.stringify(this.settings));
  }

  applySettings() {
    document.body.classList.toggle('touch-on', !!this.settings.touch);
    document.body.classList.toggle('dpad-on', this.settings.control === 'dpad');
    for (const btn of document.querySelectorAll('.seg-btn[data-min]')) {
      btn.classList.toggle('active', Number(btn.dataset.min) * 60 === this.settings.duration);
    }
    for (const btn of document.querySelectorAll('.lang-btn[data-lang]')) {
      btn.classList.toggle('active', btn.dataset.lang === this.settings.lang);
    }
    this.el.touchBtn.textContent = this.settings.touch ? t('menu.touchOn') : t('menu.touchOff');
    this.el.controlBtn.textContent = this.settings.control === 'dpad' ? t('menu.controlDpad') : t('menu.controlStick');
    this.el.soundBtn.textContent = this.settings.sound ? t('menu.soundOn') : t('menu.soundOff');
    this.el.musicBtn.textContent = this.settings.music ? t('menu.musicOn') : t('menu.musicOff');
    this.el.hudSound.textContent = this.settings.sound ? '🔊' : '🔇';
    this.sfx.setMuted(!this.settings.sound);
  }

  // Apply the active language to every UI string, live, no reload.
  applyI18n() {
    setLang(this.settings.lang);
    document.documentElement.lang = this.settings.lang;
    for (const el of document.querySelectorAll('[data-i18n]')) {
      el.textContent = t(el.dataset.i18n);
    }
    for (const el of document.querySelectorAll('[data-i18n-aria]')) {
      el.setAttribute('aria-label', t(el.dataset.i18nAria));
    }
    for (const p of this.players) {
      if (p.isGK) p.name = t('player.gk');
    }
    this.applySettings();
    this.refreshGoalText();
    if (this.state === 'ended') this.refreshEndTexts();
    this.updateHUD();
  }

  refreshGoalText() {
    if (!this.lastGoal) return;
    const { team, scorerName } = this.lastGoal;
    this.el.goalText.textContent = t('goal.text');
    this.el.goalSub.textContent = `${TEAMS[team].name} · ${scorerName} · ${this.score.home} - ${this.score.away}`;
  }

  refreshEndTexts() {
    const h = this.score.home;
    const a = this.score.away;
    this.el.endTitle.textContent = h > a ? t('end.winHome') : a > h ? t('end.winAway') : t('end.draw');
    this.el.endTitle.className = h > a ? 'win-home' : a > h ? 'win-away' : 'draw';
    this.el.endScore.textContent = `${h} – ${a}`;
    const total = this.stats.home.possession + this.stats.away.possession || 1;
    const hp = Math.round((this.stats.home.possession / total) * 100);
    this.el.endSub.textContent = `${t('end.shots')} ${this.stats.home.shots} – ${this.stats.away.shots} · ${t('end.poss')} ${hp}% – ${100 - hp}%`;
  }

  toggleSound() {
    this.settings.sound = !this.settings.sound;
    if (this.settings.sound) this.sfx.ensure();
    this.saveSettings();
    this.applySettings();
    if (this.settings.sound) this.sfx.click();
  }

  toggleMusic() {
    this.settings.music = !this.settings.music;
    this.saveSettings();
    this.applySettings();
    if (
      this.settings.music &&
      this.settings.sound &&
      (this.state === 'play' || this.state === 'kickoff' || this.state === 'goal')
    ) {
      this.sfx.ensure();
      this.sfx.startBgm();
    } else {
      this.sfx.stopBgm();
    }
    if (this.settings.music) this.sfx.click();
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
  }

  // ---------- match flow ----------

  showMenu() {
    this.state = 'menu';
    this.shootHeld = false;
    this.charge = 0;
    this.sfx.stopBgm();
    this.sfx.stopCrowd();
    this.hideKickoff();
    this.el.goal.classList.remove('show');
    this.el.hud.classList.add('hidden');
    this.el.pause.classList.add('hidden');
    this.el.end.classList.add('hidden');
    this.el.menu.classList.remove('hidden');
    this.resetPositions();
    this.ball.owner = null;
    this.ball.pos.set(0, PITCH.ballR, 0);
    this.ball.vel.set(0, 0, 0);
    this.ball.mesh.position.copy(this.ball.pos);
    for (const p of this.players) p.ring.visible = false;
  }

  startMatch() {
    this.sfx.ensure();
    if (this.settings.sound && this.settings.music) this.sfx.startBgm();
    if (this.settings.sound) this.sfx.startCrowd();
    this.score = { home: 0, away: 0 };
    this.stats = { home: { shots: 0, possession: 0 }, away: { shots: 0, possession: 0 } };
    this.time = this.settings.duration;
    this.charge = 0;
    this.shootHeld = false;
    this.confetti.parts.length = 0;
    this.confetti.mesh.visible = false;
    this.el.menu.classList.add('hidden');
    this.el.end.classList.add('hidden');
    this.el.pause.classList.add('hidden');
    this.el.hud.classList.remove('hidden');
    this.updateScoreUI();
    this.updateHUD();
    this.kickoff(Math.random() < 0.5 ? 'home' : 'away');
  }

  pause() {
    if (this.state !== 'play' && this.state !== 'kickoff') return;
    this.prevState = this.state;
    this.state = 'paused';
    this.shootHeld = false;
    this.charge = 0;
    this.sfx.setBgmPaused(true);
    this.updateChargeUI();
    this.el.pause.classList.remove('hidden');
  }

  resume() {
    if (this.state !== 'paused') return;
    this.state = this.prevState || 'play';
    this.sfx.setBgmPaused(false);
    this.el.pause.classList.add('hidden');
  }

  endMatch() {
    this.state = 'ended';
    this.sfx.end();
    this.sfx.stopCrowd();
    this.sfx.stopBgm();
    this.ball.owner = null;
    this.refreshEndTexts();
    this.el.end.classList.remove('hidden');
    this.el.goal.classList.remove('show');
    try {
      localStorage.setItem('minisoccer.last', JSON.stringify({ home: this.score.home, away: this.score.away, time: Date.now() }));
    } catch {
      /* storage full or blocked */
    }
  }

  resetPositions() {
    for (const p of this.players) {
      p.pos.copy(p.base);
      p.vel.set(0, 0, 0);
      p.kickTimer = 0;
      p.pickupCooldown = 0;
      p.stealTimer = 0;
      p.decision = 0;
      p.hold = 0;
      p.kickAnim = 0;
      p.bob = 0;
      p.mesh.position.copy(p.pos);
      p.mesh.rotation.y = TEAMS[p.team].attack > 0 ? Math.PI / 2 : -Math.PI / 2;
      p.ring.visible = false;
    }
    this.ball.owner = null;
    this.ball.vel.set(0, 0, 0);
    this.ball.pos.set(0, PITCH.ballR, 0);
  }

  kickoff(team) {
    this.state = 'kickoff';
    this.kickoffTimer = 1.15;
    this.el.goal.classList.remove('show');
    this.goalConceded = team === 'home' ? 'away' : 'home';
    this.resetPositions();
    const t = TEAMS[team];
    const teamPlayers = this.players.filter((p) => p.team === team && !p.isGK);
    const kicker = teamPlayers.find((p) => p.slot === 3) || teamPlayers[0];
    kicker.pos.set(-t.attack * 0.55, 0, 0);
    kicker.mesh.position.copy(kicker.pos);
    kicker.mesh.rotation.y = t.attack > 0 ? Math.PI / 2 : -Math.PI / 2;
    const partner = teamPlayers.find((p) => p !== kicker);
    if (partner) {
      partner.pos.set(-t.attack * 1.4, 0, -3.2);
      partner.mesh.position.copy(partner.pos);
    }
    this.ball.pos.set(0, PITCH.ballR, 0);
    this.ball.vel.set(0, 0, 0);
    this.ball.owner = kicker;
    this.ball.lastTouch = kicker;
    this.setActive(team === 'home' ? kicker : this.nearestTeamPlayer('home'));
    this.showKickoff();
    this.sfx.whistle();
    this.updateScoreUI();
  }

  showKickoff() {
    this.el.kickoff.classList.add('show');
    clearTimeout(this._kickoffHide);
    this._kickoffHide = setTimeout(() => this.el.kickoff.classList.remove('show'), 1100);
  }

  hideKickoff() {
    clearTimeout(this._kickoffHide);
    this.el.kickoff.classList.remove('show');
  }

  // ---------- main loop ----------

  frame() {
    // FPS sampling on real time (drives the quality scaler).
    const now = performance.now();
    const realDt = (now - (this._fpsLast || now)) / 1000;
    this._fpsLast = now;
    this._fpsAcc += realDt;
    this._fpsFrames += 1;
    if (this._fpsAcc >= 2) {
      this.fpsAvg = this._fpsFrames / this._fpsAcc;
      this._fpsAcc = 0;
      this._fpsFrames = 0;
      this.updateQuality();
    }
    // Hitstop freezes the sim briefly; it decays in real time even when
    // the render is skipped at lowest quality.
    if (this.hitstop > 0) this.hitstop -= realDt;
    // 30 FPS render cap at lowest quality (low-end mobile).
    if (this.quality === 0) {
      this._frameToggle = !this._frameToggle;
      if (this._frameToggle) return;
    }
    const rawDt = Math.min(this.clock.getDelta(), 0.05);
    // Goal replay: brief slow-motion at the start of the goal moment.
    this.timeScale = this.state === 'goal' && this.goalTimer > 1.4 ? 0.35 : 1;
    let dt = rawDt * this.timeScale;
    if (this.hitstop > 0) dt = 0;
    if (this.state === 'play') {
      this.time = Math.max(0, this.time - dt);
      if (this.time <= 0) this.endMatch();
    }
    if (this.state === 'play' || this.state === 'kickoff' || this.state === 'goal') {
      this.simulate(dt);
    } else if (this.state === 'menu' || this.state === 'ended') {
      this.elapsed += dt;
      this.animateAll(dt);
      this.syncBallMesh(dt);
    }
    this.updateCamera(dt);
    this.confetti.update(dt);
    this.updateHUD();
    this.renderer.render(this.scene, this.camera);
  }

  // Quality scaler (Stage 5): step down when FPS stays low, recover
  // only from medium to high after sustained smooth frames; lowest
  // level never scales back up mid-match.
  updateQuality() {
    if (this.fpsAvg < 28 && this.quality > 0) {
      this.quality -= 1;
      this._goodTime = 0;
      this.applyQuality();
    } else if (this.fpsAvg > 52 && this.quality === 1) {
      this._goodTime += 2;
      if (this._goodTime >= 10) {
        this.quality = 2;
        this._goodTime = 0;
        this.applyQuality();
      }
    } else {
      this._goodTime = 0;
    }
  }

  applyQuality() {
    const pr = [1, 1.5, 2][this.quality];
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pr));
    this.confetti.maxCount = [60, 120, 180][this.quality];
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  simulate(dt) {
    this.elapsed += dt;
    this.computeChasers();
    for (const p of this.players) {
      p.kickTimer = Math.max(0, p.kickTimer - dt);
      p.pickupCooldown = Math.max(0, p.pickupCooldown - dt);
      p.decision = Math.max(0, p.decision - dt);
      p.saveCooldown = Math.max(0, (p.saveCooldown || 0) - dt);
      p.kickAnim = Math.max(0, p.kickAnim - dt);
      if (p === this.active && !p.isGK) this.controlPlayer(p, dt);
      else this.aiPlayer(p, dt);
    }
    for (const p of this.players) {
      p.pos.addScaledVector(p.vel, dt);
      p.pos.x = clamp(p.pos.x, -15.7, 15.7);
      p.pos.z = clamp(p.pos.z, -9.5, 9.5);
    }
    this.separatePlayers();
    this.updateBall(dt);
    this.updateActive(dt);
    if (this.state === 'play' && this.ball.owner) {
      this.stats[this.ball.owner.team].possession += dt;
    }
    if (this.state === 'goal') {
      this.goalTimer -= dt;
      if (this.goalTimer <= 0) this.kickoff(this.goalConceded);
    } else if (this.state === 'kickoff') {
      this.kickoffTimer -= dt;
      if (this.kickoffTimer <= 0) {
        this.state = 'play';
        this.hideKickoff();
      }
    }
    if (this.shootHeld && this.state === 'play') {
      this.charge = Math.min(1, this.charge + dt / 0.85);
    }
    this.updateChargeUI();
    this.animateAll(dt);
  }

  computeChasers() {
    for (const team of ['home', 'away']) {
      const list = this.players
        .filter((p) => p.team === team && !p.isGK)
        .sort((a, b) => a.pos.distanceToSquared(this.ball.pos) - b.pos.distanceToSquared(this.ball.pos));
      this.chasers[team] = list;
    }
  }

  // ---------- input ----------

  getMoveInput() {
    let x = 0;
    let z = 0;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) x -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) x += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) z -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) z += 1;
    if (Math.hypot(this.stick.x, this.stick.y) > 0.14) {
      x += this.stick.x;
      z -= this.stick.y;
    }
    if (this.settings.control === 'dpad') {
      x += this.dpad.x;
      z -= this.dpad.y;
    }
    const len = Math.hypot(x, z);
    if (len > 1) {
      x /= len;
      z /= len;
    }
    return { x, z };
  }

  controlPlayer(p, dt) {
    const input = this.getMoveInput();
    const len = Math.hypot(input.x, input.z);
    const dribbling = this.ball.owner === p;
    const speed = p.speed * (dribbling ? 0.9 : 1);
    const k = 1 - Math.exp(-12 * dt);
    p.vel.x += (input.x * speed - p.vel.x) * k;
    p.vel.z += (input.z * speed - p.vel.z) * k;
    if (len < 0.08) {
      const slow = Math.exp(-7 * dt);
      p.vel.x *= slow;
      p.vel.z *= slow;
    }
  }

  beginCharge() {
    if (this.state !== 'play') return;
    if (!this.active || this.ball.owner !== this.active) return;
    this.shootHeld = true;
    this.charge = 0;
  }

  releaseShot() {
    if (!this.shootHeld) return;
    this.shootHeld = false;
    const power = Math.max(0.22, this.charge);
    this.charge = 0;
    this.updateChargeUI();
    if (this.state !== 'play') return;
    const p = this.active;
    if (!p || this.ball.owner !== p) return;
    this.shoot(p, power);
  }

  tryPass() {
    if (this.state !== 'play') return;
    const p = this.active;
    if (!p || this.ball.owner !== p) return;
    const t = TEAMS[p.team];
    const target = this.findPassTarget(p);
    let dir;
    if (target) {
      dir = target.pos.clone().addScaledVector(target.vel, 0.12).sub(p.pos);
    } else {
      dir = new THREE.Vector3(t.attack, 0, 0);
    }
    dir.y = 0;
    let dist = dir.length();
    if (dist < 0.01) {
      dir.set(t.attack, 0, 0);
      dist = 1;
    }
    dir.normalize();
    const speed = clamp(10 + dist * 0.5, 12, 22);
    this.kickBall(p, dir, speed, 0.3);
    this.sfx.pass();
    if (target && target.team === 'home' && !target.isGK) this.setActive(target);
  }

  findPassTarget(p) {
    const t = TEAMS[p.team];
    const fx = Math.sin(p.mesh.rotation.y);
    const fz = Math.cos(p.mesh.rotation.y);
    let best = null;
    let bestScore = -Infinity;
    for (const q of this.players) {
      if (q.team !== p.team || q === p || q.isGK) continue;
      const dx = q.pos.x - p.pos.x;
      const dz = q.pos.z - p.pos.z;
      const d = Math.hypot(dx, dz);
      if (d < 1.5 || d > 20) continue;
      const align = (dx * fx + dz * fz) / d;
      const forward = (q.pos.x - p.pos.x) * t.attack;
      const score = align * 1.7 - d * 0.06 + forward * 0.06;
      if (score > bestScore) {
        bestScore = score;
        best = q;
      }
    }
    return best;
  }

  // ---------- AI ----------

  aiPlayer(p, dt) {
    if (p.isGK) {
      this.updateGK(p, dt);
      return;
    }
    const b = this.ball;
    const owner = b.owner;
    if (owner === p) {
      this.carry(p, dt);
      return;
    }
    if (owner && owner.team === p.team) {
      this.moveToward(p, this.supportSpot(p), dt, 0.95);
      return;
    }
    const chasers = this.chasers[p.team] || [];
    if (chasers[0] === p) {
      const chase = b.pos.clone().addScaledVector(b.vel, 0.2);
      this.moveToward(p, chase, dt, 1.06);
    } else if (!owner && chasers[1] === p) {
      this.moveToward(p, b.pos, dt, 1.0);
    } else {
      this.moveToward(p, this.defensiveSpot(p), dt, 0.92);
    }
  }

  carry(p, dt) {
    const t = TEAMS[p.team];
    const goal = new THREE.Vector3(t.goalX - t.attack * 0.5, 0, clamp(p.pos.z * 0.2, -1.3, 1.3));
    const dir = goal.clone().sub(p.pos);
    dir.y = 0;
    if (dir.lengthSq() > 0.001) dir.normalize();
    const near = this.nearestOpponent(p);
    if (near) {
      const d = near.pos.distanceTo(p.pos);
      if (d < 2.6) {
        const away = p.pos.clone().sub(near.pos);
        away.y = 0;
        if (away.lengthSq() > 0.001) {
          away.normalize();
          dir.addScaledVector(away, 1.2).normalize();
        }
      }
    }
    this.moveToward(p, p.pos.clone().addScaledVector(dir, 4), dt, 1.0);

    if (p.decision > 0) return;
    const goalDist = Math.abs(t.goalX - p.pos.x);
    const pressure = near ? near.pos.distanceTo(p.pos) : 99;
    const openMate = this.findOpenTeammate(p);
    // Shoot when close with a workable lane; occasionally from distance.
    // Strikers still shoot under moderate pressure — otherwise the AI
    // only ever passes and never threatens the goal.
    if (goalDist < 10.5 && pressure > 1.2 && Math.random() < 0.55) {
      this.shoot(p, 0.55 + Math.random() * 0.45);
      p.decision = 1.0;
      return;
    }
    if (goalDist < 13.5 && pressure > 3.5 && Math.random() < 0.18) {
      this.shoot(p, 0.7 + Math.random() * 0.3);
      p.decision = 1.0;
      return;
    }
    // Pass only when pressured (release the ball) or when a mate is open
    // and we are still deep — in the final third, dribble/shoot instead
    // of passing sideways forever.
    if (pressure < 2.2 && Math.random() < 0.5) {
      this.aiPass(p, openMate);
      p.decision = 0.8;
      return;
    }
    if (openMate && goalDist > 12 && Math.random() < 0.35) {
      this.aiPass(p, openMate);
      p.decision = 0.8;
      return;
    }
    p.decision = 0.25;
  }

  // Best teammate to pass to: clearly open (space) and moving forward.
  findOpenTeammate(p) {
    const t = TEAMS[p.team];
    let best = null;
    let bestScore = -Infinity;
    for (const q of this.players) {
      if (q.team !== p.team || q === p || q.isGK) continue;
      const d = q.pos.distanceTo(p.pos);
      if (d < 3 || d > 22) continue;
      const forward = (q.pos.x - p.pos.x) * t.attack;
      const space = this.openness(q);
      const score = space * 1.2 + forward * 0.3 - d * 0.1;
      if (space > 4.5 && score > bestScore) {
        bestScore = score;
        best = q;
      }
    }
    return best;
  }

  updateGK(p, dt) {
    const t = TEAMS[p.team];
    const ownX = -t.attack * 16;
    const b = this.ball;
    if (b.owner === p) {
      p.hold = (p.hold || 0) - dt;
      if (p.hold <= 0) this.gkClear(p);
      this.moveToward(p, new THREE.Vector3(ownX + t.attack * 0.7, 0, clamp(b.pos.z, -2, 2)), dt, 0.4);
      return;
    }
    // Dive: cut off a loose ball heading for our goal. A dive is fast,
    // so it triggers for any shot in flight — the keeper reads the
    // trajectory, not just the distance.
    if (!b.owner && b.vel.lengthSq() > 25) {
      const towardOwn = b.vel.x * t.attack < 0;
      if (towardOwn && Math.abs(b.pos.x) > 6) {
        const timeToLine = (ownX - b.pos.x) / b.vel.x;
        if (timeToLine > 0 && timeToLine < 1.2) {
          const zAt = clamp(b.pos.z + b.vel.z * timeToLine, -2.2, 2.2);
          this.moveToward(p, new THREE.Vector3(ownX + t.attack * 0.9, 0, zAt), dt, 1.3);
          return;
        }
      }
    }
    // Far-post shade: when an opponent carries the ball into shooting
    // range, the keeper cheats toward the far post (the classic finish)
    // instead of just mirroring the ball side.
    if (b.owner && b.owner.team !== p.team) {
      const goalDist = Math.abs(-t.attack * 16 - b.pos.x);
      if (goalDist < 11) {
        const shade = Math.abs(b.pos.z) > 0.6 ? -Math.sign(b.pos.z) * 1.1 : 0;
        this.moveToward(
          p,
          new THREE.Vector3(ownX + t.attack * 0.8, 0, clamp(b.pos.z * 0.3 + shade, -1.8, 1.8)),
          dt,
          1.05,
        );
        return;
      }
    }
    const dist = Math.abs(b.pos.x - ownX);
    let tx = ownX + t.attack * 0.65;
    let tz = clamp(b.pos.z * 0.6, -1.5, 1.5);
    if (dist < 7) {
      tx = ownX + t.attack * (0.65 + (7 - dist) * 0.25);
      tz = clamp(b.pos.z * 0.65, -1.5, 1.5);
    }
    this.moveToward(p, new THREE.Vector3(tx, 0, tz), dt, 1.0);
  }

  gkClear(gk) {
    const t = TEAMS[gk.team];
    const dir = new THREE.Vector3(t.attack, 0, (Math.random() - 0.5) * 0.9).normalize();
    this.kickBall(gk, dir, 19, 3.4);
    this.sfx.kick(0.4);
    gk.hold = 0;
  }

  aiPass(p, forced) {
    if (p.team === 'away') this.aiPasses += 1;
    const t = TEAMS[p.team];
    let best = forced || null;
    let bestScore = best ? 1 : -Infinity;
    for (const q of this.players) {
      if (q.team !== p.team || q === p || q.isGK) continue;
      const d = q.pos.distanceTo(p.pos);
      if (d < 3 || d > 22) continue;
      const forward = (q.pos.x - p.pos.x) * t.attack;
      const space = this.openness(q);
      const score = space * 1.1 + forward * 0.25 - d * 0.12 + Math.random() * 1.5;
      if (score > bestScore) {
        bestScore = score;
        best = q;
      }
    }
    const dir = best
      ? best.pos.clone().addScaledVector(best.vel, 0.12).sub(p.pos)
      : new THREE.Vector3(t.attack, 0, (Math.random() - 0.5) * 0.6);
    dir.y = 0;
    let dist = dir.length();
    if (dist < 0.01) {
      dir.set(t.attack, 0, 0);
      dist = 1;
    }
    dir.normalize();
    this.kickBall(p, dir, clamp(10 + dist * 0.5, 12, 21), 0.3);
    this.sfx.pass();
    if (best && best.team === 'home' && !best.isGK) this.setActive(best);
  }

  openness(q) {
    let min = 99;
    for (const o of this.players) {
      if (o.team === q.team) continue;
      min = Math.min(min, o.pos.distanceTo(q.pos));
    }
    return Math.min(min, 10);
  }

  nearestOpponent(p) {
    let best = null;
    let bestD = Infinity;
    for (const q of this.players) {
      if (q.team === p.team || q.isGK) continue;
      const d = q.pos.distanceTo(p.pos);
      if (d < bestD) {
        bestD = d;
        best = q;
      }
    }
    return best;
  }

  moveToward(p, target, dt, speedScale = 1) {
    const dx = target.x - p.pos.x;
    const dz = target.z - p.pos.z;
    const dist = Math.hypot(dx, dz);
    let speed = p.speed * speedScale;
    if (dist < 1.4) speed *= dist / 1.4;
    const dvx = dist > 0.001 ? (dx / dist) * speed : 0;
    const dvz = dist > 0.001 ? (dz / dist) * speed : 0;
    const k = 1 - Math.exp(-9 * dt);
    p.vel.x += (dvx - p.vel.x) * k;
    p.vel.z += (dvz - p.vel.z) * k;
  }

  formationSpot(p) {
    const b = this.ball.pos;
    return new THREE.Vector3(
      clamp(p.base.x + b.x * 0.35, -14, 14),
      0,
      clamp(p.base.z + b.z * 0.2 + Math.sin(this.elapsed * 0.7 + p.jitter) * 0.3, -8.6, 8.6),
    );
  }

  supportSpot(p) {
    const t = TEAMS[p.team];
    const b = this.ball.pos;
    // Teammates push further up and wide when the ball is in the attacking third.
    const attacking = b.x * t.attack > 5;
    return new THREE.Vector3(
      clamp(p.base.x + b.x * 0.22 + t.attack * (attacking ? 4.5 : 2.2), -14, 14),
      0,
      clamp(p.base.z * 1.12 + b.z * 0.12 + (attacking ? Math.sign(p.base.z || 1) * 1.2 : 0), -9, 9),
    );
  }

  defensiveSpot(p) {
    const b = this.ball.pos;
    return new THREE.Vector3(
      clamp(p.base.x * 0.95 + b.x * 0.25, -14.5, 14.5),
      0,
      clamp(p.base.z * 0.8 + b.z * 0.35, -8.8, 8.8),
    );
  }

  separatePlayers() {
    for (let i = 0; i < this.players.length; i++) {
      for (let j = i + 1; j < this.players.length; j++) {
        const a = this.players[i];
        const b = this.players[j];
        const dx = b.pos.x - a.pos.x;
        const dz = b.pos.z - a.pos.z;
        const d = Math.hypot(dx, dz);
        const min = 0.62;
        if (d > 0.0001 && d < min) {
          const push = (min - d) / 2;
          const nx = dx / d;
          const nz = dz / d;
          a.pos.x -= nx * push;
          a.pos.z -= nz * push;
          b.pos.x += nx * push;
          b.pos.z += nz * push;
        }
      }
    }
  }

  // ---------- active player ----------

  nearestTeamPlayer(team) {
    let best = null;
    let bestD = Infinity;
    for (const p of this.players) {
      if (p.team !== team || p.isGK) continue;
      const d = p.pos.distanceTo(this.ball.pos);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  }

  setActive(p) {
    if (!p) return;
    this.active = p;
  }

  updateActive(dt) {
    const b = this.ball;
    if (b.owner && b.owner.team === 'home' && !b.owner.isGK) {
      if (this.active !== b.owner) this.setActive(b.owner);
      return;
    }
    if (this.state !== 'play') return;
    this.switchTimer -= dt;
    if (this.switchTimer > 0) return;
    const nearest = this.nearestTeamPlayer('home');
    if (!nearest || nearest === this.active) return;
    const dActive = this.active ? this.active.pos.distanceTo(b.pos) : Infinity;
    const dNear = nearest.pos.distanceTo(b.pos);
    if (dNear < 2.6 || dActive > dNear + 2.8) {
      this.setActive(nearest);
      this.switchTimer = 0.4;
    }
  }

  // ---------- ball ----------

  updateBall(dt) {
    const b = this.ball;
    if (this.state === 'goal' || this.state === 'ended') {
      this.syncBallMesh(dt);
      return;
    }
    if (b.owner) {
      const o = b.owner;
      const fx = Math.sin(o.mesh.rotation.y);
      const fz = Math.cos(o.mesh.rotation.y);
      const target = o.pos.clone().add(new THREE.Vector3(fx * 0.52, PITCH.ballR, fz * 0.52));
      b.pos.lerp(target, 1 - Math.exp(-26 * dt));
      b.vel.copy(o.vel);
      if (this.state === 'play' && b.pos.distanceTo(o.pos) > 2) b.owner = null;
    } else {
      b.vel.y -= 15 * dt;
      b.pos.addScaledVector(b.vel, dt);
      if (b.pos.y <= PITCH.ballR) {
        b.pos.y = PITCH.ballR;
        if (b.vel.y < 0) b.vel.y = Math.abs(b.vel.y) * 0.42;
        const f = Math.exp(-2.6 * dt);
        b.vel.x *= f;
        b.vel.z *= f;
        if (Math.abs(b.vel.y) < 0.7) b.vel.y = 0;
      } else {
        const f = Math.exp(-0.25 * dt);
        b.vel.x *= f;
        b.vel.z *= f;
      }

      if (this.state === 'play') {
        this.gkSaves();
        const goal = this.checkGoal();
        if (goal) {
          this.scoreGoal(goal);
          return;
        }
      }

      const limZ = PITCH.halfZ - PITCH.ballR;
      if (b.pos.z > limZ) {
        b.pos.z = limZ;
        b.vel.z = -Math.abs(b.vel.z) * 0.55;
      } else if (b.pos.z < -limZ) {
        b.pos.z = -limZ;
        b.vel.z = Math.abs(b.vel.z) * 0.55;
      }
      const limX = PITCH.halfX - PITCH.ballR;
      if (Math.abs(b.pos.x) > limX && Math.abs(b.pos.z) >= PITCH.goalHalf) {
        b.pos.x = Math.sign(b.pos.x) * limX;
        b.vel.x = -Math.sign(b.vel.x) * Math.abs(b.vel.x) * 0.55;
      }
      // Over the bar: a ball above the crossbar must bounce back instead
      // of flying through the goal into the stands (unreachable ball).
      if (Math.abs(b.pos.x) > limX && Math.abs(b.pos.z) < PITCH.goalHalf && b.pos.y >= PITCH.goalH) {
        b.pos.x = Math.sign(b.pos.x) * limX;
        b.vel.x = -Math.sign(b.vel.x) * Math.abs(b.vel.x) * 0.5;
        b.vel.y = Math.abs(b.vel.y) * 0.3;
      }
      if (b.vel.lengthSq() < 0.02 && b.pos.y <= PITCH.ballR + 0.01) b.vel.set(0, 0, 0);

      if (this.state === 'play') this.tryPickup(dt);
    }
    this.spinBall(dt);
    this.syncBallMesh(dt);
  }

  syncBallMesh(dt = 0.016) {
    const b = this.ball;
    b.mesh.position.copy(b.pos);
    b.shadow.position.set(b.pos.x, 0.014, b.pos.z);
    const h = Math.max(0, b.pos.y - PITCH.ballR);
    const s = clamp(1 - h * 0.22, 0.35, 1);
    b.shadow.scale.setScalar(s);
    b.shadow.material.opacity = 0.3 * s;
    this.trail.update(b.pos, Math.hypot(b.vel.x, b.vel.z), dt);
  }

  spinBall(dt) {
    const b = this.ball;
    const speed = Math.hypot(b.vel.x, b.vel.z);
    if (speed < 0.2) return;
    const axis = new THREE.Vector3(b.vel.z, 0, -b.vel.x).normalize();
    const q = new THREE.Quaternion().setFromAxisAngle(axis, (speed * dt) / PITCH.ballR);
    b.mesh.quaternion.premultiply(q);
  }

  tryPickup(dt) {
    const b = this.ball;
    if (b.owner) {
      const o = b.owner;
      if (o.isGK) return;
      for (const p of this.players) {
        if (p.team === o.team || p.isGK) continue;
        const d = Math.hypot(p.pos.x - b.pos.x, p.pos.z - b.pos.z);
        if (d < 0.8 && p.kickTimer <= 0 && p.pickupCooldown <= 0) {
          p.stealTimer += dt;
          if (p.stealTimer > 0.16) {
            this.takePossession(p);
            this.sfx.tackle();
            return;
          }
        } else {
          p.stealTimer = Math.max(0, p.stealTimer - dt * 2);
        }
      }
    } else {
      let best = null;
      let bestD = Infinity;
      for (const p of this.players) {
        if (p.isGK || p.kickTimer > 0 || p.pickupCooldown > 0) continue;
        if (b.pos.y > 1.15) continue;
        const d = Math.hypot(p.pos.x - b.pos.x, p.pos.z - b.pos.z);
        if (d < 0.72 && d < bestD) {
          bestD = d;
          best = p;
        }
      }
      if (best) this.takePossession(best);
    }
  }

  takePossession(p) {
    const b = this.ball;
    const prev = b.owner;
    if (prev && prev !== p) prev.pickupCooldown = 0.3;
    b.owner = p;
    b.lastTouch = p;
    b.vel.set(0, 0, 0);
    p.kickTimer = 0;
    p.stealTimer = 0;
    p.pickupCooldown = 0;
    if (p.team === 'home' && !p.isGK) this.setActive(p);
  }

  gkSaves() {
    const b = this.ball;
    for (const gk of this.players) {
      if (!gk.isGK) continue;
      if (b.owner === gk) continue;
      if (b.owner && b.owner.team === gk.team) continue;
      if (gk.kickTimer > 0 || gk.saveCooldown > 0) continue;
      const d = Math.hypot(b.pos.x - gk.pos.x, b.pos.z - gk.pos.z);
      if (d < 1.05 && b.pos.y < 2.05) {
        gk.saveCooldown = 0.5;
        const shotSpeed = b.vel.length();
        if (shotSpeed < 15 || Math.random() < 0.4) {
          this.takePossession(gk);
          gk.hold = 0.55;
          this.sfx.catchBall();
        } else {
          b.vel.x = -b.vel.x * 0.3;
          b.vel.z = (Math.random() - 0.5) * 10;
          b.vel.y = 1.4;
          this.sfx.tackle();
        }
      }
    }
  }

  checkGoal() {
    const b = this.ball;
    const line = PITCH.halfX - PITCH.ballR;
    if (b.pos.x > line && Math.abs(b.pos.z) < PITCH.goalHalf && b.pos.y < PITCH.goalH) return 'home';
    if (b.pos.x < -line && Math.abs(b.pos.z) < PITCH.goalHalf && b.pos.y < PITCH.goalH) return 'away';
    return null;
  }

  scoreGoal(team) {
    if (this.state !== 'play') return;
    this.state = 'goal';
    this.goalTimer = 2.4;
    this.goalConceded = team === 'home' ? 'away' : 'home';
    this.score[team] += 1;
    this.ball.owner = null;
    this.ball.vel.set(0, 0, 0);
    const scorer = this.ball.lastTouch;
    const scorerName = scorer && scorer.team === team ? scorer.name : TEAMS[team].name;
    this.lastGoal = { team, scorerName };
    this.confetti.burst(
      new THREE.Vector3(TEAMS[team].goalX, 1.6, clamp(this.ball.pos.z, -1.6, 1.6)),
      TEAMS[team].color,
    );
    this.goalGlow.burst(
      new THREE.Vector3(TEAMS[team].goalX, 1.4, clamp(this.ball.pos.z, -1.6, 1.6)),
    );
    this.shake = 0.55;
    this.hitstop = 0.09; // brief freeze before the slow-mo replay
    this.sfx.goal();
    this.el.goal.className = `show ${team}`;
    this.refreshGoalText();
    this.updateScoreUI();
  }

  kickBall(p, dir, speed, vy) {
    const b = this.ball;
    const d = dir.clone();
    d.y = 0;
    if (d.lengthSq() < 1e-6) d.set(0, 0, 1);
    d.normalize();
    b.owner = null;
    b.lastTouch = p;
    b.pos.set(p.pos.x + d.x * 0.55, PITCH.ballR, p.pos.z + d.z * 0.55);
    b.pos.x = clamp(b.pos.x, -PITCH.halfX + 0.2, PITCH.halfX - 0.2);
    b.pos.z = clamp(b.pos.z, -PITCH.halfZ + 0.2, PITCH.halfZ - 0.2);
    b.vel.set(d.x * speed, vy, d.z * speed);
    p.kickTimer = 0.3;
    p.pickupCooldown = 0.2;
    p.kickAnim = 0.26;
    p.mesh.rotation.y = Math.atan2(d.x, d.z);
  }

  shoot(p, power) {
    if (this.state !== 'play' || this.ball.owner !== p) return;
    if (p.team === 'away') this.aiShots += 1;
    const t = TEAMS[p.team];
    const input = this.getMoveInput();
    const side = p.pos.z > 0.6 ? -1 : p.pos.z < -0.6 ? 1 : Math.random() < 0.5 ? -1 : 1;
    const corner = side * (1.65 + Math.random() * 0.45);
    const aim = p === this.active ? input.x * 0.8 : (Math.random() - 0.5) * 1.1;
    const targetZ = corner + aim;
    const targetX = t.goalX + t.attack * 0.4;
    const dir = new THREE.Vector3(targetX - p.pos.x, 0, targetZ - p.pos.z).normalize();
    const speed = 16 + power * 14;
    this.kickBall(p, dir, speed, 0.7 + power * 2.4);
    this.stats[p.team].shots += 1;
    this.sfx.kick(power);
    if (p === this.active) this.shake = Math.max(this.shake, 0.1 + power * 0.15);
  }

  // ---------- presentation ----------

  animateAll(dt) {
    const playing = this.state === 'play' || this.state === 'kickoff';
    for (const p of this.players) {
      const sp = Math.hypot(p.vel.x, p.vel.z);
      const k = Math.min(sp / 6.5, 1);
      p.animPhase += dt * (3.5 + sp * 1.7);
      const swing = Math.sin(p.animPhase) * 0.9 * k;
      p.legs[0].rotation.x = swing;
      p.legs[1].rotation.x = -swing;
      p.arms[0].rotation.x = -swing * 0.75;
      p.arms[1].rotation.x = swing * 0.75;
      p.bob = Math.abs(Math.sin(p.animPhase * 2)) * 0.035 * k;
      if (p.kickAnim > 0) {
        const phase = 1 - p.kickAnim / 0.26;
        p.legs[1].rotation.x = -Math.sin(phase * Math.PI) * 1.5;
        p.arms[0].rotation.x = Math.sin(phase * Math.PI) * 0.5;
      }
      // Goal celebration: scoring team near the goal raises arms and jumps.
      if (this.state === 'goal' && this.lastGoal && p.team === this.lastGoal.team) {
        const gx = TEAMS[p.team].goalX;
        if (Math.hypot(p.pos.x - gx, p.pos.z) < 10) {
          p.arms[0].rotation.x = -2.6;
          p.arms[1].rotation.x = -2.6;
          p.bob = Math.abs(Math.sin(this.elapsed * 6 + p.jitter)) * 0.24;
        }
      }
      if (sp > 0.25) {
        p.mesh.rotation.y = dampAngle(p.mesh.rotation.y, Math.atan2(p.vel.x, p.vel.z), 14, dt);
      }
      p.mesh.position.set(p.pos.x, p.bob, p.pos.z);
      p.ring.visible = playing && p === this.active;
      p.ring.rotation.z += dt * 1.4;
    }
    this.goalGlow.update(dt);
    this.phones.update(dt);
  }

  updateChargeUI() {
    if (this.el && this.el.shootBtn) {
      this.el.shootBtn.style.setProperty('--charge', this.charge.toFixed(2));
      this.el.shootBtn.classList.toggle('charging', this.shootHeld && this.charge > 0.02);
    }
    if (this.el && this.el.chargeBar) {
      this.el.chargeBar.classList.toggle('on', this.shootHeld && this.charge > 0.02);
      this.el.chargeFill.style.width = `${(this.charge * 100).toFixed(0)}%`;
    }
  }

  updateHUD() {
    if (!this.el) return;
    this.el.clock.textContent = fmtTime(this.time);
    const total = this.stats.home.possession + this.stats.away.possession;
    const hp = total > 0 ? (this.stats.home.possession / total) * 100 : 50;
    this.el.posHome.style.width = `${hp.toFixed(1)}%`;
    this.el.posAway.style.width = `${(100 - hp).toFixed(1)}%`;
    this.el.shotsLine.textContent = `· ${t('hud.shots')} ${this.stats.home.shots} – ${this.stats.away.shots}`;
  }

  updateScoreUI() {
    this.el.scoreHome.textContent = String(this.score.home);
    this.el.scoreAway.textContent = String(this.score.away);
  }

  updateCamera(dt) {
    let desired;
    let look;
    if (this.state === 'menu') {
      const t = performance.now() * 0.00007;
      desired = new THREE.Vector3(Math.sin(t) * 7, 13.5, 23.5);
      look = new THREE.Vector3(0, 0.4, 0);
    } else if (this.state === 'goal' && this.lastGoal) {
      // Replay push-in: camera closes on the goal mouth.
      const gx = TEAMS[this.lastGoal.team].goalX;
      desired = new THREE.Vector3(gx * 0.55, 7.5, 13);
      look = new THREE.Vector3(gx * 0.92, 1.1, 0);
    } else {
      const b = this.ball.pos;
      const aspect = this.camera.aspect || 1.7;
      const f = clamp(1.65 / aspect, 1, 1.4);
      desired = new THREE.Vector3(clamp(b.x * 0.78, -6, 6), 11.6 * f, 19.8 * f);
      look = new THREE.Vector3(clamp(b.x * 0.72, -7, 7), 0.7, b.z * 0.25);
    }
    this.camera.position.lerp(desired, 1 - Math.exp(-4.2 * dt));
    this.lookTarget.lerp(look, 1 - Math.exp(-5 * dt));
    if (this.shake > 0) {
      this.shake = Math.max(0, this.shake - dt * 1.6);
      const amp = this.shake * this.shake; // trauma²: small shakes stay subtle
      this.camera.position.x += (Math.random() - 0.5) * amp * 0.5;
      this.camera.position.y += (Math.random() - 0.5) * amp * 0.4;
    }
    this.camera.lookAt(this.lookTarget);
  }
}
