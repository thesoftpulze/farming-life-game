// Windows of village life: Village (orders, story, festival, book, friends), fishing, and the three-page shop.
import { t } from '../i18n.js';
import { ICONS, icon, esc, el, formatNum } from './ui.js';
import { PEOPLE, PERSON, HEARTS, heartLevel, heartNext, BOARD_LEVEL, CHAPTERS, HOMES, HOME_HOURS, PETS } from '../game/village.js';
import { TIERS, ORDER_POINTS, FISH_POINTS, FEST_BONUS, nextFestival } from '../game/festivals.js';
import { FISH, BAIT_MAX, BAIT_MS, cast } from '../game/fishing.js';
import { SECTIONS, has, progress } from '../game/book.js';
import { farmCode } from '../game/farmcode.js';
import { friendLink } from '../offline.js';
import { copyBox, typingBoxes } from './backup.js';
import { ITEMS } from '../game/data.js';

// ---------- icons ----------
const O = '#5a3e2b', s = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const face = (skin, back, front, extra = '') => `${back}<circle cx="32" cy="36" r="17" fill="${skin}" ${s()}/>${front}<circle cx="25.500" cy="37" r="2.500" fill="#2b2b3a"/><circle cx="38.500" cy="37" r="2.500" fill="#2b2b3a"/><path d="M27 44q5 5 10 0" fill="none" ${s(2)}/>${extra}`;
Object.assign(ICONS, {
  mitu: face('#c98a5e', `<circle cx="11" cy="38" r="8" fill="#2a1d18" ${s(2)}/><circle cx="53" cy="38" r="8" fill="#2a1d18" ${s(2)}/><path d="M16 31l-5-3M48 31l5-3" stroke="#ff5b6e" stroke-width="5" stroke-linecap="round"/>`, `<path d="M15 34c0-24 34-24 34 0-8-2-12-6-17-10-5 4-9 8-17 10z" fill="#2a1d18"/>`, `<circle cx="20" cy="43" r="2.500" fill="#ff8fa3"/><circle cx="44" cy="43" r="2.500" fill="#ff8fa3"/>`),
  hasan: face('#b97a4a', '', `<path d="M15 33c0-22 34-22 34 0-9-7-25-7-34 0z" fill="#6d6560"/>`, `<g fill="#fff" fill-opacity=".4" ${s(2)}><circle cx="25.500" cy="37" r="5.500"/><circle cx="38.500" cy="37" r="5.500"/></g><path d="M25 43q7-4 14 0" fill="none" stroke="#6d6560" stroke-width="4" stroke-linecap="round"/>`),
  shefali: face('#d9a06b', `<path d="M8 60C6 26 16 10 32 10s26 16 24 50z" fill="#c77dff" ${s()}/>`, `<path d="M16 33c3-14 29-14 32 0-6-5-11-8-16-8s-10 3-16 8z" fill="#2a1d18"/>`, `<circle cx="32" cy="27" r="2.500" fill="#e8574a"/><circle cx="17" cy="45" r="2.500" fill="#ffc93c"/><circle cx="47" cy="45" r="2.500" fill="#ffc93c"/>`),
  babu: face('#a8693e', '', `<path d="M14 30c2-20 34-20 36 0z" fill="#3fb8af" ${s()}/><path d="M12 30h40" stroke="#2a8f88" stroke-width="6" stroke-linecap="round"/>`, `<path d="M24 50q8 4 16 0" fill="none" stroke="#2a1d18" stroke-width="3" stroke-linecap="round"/>`),
  rafiq: face('#b97a4a', '', `<path d="M16 26c2-14 30-14 32 0z" fill="#fafafa" ${s()}/><path d="M16 26h32" ${s()}/>`, `<path d="M16 41c1 20 31 20 32 0-5 5-9 4-16 4s-11 1-16-4z" fill="#eee8de" ${s(2)}/><path d="M28 48q4 3 8 0" fill="none" ${s(2)}/>`),
  village: `<path d="M6 34L22 18l16 16v22H6z" fill="#ffe3b0" ${s()}/><path d="M2 36L22 14l20 22" fill="none" stroke="#e8574a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><rect x="17" y="40" width="10" height="16" fill="#3fb8af" ${s(2)}/><path d="M50 56V36" ${s(4)}/><circle cx="50" cy="28" r="11" fill="#5fbf4a" ${s()}/>`,
  board: `<path d="M14 60V14M50 60V14" ${s(5)}/><rect x="6" y="10" width="52" height="36" rx="5" fill="#c98b52" ${s()}/><path d="M13 17h16v20H13z" fill="#fff6e0" ${s(2)}/><path d="M35 17h16v20H35z" fill="#bfeee9" ${s(2)}/><path d="M17 23h8M17 29h8M39 23h8M39 29h8" ${s(2)}/>`,
  story: `<path d="M32 16C24 8 12 8 6 10v42c8-2 18-2 26 6 8-8 18-8 26-6V10c-6-2-18-2-26 6z" fill="#fff6e0" ${s()}/><path d="M32 16v42M13 20q7-1 13 3M13 30q7-1 13 3M51 20q-7-1-13 3M51 30q-7-1-13 3" fill="none" ${s(2.5)}/>`,
  fest: `<path d="M4 12q28 18 56 0" fill="none" ${s()}/><path d="M8 15l12 4-8 13zM25 20h14l-7 14zM44 19l12-4-4 17z" fill="#ffc93c" ${s(2)}/><path d="M25 20h14l-7 14z" fill="#e8574a" ${s(2)}/><path d="M32 40l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#3fb8af" ${s(2)}/>`,
  book: `<path d="M12 8h34c4 0 6 2 6 6v42H16c-4 0-6-3-6-6V10z" fill="#e8574a" ${s()}/><path d="M10 50c0-4 3-6 6-6h36" fill="none" ${s()}/><path d="M31 15l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z" fill="#ffc93c" ${s(2)}/>`,
  friends: `<circle cx="22" cy="24" r="11" fill="#d9a06b" ${s()}/><circle cx="44" cy="26" r="10" fill="#b97a4a" ${s()}/><path d="M4 58c0-14 8-20 18-20s18 6 18 20z" fill="#3fb8af" ${s()}/><path d="M36 58c0-10 2-17 9-18 9 0 15 6 15 18z" fill="#ffc93c" ${s()}/>`,
  fishing: `<path d="M10 58L40 8" ${s(5)}/><path d="M40 8q14 4 12 30" fill="none" ${s(2)}/><circle cx="52" cy="42" r="6" fill="#e8574a" ${s(2.5)}/><path d="M46 42h12" stroke="#fff" stroke-width="3"/><path d="M34 56q6-5 12 0t12 0" fill="none" stroke="#4cc3e0" stroke-width="4" stroke-linecap="round"/>`,
  house: `<path d="M10 30v28h44V30" fill="#ffe3b0" ${s()}/><path d="M4 32L32 8l28 24" fill="#e8574a" ${s()}/><rect x="26" y="38" width="12" height="20" fill="#3fb8af" ${s(2.5)}/>`,
  dog: `<circle cx="32" cy="34" r="20" fill="#c98a4b" ${s()}/><path d="M13 22c-8 4-9 20-3 26 5-2 7-12 7-20zM51 22c8 4 9 20 3 26-5-2-7-12-7-20z" fill="#8a5a30" ${s(2.5)}/><ellipse cx="32" cy="42" rx="11" ry="8" fill="#f6e3c4" ${s(2)}/><ellipse cx="32" cy="38" rx="4" ry="3" fill="#2b2b3a"/><circle cx="24" cy="30" r="3" fill="#2b2b3a"/><circle cx="40" cy="30" r="3" fill="#2b2b3a"/><path d="M29 46q3 8 6 0z" fill="#ff7d8a" ${s(1.5)}/>`,
  cat: `<path d="M14 30L12 8l15 9h10l15-9-2 22z" fill="#f2a04a" ${s()}/><circle cx="32" cy="36" r="19" fill="#f2a04a" ${s()}/><path d="M32 18v8M25 19l2 6M39 19l-2 6" stroke="#d07a2c" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="34" r="3" fill="#2b2b3a"/><circle cx="40" cy="34" r="3" fill="#2b2b3a"/><path d="M30 41h4l-2 2zM32 43q-3 4-6 1M32 43q3 4 6 1M12 38l-8-2M12 43l-8 2M52 38l8-2M52 43l8 2" fill="#ff7d8a" ${s(2)}/>`,
  duck: `<path d="M8 40c0 14 12 18 24 18s24-6 24-20c-6 4-10 2-16 0z" fill="#fff" ${s()}/><circle cx="30" cy="22" r="14" fill="#fff" ${s()}/><path d="M16 22H4c0 6 6 8 13 7z" fill="#ff9f43" ${s(2.5)}/><circle cx="26" cy="19" r="2.800" fill="#2b2b3a"/><path d="M28 44q10 6 18-2" fill="none" ${s(2.5)}/>`,
  kite: `<path d="M32 4l20 20-20 24-20-24z" fill="#e8574a" ${s()}/><path d="M32 4v44M12 24h40" ${s(2)}/><path d="M32 14l10 10-10 12-10-12z" fill="#ffc93c"/><path d="M32 48q8 4 0 8t2 6" fill="none" ${s(2.5)}/>`,
});
const fishSvg = f => `<g transform="translate(32 32) scale(${f.size.toFixed(2)}) translate(-32 -32)"><path d="M46 32l14-12v24z" fill="${f.c[2]}" ${s(2.5)}/><path d="M30 18q8-10 14 0z" fill="${f.c[2]}" ${s(2.5)}/><path d="M4 33C12 14 38 14 48 32 38 50 12 50 4 33z" fill="${f.c[0]}" ${s()}/><path d="M9 38c9 9 27 8 36-3-10 4-26 5-36 3z" fill="${f.c[1]}"/><circle cx="15" cy="30" r="3.200" fill="#fff" ${s(1.5)}/><circle cx="15" cy="30" r="1.500" fill="#2b2b3a"/><path d="M22 25q4 7 0 14M29 24q4 4 0 8M35 28q4 4 0 8" fill="none" stroke="${f.c[2]}" stroke-width="2" stroke-linecap="round"/></g>`;
for (const f of FISH) ICONS['fish_' + f.id] = fishSvg(f);

// ---------- small parts ----------
const bar = (n, of) => `<div class="bar"><i style="width:${Math.min(100, 100 * n / of)}%"></i><b>${n}/${of}</b></div>`;
const hearts = pts => { const l = heartLevel(pts); return `<span class="hearts">${HEARTS.map((_, i) => `<i class="${i < l ? 'on' : ''}">${icon('heart', 15)}</i>`).join('')}</span>`; };
const prize = (coins, gems) => `<span class="prize">${coins ? icon('coin', 20) + `<b>${formatNum(coins)}</b>` : ''}${gems ? icon('gem', 20) + `<b>${gems}</b>` : ''}</span>`;
const btn = (act, text, kind = 'primary', off = false) => `<button class="ui-btn sbtn ${kind}" data-act="${act}" ${off ? 'disabled' : ''}>${text}</button>`;
const clock = ms => { const x = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0'); };
const date = ms => new Date(ms).toLocaleDateString(document.documentElement.lang || 'en', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const itemName = id => esc(t(ITEMS[id].name));

const GOAL = {
  orders: () => t('Finish orders on the board'), pay: () => t('Give coins for the school'), pet: () => t('Get a pet from the shop'), fish: () => t('Catch fish at the ghat'),
  sold: g => t('Sell {0}', t(ITEMS[g.item].name)), open: g => t(g.id === 'truck' ? 'Open the market cart' : 'Open the rice field'), home: () => t('Build a house in the shop'), hearts: () => t('Collect hearts from your friends'),
};

const PAGES = {
  orders: { name: 'Orders', icon: 'board', html(g) {
    const L = g.S.life;
    if (!g.boardOpen()) return `<p>${esc(t('The village board opens at level {0}.', BOARD_LEVEL))}</p>`;
    return `<p class="hint">${esc(t('Carry the goods, then tap Give. Friends pay more!'))}</p>` + L.orders.map((o, i) => {
      if (!o) return `<div class="ocard wait">${icon('board', 34)}<span>${esc(t('Next order in {0}', clock(L.nextAt[i] - Date.now())))}</span></div>`;
      const p = PERSON[o.who], hold = Math.min(g.holding(o.item), o.n - o.have);
      return `<div class="ocard"><div class="oface">${icon(o.who, 54)}</div><div class="om"><div class="cn">${esc(t(p.name))} ${hearts(L.hearts[o.who])}</div><div class="cd">“${esc(t(p.lines[o.line]))}”</div>
        <div class="oneed">${icon(o.item, 28)}<b>${itemName(o.item)} ${o.have}/${o.n}</b>${prize(o.coins, o.gems)}</div></div>
        <div class="obtn">${btn('give:' + i, esc(hold ? t('Give {0}', hold) : t('Give')), 'primary', !hold)}<button class="ui-btn skip" data-act="skip:${i}">${esc(t('Skip'))}</button></div></div>`;
    }).join('');
  } },
  story: { name: 'Story', icon: 'story', html(g) {
    const q = g.chapter(), n = g.S.life.ch;
    const past = CHAPTERS.slice(0, n).map((c, i) => `<div class="chap done">${icon(c.who, 30)}<span>${i + 1}. ${esc(t(c.title))}</span><em>${icon('check', 16)}</em></div>`).reverse().join('');
    if (!q) return `<div class="story"><div class="sface">${icon('dadi', 70)}</div><p>“${esc(t('The village is alive again, and it is all thanks to you.'))}”</p></div>${past}`;
    const c = q.c, pay = c.goal.type === 'pay';
    return `<div class="story"><div class="shead">${icon(c.who, 64)}<div><small>${esc(t('Chapter {0} of {1}', n + 1, CHAPTERS.length))}</small><h3>${esc(t(c.title))}</h3></div></div>${c.lines.map(l => `<p>“${esc(t(l))}”</p>`).join('')}
      <div class="sgoal"><b>${esc(GOAL[c.goal.type](c.goal))}</b>${bar(q.have, q.n)}</div><div class="srow">${prize(c.coins, c.gems)}${q.done ? btn('chapter', esc(t('Claim'))) : pay ? btn('pay', icon('coin', 20) + esc(t('Give')), 'primary', g.S.money < 1) : ''}</div></div>${past}`;
  } },
  fest: { name: 'Festival', icon: 'fest', html(g) {
    const F = g.fest, nx = nextFestival();
    const next = nx ? `<p class="hint">${esc(t('Next: {0} on {1}', t(nx.f.name), date(nx.start)))}</p>` : '';
    if (!F) return `<div class="fhead">${icon('fest', 70)}</div><p>${esc(t('No festival today, but the village is getting ready.'))}</p>${next}`;
    const f = F.f, st = g.festState(), days = Math.ceil((F.end - Date.now()) / 864e5);
    return `<div class="fhead">${icon(f.icon, 60)}<div><h3>${esc(t(f.name))}</h3><small>${esc(t('{0} days left', days))}</small></div></div><p>${esc(t(f.text))}</p>
      <div class="fitems">${f.items.map(i => `<span>${icon(i, 30)}<small>${itemName(i)}</small></span>`).join('')}<b>+${Math.round(FEST_BONUS * 100)}%</b></div>
      <p class="hint">${esc(t('Festival goods sold: 1 point each. Orders: {0}. Fish: {1}.', ORDER_POINTS, FISH_POINTS))}</p><div class="fpts">${icon('star', 28)}<b>${st.pts}</b></div>
      ${TIERS.map((x, i) => { const p = g.tierPrize(x); return `<div class="tier ${i < st.claimed ? 'done' : ''}"><span>${x.at}</span>${bar(Math.min(st.pts, x.at), x.at)}${prize(p.coins, p.gems)}${i < st.claimed ? `<em>${icon('check', 16)}</em>` : i === st.claimed && st.pts >= x.at ? btn('tier', esc(t('Claim'))) : ''}</div>`; }).join('')}${next}`;
  } },
  book: { name: 'Book', icon: 'book', html(g) {
    const L = g.S.life;
    return SECTIONS.map(sec => {
      const p = progress(L, sec), got = L.prizes[sec.id];
      return `<div class="bsec"><div class="bhead"><b>${esc(t(sec.name))}</b><span>${p.n}/${p.of}</span>${got ? `<em>${icon('check', 16)}</em>` : g.bookPrize(sec) ? btn('book:' + sec.id, esc(t('Claim'))) : prize(0, sec.gems)}</div><div class="bgrid">${sec.list().map(x => {
        const on = has(L, sec.id, x.id);
        return `<div class="bi ${on ? '' : 'no'}">${icon(x.icon, 40)}<small>${on ? esc(t(x.name)) : '?'}</small>${sec.id === 'people' ? hearts(L.hearts[x.id]) : ''}</div>`;
      }).join('')}</div></div>`;
    }).join('');
  } },
  friends: { name: 'Friends', icon: 'friends', html(g) {
    const L = g.S.life;
    return `<div class="fr"><label>${esc(t('Name of your farm'))}<input class="fin" data-in="name" maxlength="20" value="${esc(L.name)}" placeholder="${esc(t('My farm'))}"></label>
      <p>${esc(t('Send your farm to a friend. They can walk around in it!'))}</p><textarea class="fin" data-in="mine" readonly rows="3">${esc(friendLink(farmCode(g.S)))}</textarea><div class="two">${navigator.share ? btn('share', esc(t('Share my farm'))) : ''}${btn('copy', esc(t('Copy link')))}</div></div>
      <div class="fr"><label>${esc(t('Visit a friend'))}<textarea class="fin" data-in="code" rows="2" placeholder="${esc(t('Paste their link here'))}"></textarea></label>${btn('visit', esc(t('Visit')))}<p class="hint">${esc(t('A small gift waits at each new farm, three a day.'))}</p></div>`;
  } },
};

/** Opens the Village window. act.visit(friend) is called to go to a friend's farm. */
export function showVillage(ui, g, act, page) {
  const news = g.lifeNews();
  let cur = page || Object.keys(news).find(k => news[k]) || ui._villagePage || 'orders';
  const close = ui.showPanel('', '', [], 'villagep'), p = close.panel, body = p.querySelector('.body');
  const tabs = el('div', 'tabs'); p.insertBefore(tabs, body);
  let sig = '';
  const draw = (force) => {
    const P = PAGES[cur], n = g.lifeNews();
    const html = P.html(g), head = cur + JSON.stringify(n);
    if (!force && html + head === sig) return; sig = html + head;
    p.querySelector('h2').textContent = t(P.name);
    tabs.innerHTML = Object.entries(PAGES).map(([id, x]) => `<button class="ui-btn tab ${id === cur ? 'on' : ''} ${n[id] ? 'dot' : ''}" data-tab="${id}" aria-label="${esc(t(x.name))}">${icon(x.icon, 30)}</button>`).join('');
    const st = body.scrollTop; body.innerHTML = html; body.scrollTop = st;
    typingBoxes(body);
    const name = body.querySelector('[data-in=name]');
    if (name) name.onchange = () => { name.value = g.setName(name.value); body.querySelector('[data-in=mine]').value = friendLink(farmCode(g.S)); };
  };
  tabs.onclick = e => { const b = e.target.closest('[data-tab]'); if (!b) return; cur = ui._villagePage = b.dataset.tab; g.audio.play('tap'); body.scrollTop = 0; draw(true); };
  body.onclick = async e => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const [a, v] = b.dataset.act.split(':');
    if (a === 'give') g.giveOrder(+v);
    else if (a === 'skip') { g.skipOrder(+v); g.fillBoard(); }
    else if (a === 'chapter') { if (g.claimChapter() === 'close') { close(); return; } }
    else if (a === 'pay') g.payChapter();
    else if (a === 'tier') g.claimTier();
    else if (a === 'book') g.claimBook(v);
    else if (a === 'copy') {
      ui.toast(await copyBox(body.querySelector('[data-in=mine]')) ? t('Link copied! Send it to a friend.') : t('Press and hold the code to copy it.')); return;
    } else if (a === 'share') {
      try { await navigator.share({ title: 'Farming Life', text: t('Come and see my farm in Farming Life!'), url: friendLink(farmCode(g.S)) }); } // opens WhatsApp, Messenger...
      catch (err) { if (err.name !== 'AbortError') ui.toast(t('Sharing did not work here. Use Copy link.')); }
      return;
    } else if (a === 'visit') {
      const f = g.readFriend(body.querySelector('[data-in=code]').value);
      if (!f) { g.audio.play('error'); ui.toast(t('That code does not work. Copy all of it and try again.')); return; }
      b.disabled = true; act.visit(f); return;
    }
    draw(true);
  };
  draw(true);
  // order timers count down, and things change while the window is open (never while typing)
  const iv = setInterval(() => { if (!p.isConnected) { clearInterval(iv); return; } if (cur !== 'friends') draw(); }, 500);
  return close;
}

/** The fishing window: throw the line, wait for the float to dive, tap. */
export function showFishing(ui, g) {
  const close = ui.showPanel(t('Fishing'), `<div class="pond"><svg viewBox="0 0 300 190" preserveAspectRatio="xMidYMid slice"><rect width="300" height="190" fill="#bfe9f5"/><circle cx="246" cy="34" r="16" fill="#ffe08a"/><path d="M0 74q40-26 86-8t96-6 118 8v30H0z" fill="#8fcf6a"/><rect y="84" width="300" height="106" fill="#4cb8d6"/><g fill="none" stroke="#8fdcec" stroke-width="4" stroke-linecap="round"><path class="w1" d="M20 112h40M120 104h30M220 118h46"/><path class="w2" d="M60 150h50M180 158h40M30 176h26"/></g><ellipse cx="52" cy="140" rx="22" ry="8" fill="#5fae45"/><ellipse cx="262" cy="150" rx="24" ry="9" fill="#5fae45"/><path class="line" d="M300 20L150 120" stroke="#5a3e2b" stroke-width="1.500" fill="none"/><g class="rip" fill="none" stroke="#fff" stroke-width="2"><ellipse cx="150" cy="126" rx="18" ry="6"/><ellipse cx="150" cy="126" rx="30" ry="10"/></g><g class="flo"><path d="M150 96v12" stroke="#5a3e2b" stroke-width="3"/><circle cx="150" cy="118" r="11" fill="#fafafa" stroke="#5a3e2b" stroke-width="3"/><path d="M139 118a11 11 0 0 1 22 0z" fill="#e8574a" stroke="#5a3e2b" stroke-width="3"/></g></svg><div class="got"></div></div><p class="fmsg"></p><div class="baits"></div>`, [], 'fishp');
  const p = close.panel, q = x => p.querySelector(x), flo = q('.flo'), rip = q('.rip'), msg = q('.fmsg'), got = q('.got'), baits = q('.baits');
  const b = el('button', 'ui-btn pbtn primary'), row = el('div', 'btns'); row.appendChild(b); p.appendChild(row);
  let state = 'idle', c = null, t0 = 0, dipped = 0;
  const say = x => { msg.textContent = x; };
  const idle = () => { state = 'idle'; flo.style.opacity = rip.style.opacity = q('.line').style.opacity = 0; b.textContent = t('Throw the line'); };
  const bait = () => {
    const n = g.bait(), wait = n < BAIT_MAX ? ` <small>${clock(g.S.life.baitAt + BAIT_MS - Date.now())}</small>` : '';
    baits.innerHTML = `${esc(t('Bait'))}: <b>${n}/${BAIT_MAX}</b>${wait}`; if (state === 'idle') b.disabled = n <= 0;
  };
  const start = () => { // also the test hook: game.fishCast can fix the timing
    if (!g.useBait()) { g.audio.play('error'); return; }
    state = 'wait'; c = cast(Math.random); t0 = performance.now(); dipped = 0; got.innerHTML = '';
    flo.style.opacity = q('.line').style.opacity = 1; b.textContent = t('Pull!'); say(t('Wait until the float dives under...')); g.audio.play('splash');
  };
  b.onclick = () => {
    if (state === 'idle') { start(); bait(); return; }
    const x = (performance.now() - t0) / 1000;
    if (x >= c.bite && x <= c.bite + c.open) {
      const r = g.landFish();
      got.innerHTML = `<div class="catch">${icon('fish_' + r.fish.id, 120)}<b>${esc(t(r.fish.name))}</b>${prize(r.coins, 0)}${r.isNew ? `<em>${esc(t('New!'))}</em>` : ''}</div>`;
      say(t('What a catch!')); g.audio.play('happy');
    } else { say(t('Too early! The fish got scared.')); g.audio.play('sad'); }
    idle(); bait();
  };
  const tick = now => {
    if (!p.isConnected) return;
    if (state === 'wait') {
      const x = (now - t0) / 1000; let y = Math.sin(now / 350) * 2, r = 0;
      for (const n of c.nibbles) if (x > n && x < n + 0.3) { y = 5 * Math.sin((x - n) / 0.3 * Math.PI); r = 0.5; if (dipped < n) { dipped = n; g.audio.play('tick'); } }
      if (x >= c.bite) { y = 26; r = 1; if (dipped < c.bite) { dipped = c.bite; g.audio.play('drop'); say(t('Now! Pull!')); } }
      flo.setAttribute('transform', `translate(0 ${y.toFixed(1)})`); rip.style.opacity = r; b.classList.toggle('bite', x >= c.bite);
      if (x > c.bite + c.open) { say(t('It swam away. Try again!')); idle(); }
    } else b.classList.remove('bite');
    requestAnimationFrame(tick);
  };
  const iv = setInterval(() => { if (!p.isConnected) clearInterval(iv); else bait(); }, 500);
  idle(); bait(); say(t('Throw the line, then pull when the float dives.')); requestAnimationFrame(tick);
  return close;
}

/** The shop: decorations, house and pets on three pages. */
export function showShop3(ui, g, decos) {
  const close = ui.showPanel(t('Shop'), '', [], 'shopp'), p = close.panel, body = p.querySelector('.body'), tabs = el('div', 'tabs wide'); p.insertBefore(tabs, body);
  let cur = 'deco';
  const L = g.S.life, S = g.S;
  const lists = {
    deco: () => decos(draw),
    home: () => HOMES.map((h, i) => ({ icon: 'house', name: t(h.name), desc: t('The farm works {0} more hours while you are away', (i + 1) * HOME_HOURS), cost: h.cost, currency: 'money', owned: L.home > i, locked: i > L.home, canAfford: i === L.home && S.money >= h.cost, onBuy: () => { if (g.buyHome()) close(); } })),
    pets: () => PETS.map(x => { const own = L.pets.includes(x.id); return { icon: x.id, name: t(x.name), desc: t(x.desc), cost: x.cost, currency: x.currency, owned: own && L.pet === x.id, use: own && L.pet !== x.id, canAfford: own || S[x.currency] >= x.cost, onBuy: () => { g.buyPet(x.id); draw(); } }; }),
  };
  const names = { deco: ['Decorations', 'paint'], home: ['House', 'house'], pets: ['Pets', 'dog'] };
  function draw() {
    tabs.innerHTML = Object.entries(names).map(([id, [n, ic]]) => `<button class="ui-btn tab ${id === cur ? 'on' : ''}" data-tab="${id}">${icon(ic, 26)}<span>${esc(t(n))}</span></button>`).join('');
    const list = lists[cur](), st = body.scrollTop;
    body.innerHTML = '<div class="upg">' + list.map((u, i) => {
      const b = u.owned ? `<button class="ui-btn buy max"><span class="num">${esc(t('Owned'))}</span></button>` : u.use ? `<button class="ui-btn buy" data-i="${i}"><span class="num">${esc(t('Call'))}</span></button>`
        : `<button class="ui-btn buy ${u.canAfford ? '' : 'no'}" data-i="${i}">${icon(u.currency === 'gems' ? 'gem' : 'coin', 22)}<span class="num">${formatNum(u.cost)}</span></button>`;
      return `<div class="card ${u.locked ? 'locked' : ''}"><div class="ci">${icon(u.icon, 40)}</div><div class="cm"><div class="cn">${esc(u.name)}</div><div class="cd">${esc(u.desc || '')}</div></div>${b}</div>`;
    }).join('') + '</div>'; body.scrollTop = st;
    body.querySelectorAll('.buy[data-i]').forEach(x => x.onclick = () => { const u = list[+x.dataset.i]; if (u.canAfford) u.onBuy(); else g.audio.play('error'); });
  }
  tabs.onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { cur = b.dataset.tab; g.audio.play('tap'); body.scrollTop = 0; draw(); } };
  draw(); return close;
}
