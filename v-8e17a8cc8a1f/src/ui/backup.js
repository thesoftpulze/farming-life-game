// The "Save backup" window, opened from Settings.
import { t } from '../i18n.js';
import { esc, formatNum } from './ui.js';
import { makeBackup, readBackup, PREV_KEY } from '../game/backup.js';

/** Copies the text of a box. Works without https too (home Wi-Fi address). */
export async function copyBox(box) {
  try { await navigator.clipboard.writeText(box.value); return true; } catch { /* try the old way */ }
  box.focus(); box.select();
  try { return document.execCommand('copy'); } catch { return false; }
}
/** Letters typed in a box must not walk the farmer. */
export const typingBoxes = root => root.querySelectorAll('.fin').forEach(x => { x.onkeydown = e => { if (e.key !== 'Escape') e.stopPropagation(); }; x.onkeyup = e => e.stopPropagation(); });

export const about = S => t('Level {0}, {1} coins, {2}', S.level, formatNum(S.money), S.lastSeen ? new Date(S.lastSeen).toLocaleString(document.documentElement.lang || 'en', { dateStyle: 'medium', timeStyle: 'short' }) : '-');

export async function showBackup(ui, g) {
  g.save();
  const code = await makeBackup(g.S);
  let prev = null; try { prev = await readBackup(localStorage.getItem(PREV_KEY)); } catch { /* no storage */ }
  const close = ui.showPanel(t('Save backup'), `<div class="fr"><p>${esc(t('Your farm lives only in this browser. Keep this code somewhere safe, and you can bring the farm back on any device.'))}</p>
    <textarea class="fin" data-in="mine" readonly rows="3">${esc(code)}</textarea><div class="two"><button class="ui-btn sbtn primary" data-act="copy">${esc(t('Copy backup'))}</button><button class="ui-btn sbtn primary" data-act="file">${esc(t('Save as file'))}</button></div></div>
    <div class="fr"><label>${esc(t('Bring a farm back'))}<textarea class="fin" data-in="code" rows="2" placeholder="${esc(t('Paste the backup code here'))}"></textarea></label>
    <div class="two"><button class="ui-btn sbtn primary" data-act="restore">${esc(t('Bring back'))}</button><button class="ui-btn sbtn primary" data-act="open">${esc(t('Open file'))}</button></div><input type="file" accept=".txt,text/plain" hidden>
    <div class="ask"></div>${prev ? `<button class="ui-btn skip" data-act="undo">${esc(t('Go back to the farm before the last change'))}</button>` : ''}</div>`, [], 'backupp');
  const p = close.panel, q = s => p.querySelector(s), ask = q('.ask');
  typingBoxes(p);

  const confirm = S => {
    if (!S) { ask.innerHTML = ''; g.audio.play('error'); ui.toast(t('That backup does not work. Copy all of it and try again.')); return; }
    ask.innerHTML = `<p><b>${esc(t('Found: {0}', about(S)))}</b></p><p>${esc(t('It will replace the farm you have now: {0}', about(g.S)))}</p><div class="two"><button class="ui-btn sbtn no">${esc(t('No'))}</button><button class="ui-btn sbtn danger yes">${esc(t('Yes, replace'))}</button></div>`;
    ask.querySelector('.no').onclick = () => { ask.innerHTML = ''; };
    ask.querySelector('.yes').onclick = async () => {
      g.save(); const now = await makeBackup(g.S); // the farm of this moment, so a wrong tap can be undone
      if (!g.restore(S, now)) { ui.toast(t('This device could not store the farm.')); g.audio.play('error'); }
    };
    ask.scrollIntoView({ block: 'nearest' });
  };
  const done = () => { g.S.backupAt = Date.now(); g.save(); };
  const pick = q('input[type=file]');
  pick.onchange = async () => { const f = pick.files[0]; pick.value = ''; if (f) confirm(f.size > 1e6 ? null : await readBackup(await f.text())); };
  q('.body').onclick = async e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'copy') { const ok = await copyBox(q('[data-in=mine]')); if (ok) done(); ui.toast(ok ? t('Backup copied! Paste it somewhere safe.') : t('Press and hold the code to copy it.')); }
    else if (a === 'file') {
      const l = document.createElement('a'), url = URL.createObjectURL(new Blob([code], { type: 'text/plain' }));
      l.href = url; l.download = `farming-life-${new Date().toISOString().slice(0, 10)}.txt`; l.click(); setTimeout(() => URL.revokeObjectURL(url), 5000); done();
    } else if (a === 'open') pick.click();
    else if (a === 'restore') confirm(await readBackup(q('[data-in=code]').value));
    else if (a === 'undo') confirm(prev);
  };
  return close;
}
