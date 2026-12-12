import { Renderer } from './engine/renderer.js';
import { Input } from './engine/input.js';
import { UI } from './ui/ui.js';
import { audio } from './audio/audio.js';
import { Assets, Game } from './game/game.js';
import { t, setLang, guessLang, LANGS } from './i18n.js';
import { showRewarded } from './ads.js';
import { showVillage, showFishing, showShop3 } from './ui/panels.js';
import { showDailyTasks } from './ui/daily.js';
import { showAccount, askFarm } from './ui/account.js';
import { Cloud, EVERY_MS } from './cloud/sync.js';
import { FIREBASE } from './cloud/config.js';
import { showBackup } from './ui/backup.js';
import { switchToNew, keepOffline } from './offline.js';
import { readCode } from './game/farmcode.js';

const boot = document.getElementById('boot');
const bar = boot.querySelector('.bar i');
const fail = msg => { boot.style.opacity = 1; boot.style.display = 'flex'; boot.querySelector('.err').textContent = msg; };
window.addEventListener('error', e => console.error(e.message));

async function start() {
  if (await switchToNew()) return;
  const canvas = document.getElementById('game');
  const mobile = matchMedia('(pointer: coarse)').matches;
  let r;
  try { r = new Renderer(canvas, { maxDpr: mobile ? 1.75 : 2, shadowSize: mobile ? 1536 : 2048, shadowRadius: 24 }); }
  catch (e) { fail('Sorry, this device cannot run 3D graphics (WebGL2).'); return; }
  bar.style.width = '30%';
  const { MODELS, RIGS } = await import('./art/index.js');
  bar.style.width = '60%';
  let saved = {}; try { saved = JSON.parse(localStorage.getItem('farminglife3d_v1') || '{}') || {}; } catch {}
  await setLang(saved.lang || guessLang());
  if (saved.lowGfx) r.maxDpr = 1;
  const uiRoot = document.getElementById('ui');
  const ui = new UI(uiRoot);
  uiRoot.insertAdjacentHTML('beforeend', ui.joystickHtml());
  const assets = new Assets(r, MODELS, RIGS);
  const friend = readCode(new URLSearchParams(location.search).get('visit')); // ?visit=<code>: walk around a friend's farm
  const game = new Game(r, assets, ui, audio, friend);
  if (friend) { game.S.sound = saved.sound !== false; game.S.music = saved.music !== false; game.S.lowGfx = !!saved.lowGfx; ui.setVisiting(t('Visiting: {0}', friend.name || t('My farm')) + ' · ' + t('Lv {0}', friend.level), t(saved.v ? 'Go home' : 'Start my own farm'), () => { location.href = location.pathname; }); }
  audio.setSound(game.S.sound); audio.setMusic(game.S.music); audio.setMusicTheme && audio.setMusicTheme(game.season);
  const pauseAudio = () => audio.setMusic(false), resumeAudio = () => audio.setMusic(game.S.music);
  const watchAd = () => showRewarded(pauseAudio, resumeAudio);
  // warm up meshes so the first unlocks do not hitch
  for (const id of Object.keys(MODELS)) assets.mesh(id);
  bar.style.width = '100%';
  const input = new Input(canvas, uiRoot);
  const unlockAudio = () => audio.init();
  addEventListener('pointerdown', unlockAudio); addEventListener('keydown', unlockAudio);

  // accounts: only for your own farm, and only when Firebase is set up (see src/cloud/config.js)
  const q = new URLSearchParams(location.search), fake = q.has('fakecloud') && ['127.0.0.1', 'localhost'].includes(location.hostname);
  const cloud = !friend && !q.has('demo') && (FIREBASE || fake) ? new Cloud({ game, ask: (kind, here, there) => askFarm(ui, kind, here, there),
    getBackend: fake ? async () => (await import('/tools/fake-cloud.mjs')).fakeBackend(localStorage) : async () => (await import('./cloud/firebase.js')).firebaseBackend() }) : null;
  if (cloud) {
    if (cloud.meta && cloud.meta.on) cloud.start(); // logged in last time
    setInterval(() => cloud.push(), EVERY_MS);
    document.addEventListener('visibilitychange', () => { if (document.hidden) cloud.push(); });
    addEventListener('online', () => { if (cloud.meta && cloud.meta.on) cloud.start().then(() => cloud.push()); });
  }

  ui.onUpgradesClick = () => { audio.play('tap'); const show = () => ui.showUpgrades(game.upgradeList(show)); show(); };
  ui.onSettingsClick = () => {
    audio.play('tap');
    ui.showSettings({ sound: game.S.sound, music: game.S.music, lang: game.S.lang || 'en', langs: LANGS, lowGfx: game.S.lowGfx }, {
      onSound: v => { game.S.sound = v; audio.setSound(v); game.save(); },
      onMusic: v => { game.S.music = v; audio.setMusic(v); game.save(); },
      onReset: () => game.reset(),
      onBackup: () => showBackup(ui, game),
      onAccount: cloud && (() => showAccount(ui, game, cloud)),
      onLang: async code => { game.S.lang = code; game.save(); await setLang(code); location.reload(); },
      onLowGfx: v => { game.S.lowGfx = v; r.maxDpr = v ? 1 : (mobile ? 1.75 : 2); r.resize && r.resize(); game.save(); },
    });
  };
  ui.onMissionClick = () => audio.play('tap');
  ui.onDailyClick = () => { audio.play('tap'); showDailyTasks(ui, game); };
  ui.onWheelClick = () => {
    audio.play('tap');
    ui.showWheel(game.wheelSegments(), game.wheelSpins(), () => { const i = game.spinWheel(); ui.setBadge('wheel', game.wheelSpins() > 0); return i; },
      async () => { if (!(await watchAd()) || !game.wheelAdSpin()) { ui.toast(t('No more video spins today')); return false; } return true; });
  };
  ui.onWheelTick = () => audio.play('tick');
  ui.onShopClick = () => { audio.play('tap'); showShop3(ui, game, redraw => game.decoList(redraw)); };
  ui.onFish = () => { audio.play('tap'); showFishing(ui, game); };
  ui.onVillage = () => {
    audio.play('tap'); game.fillBoard();
    showVillage(ui, game, { visit: f => {
      const gift = game.visitGift(f); if (gift) ui.toast(t('Gift from your friend: +{0} coins', gift));
      game.save(); setTimeout(() => { location.href = location.pathname + '?visit=' + f.code; }, gift ? 1200 : 200);
    } });
  };
  ui.setBadge('daily', game.dailyCanClaim()); ui.setBadge('wheel', game.wheelSpins() > 0);

  const off = game.offlineEarnings();
  if (off > 0) { // base amount is credited at once, so closing the panel never loses it
    game.S.money += off; game.save();
    ui.showOffline(off, () => audio.play('cash'), async () => { if (await watchAd()) { game.S.money += off; audio.play('cash'); game.save(); } });
  }

  document.addEventListener('visibilitychange', () => { if (document.hidden) game.save(); });
  addEventListener('pagehide', () => game.save());
  // ?demo=x,z unlocks everything and stands there (screenshots/testing only; never saved)
  const demo = new URLSearchParams(location.search).get('demo');
  if (demo) { game.resetting = true; const [dx, dz] = demo.split(',').map(Number); for (const p of game.places) if (!game.isOpen(p.def.id)) { game.S.money = 1e6; game.unlock(p); } game.reveal = null; game.S.decos = ['deco_fountain','deco_flowerbed','deco_swing','deco_arch']; game.S.up.helpers = 3; game.syncHelpers(); window.__step && 0; game.player.x = dx; game.player.z = dz; for (let i = 0; i < 300; i++) game.update(0.1, { x: 0, y: 0 }); game.player.x = dx; game.player.z = dz; for (let i = 0; i < 30; i++) game.update(0.1, { x: 0, y: 0 }); game.S.clock = +(new URLSearchParams(location.search).get('clock') ?? 0.45); game.time = 0; setTimeout(() => document.querySelectorAll('.backdrop, .confetti, .toast').forEach(e => e.remove()), 50); }
  window.game = game; window.cloud = cloud; // handy for debugging in the console
  // test hook: advance the game by `sec` seconds with a fixed joystick vector, then draw one frame
  window.__step = (sec, mx = 0, my = 0) => {
    for (let t = 0; t < sec; t += 1 / 30) game.update(1 / 30, { x: mx, y: my });
    game.draw(0); r.render(game.cam, 0); game.labels();
    return { x: +game.player.x.toFixed(2), z: +game.player.z.toFixed(2), stack: game.player.stack.length, money: game.S.money, mission: game.S.mission && game.S.mission.text };
  };
  // walk to a world point (test hook)
  window.__goto = (x, z, maxSec = 20) => {
    let res;
    for (let t = 0; t < maxSec; t += 0.1) {
      const dx = x - game.player.x, dz = z - game.player.z, d = Math.hypot(dx, dz);
      if (d < 0.25) break;
      res = window.__step(0.1, dx / d * Math.min(1, d), dz / d * Math.min(1, d));
    }
    return window.__step(0.05);
  };

  setTimeout(() => { boot.style.opacity = 0; setTimeout(() => boot.style.display = 'none', 500); }, 150);
  // ?fps=1 shows the speed on the phone itself: average, slowest frame of the last second, and the graphics chip
  let fps = null;
  if (new URLSearchParams(location.search).has('fps')) {
    const gl = canvas.getContext('webgl2'), ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
    fps = { e: document.createElement('div'), n: 0, t: 0, worst: 0, gpu: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '' };
    fps.e.className = 'fps'; uiRoot.appendChild(fps.e);
  }
  keepOffline();
  let last = performance.now(), handT = 0;
  function frame(now) {
    const raw = now - last, dt = Math.min(0.05, raw / 1000); last = now;
    if (fps) {
      fps.n++; fps.t += raw; fps.worst = Math.max(fps.worst, raw);
      if (fps.t >= 1000) { fps.e.textContent = `${Math.round(fps.n * 1000 / fps.t)} FPS, slowest ${Math.round(fps.worst)} ms, ${canvas.width}x${canvas.height}, ${fps.gpu}`; fps.n = fps.t = fps.worst = 0; }
    }
    const move = input.update();
    game.update(dt, move);
    game.draw(dt);
    r.render(game.cam, dt);
    game.labels();
    // first-time hint: pointing hand until the player moves
    if (!input.anyInput && game.S.stats.harvest === 0) { handT += dt; ui.setTutorialHand(innerWidth / 2 + Math.sin(handT * 2) * 60, innerHeight * 0.72, true); }
    else if (handT >= 0) { ui.setTutorialHand(0, 0, false); handT = -1; }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
start().catch(e => { console.error(e); fail('Something went wrong: ' + e.message); });
