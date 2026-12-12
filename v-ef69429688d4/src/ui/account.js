// The Account window: log in, sign up, what is stored, log out, delete. Also the "which farm?" question.
import { t } from '../i18n.js';
import { esc } from './ui.js';
import { about, typingBoxes } from './backup.js';

const G = '<svg width="20" height="20" viewBox="0 0 48 48"><path fill="#4285F4" d="M45 24.500c0-1.600-.1-2.800-.4-4H24v7.600h12c-.2 2-1.500 5-4.500 7l6.600 5C42.500 36.300 45 31 45 24.500z"/><path fill="#34A853" d="M24 46c6 0 11-2 14.600-5.400l-7-5.400c-1.800 1.300-4.300 2.200-7.600 2.200-5.800 0-10.700-3.800-12.500-9.200l-7 5.400C8 40.800 15.400 46 24 46z"/><path fill="#FBBC05" d="M11.500 28.200a13 13 0 0 1 0-8.400l-7-5.500a22 22 0 0 0 0 19.400z"/><path fill="#EA4335" d="M24 10.600c4 0 6.800 1.800 8.400 3.200l6.200-6C34.900 4.300 30 2 24 2 15.400 2 8 7.200 4.500 14.300l7 5.500C13.300 14.400 18.200 10.600 24 10.600z"/></svg>';
const button = (act, text, kind = 'primary') => `<button type="button" class="ui-btn sbtn ${kind}" data-act="${act}">${text}</button>`;

/** A sentence for each thing that can go wrong. Empty = the player closed the window, nothing to say. */
export function errorText(code = '') {
  const c = code.replace('auth/', '');
  if (/popup-closed|cancelled-popup|user-cancelled/.test(c)) return '';
  if (c === 'email-already-in-use') return t('This email already has an account. Log in instead.');
  if (c === 'account-exists-with-different-credential') return t('This email uses another way to log in.');
  if (c === 'invalid-email' || c === 'missing-email') return t('Check the email address.');
  if (c === 'weak-password' || c === 'password-does-not-meet-requirements' || c === 'missing-password') return t('The password needs at least 8 letters or numbers.');
  if (/invalid-credential|wrong-password|user-not-found|invalid-login|user-mismatch/.test(c)) return t('The email or password is not right.');
  if (c === 'too-many-requests') return t('Too many tries. Wait a little and try again.');
  if (c === 'popup-blocked') return t('The browser stopped the Google window. Allow pop-ups and try again.');
  if (/network|unavailable|offline/.test(c)) return t('No internet just now. Try again later.');
  return t('That did not work. Try again later.');
}
const statusText = c => ({ saved: t('Your farm is saved in your account.'), saving: t('Saving...'), offline: t('No connection. Your farm is safe on this device and will be saved later.'), choose: t('There are two farms. Choose which one to keep.'), bad: t('The farm in your account could not be read. Nothing was changed.') }[c.status] || t('Saving...'));

export function showAccount(ui, g, cloud) {
  const close = ui.showPanel(t('Account'), '', [], 'accountp'), p = close.panel, body = p.querySelector('.body');
  let mode = 'in', sig = '', busy = false, email = '', note = '';
  const val = n => (body.querySelector(`[name=${n}]`) || {}).value || '';
  const draw = () => {
    if (!p.isConnected) return;
    const s = JSON.stringify([cloud.state, cloud.status, cloud.savedAt, cloud.user, mode, note]); if (s === sig) return; sig = s;
    if (val('email')) email = val('email');
    let h;
    if (cloud.state === 'loading') h = `<p>${esc(t('One moment...'))}</p>`;
    else if (cloud.state === 'off') h = `<p>${esc(t('No internet just now. Try again later.'))}</p>${button('retry', esc(t('Try again')))}`;
    else if (cloud.user) {
      const del = mode === 'delete', out = mode === 'out';
      h = `<div class="fr"><b class="mail">${esc(cloud.user.email)}</b><p class="st">${esc(statusText(cloud))}</p>${cloud.savedAt && cloud.status === 'saved' ? `<p class="hint">${esc(t('Last saved: {0}', new Date(cloud.savedAt).toLocaleTimeString(document.documentElement.lang || 'en', { timeStyle: 'short' })))}</p>` : ''}
        <div class="two">${cloud.status === 'choose' ? button('choose', esc(t('Choose'))) : button('save', esc(t('Save now')))}${button('out', esc(t('Log out')), 'no')}</div></div>
        ${out ? `<div class="fr"><p>${esc(t('The newest part of your farm is not in your account yet. Log out anyway? It stays on this device.'))}</p><div class="two">${button('back', esc(t('No')), 'no')}${button('outyes', esc(t('Log out')), 'danger')}</div></div>` : ''}
        ${del ? `<form class="fr"><p><b>${esc(t('Delete your account and the farm stored in it? This cannot be undone.'))}</b></p><p>${esc(t('The farm on this device stays.'))}</p>
          ${cloud.user.google ? '' : `<label>${esc(t('Password'))}<input class="fin" name="pw" type="password" autocomplete="current-password" required></label>`}
          <div class="two">${button('back', esc(t('No')), 'no')}<button class="ui-btn sbtn danger">${esc(t('Yes, delete'))}</button></div></form>` : `<button class="ui-btn skip" data-act="delete">${esc(t('Delete account'))}</button>`}`;
    } else {
      const up = mode === 'up';
      h = `<p>${esc(t('With an account your farm comes along to every phone and computer. You can also play without one.'))}</p>
        ${cloud.B && cloud.B.google ? `<button class="ui-btn sbtn google" data-act="google">${G}&nbsp;${esc(t('Continue with Google'))}</button><div class="or">${esc(t('or'))}</div>` : ''}
        <form class="fr"><h3>${esc(up ? t('Sign up') : t('Log in'))}</h3><label>${esc(t('Email'))}<input class="fin" name="email" type="email" autocomplete="email" maxlength="200" required value="${esc(email)}"></label>
        <label>${esc(t('Password'))}<input class="fin" name="pw" type="password" autocomplete="${up ? 'new-password' : 'current-password'}" ${up ? 'minlength="8"' : ''} maxlength="200" required></label>
        ${up ? `<p class="hint">${esc(t('At least 8 letters or numbers. Children: ask a parent first.'))} <a href="privacy.html" target="_blank" rel="noopener">${esc(t('Privacy'))}</a></p>` : ''}
        <button class="ui-btn sbtn primary wide">${esc(up ? t('Sign up') : t('Log in'))}</button></form>
        <div class="two"><button class="ui-btn skip" data-act="mode">${esc(up ? t('I have an account: log in') : t('New here? Sign up'))}</button>${up ? '' : `<button class="ui-btn skip" data-act="forgot">${esc(t('Forgot password?'))}</button>`}</div>`;
    }
    body.innerHTML = h + `<p class="say" role="status">${esc(note)}</p>`;
    typingBoxes(body);
    const f = body.querySelector('form'); if (f) f.onsubmit = e => { e.preventDefault(); const pw = val('pw'), m = val('email').trim(); run(() => cloud.user ? cloud.remove(pw).then(() => { mode = 'in'; note = t('Your account is deleted.'); }) : mode === 'up' ? cloud.B.signUp(m, pw) : cloud.B.signIn(m, pw)); };
  };
  const run = async fn => { // one thing at a time, with every failure said in words
    if (busy) return; busy = true; note = ''; p.classList.add('busy');
    try { await fn(); } catch (e) { note = errorText(e.code); if (note) g.audio.play('error'); console.warn('account', e.code || e.message); }
    busy = false; p.classList.remove('busy'); draw();
  };
  body.onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act; g.audio.play('tap');
    if (a === 'retry') run(() => cloud.start());
    else if (a === 'google') run(() => cloud.B.signInGoogle());
    else if (a === 'mode') { mode = mode === 'up' ? 'in' : 'up'; note = ''; draw(); }
    else if (a === 'back') { mode = 'in'; draw(); }
    else if (a === 'delete') { mode = 'delete'; note = ''; draw(); }
    else if (a === 'forgot') { const m = val('email').trim(); if (!m) { note = t('Write your email above first.'); draw(); } else run(async () => { try { await cloud.B.resetPassword(m); } catch (err) { if (!/user-not-found/.test(err.code)) throw err; } note = t('If this email has an account, a link is on its way. Look in spam too.'); }); }
    else if (a === 'save') run(() => cloud.push(true));
    else if (a === 'choose') cloud.sync();
    else if (a === 'out') run(async () => { mode = (await cloud.signOut()) ? 'in' : 'out'; });
    else if (a === 'outyes') run(async () => { await cloud.signOut(true); mode = 'in'; });
  };
  const iv = setInterval(() => { if (!p.isConnected) clearInterval(iv); else if (!busy) draw(); }, 400);
  draw(); cloud.start().then(draw);
  return close;
}

/** Two farms: which one stays? Closing the window decides nothing. */
export function askFarm(ui, kind, here, there) {
  return new Promise(res => {
    const card = (k, title, text) => `<button class="ui-btn pick" data-k="${k}"><b>${esc(title)}</b><span>${esc(text)}</span></button>`;
    const close = ui.showPanel(t('Which farm?'), kind === 'ask'
      ? `<p>${esc(t('This device and your account have different farms. Which one do you want to play?'))}</p>${card('cloud', t('The farm in my account'), about(there))}${card('local', t('The farm on this device'), about(here))}<p class="hint">${esc(t('The other one is replaced. If you take the one in your account, this one can be brought back once from Settings, Save backup.'))}</p>`
      : `<p>${esc(t('The farm on this device belongs to another account.'))}</p>${card('new', t('Start a new farm'), t('Best if someone else plays here too'))}${card('local', t('Use this farm in my account'), about(here))}`, [], 'farmp');
    const p = close.panel; let a = null;
    p.querySelector('.body').onclick = e => { const b = e.target.closest('[data-k]'); if (b) { a = b.dataset.k; close(); } };
    const iv = setInterval(() => { if (!p.isConnected) { clearInterval(iv); res(a); } }, 100);
  });
}
