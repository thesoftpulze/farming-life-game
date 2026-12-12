// The Daily window: today's tasks on one page, the 7-day gift on the other.
import { t } from '../i18n.js';
import { icon, esc, el, formatNum } from './ui.js';
import './panels.js'; // its icons (board, fishing)
import { TASK_LEVEL, STREAK_MAX, msToMidnight } from '../game/tasks.js';

const PIC = { harvest: 'hand', stock: 'bag', orders: 'board', fish: 'fishing' };
const prize = (coins, gems) => `<span class="prize">${coins ? icon('coin', 20) + `<b>${formatNum(coins)}</b>` : ''}${gems ? icon('gem', 20) + `<b>${gems}</b>` : ''}</span>`;
const left = () => { const m = Math.ceil(msToMidnight() / 6e4); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };

function tasksHtml(g) {
  const T = g.tasks();
  if (!T) return `<div class="fhead">${icon('gift', 70)}</div><p>${esc(t('Daily tasks open at level {0}.', TASK_LEVEL))}</p>`;
  const got = T.list.filter(q => q.got).length, p = g.taskChest(T), days = T.streak + (T.chest ? 0 : 1);
  return `<p class="hint">${esc(t('New tasks in {0} hours', left()))}</p>` + T.list.map((q, i) => {
    const have = q.got ? q.n : g.taskHave(q);
    return `<div class="task ${q.got ? 'done' : ''}"><div class="ti">${icon(q.type === 'sell' ? q.item : PIC[q.type], 38)}</div><div class="tm"><b>${esc(g.taskText(q))}</b><div class="bar"><i style="width:${100 * have / q.n}%"></i><b>${have}/${q.n}</b></div></div>
      ${q.got ? `<em>${icon('check', 18)}</em>` : have >= q.n ? `<button class="ui-btn sbtn primary" data-i="${i}">${esc(t('Claim'))}</button>` : prize(T.coins, 0)}</div>`;
  }).join('') + `<div class="chest ${got === 3 && !T.chest ? 'ready' : ''}">${icon('gift', 64)}<div><b>${esc(T.chest ? t('All done for today! Come back tomorrow.') : t('Finish all three for the big prize'))}</b><div>${prize(p.coins, p.gems)}</div></div>
    ${!T.chest && got === 3 ? `<button class="ui-btn sbtn primary" data-i="chest">${esc(t('Open'))}</button>` : `<span class="cnt">${got}/3</span>`}</div>
    <div class="streak">${Array.from({ length: STREAK_MAX }, (_, i) => `<i class="${i < Math.min(T.streak, STREAK_MAX) ? 'on' : ''}">${icon('star', 24)}</i>`).join('')}</div>
    <p class="hint">${esc(T.chest ? t('Days in a row: {0}. Three new tasks tomorrow!', T.streak) : t('Day {0} in a row. Each day adds a gem, up to {1}.', days, STREAK_MAX))}</p>`;
}
function giftHtml(g) {
  const days = g.dailyList();
  return `<div class="daily">${days.map(d => `<div class="dday ${d.claimed ? 'got' : ''} ${d.today ? 'today' : ''} ${d.day === 7 ? 'big' : ''}"><div class="dn">${esc(t('Day {0}', d.day))}</div>${icon(d.icon, d.day === 7 ? 46 : 34)}<div class="num da">${esc(d.amountText)}</div>${d.claimed ? `<div class="dck">${icon('check', 18)}</div>` : ''}</div>`).join('')}</div>
    ${g.dailyCanClaim() ? `<button class="ui-btn pbtn primary" data-i="gift">${esc(t('Claim'))}</button>` : `<p class="hint">${esc(t('Come back tomorrow'))}</p>`}`;
}

export function showDailyTasks(ui, g) {
  const close = ui.showPanel(t('Daily'), '', [], 'dailyp'), p = close.panel, body = p.querySelector('.body'), tabs = el('div', 'tabs wide'); p.insertBefore(tabs, body);
  let cur = g.dailyCanClaim() && !g.taskNews() ? 'gift' : 'tasks', sig = '';
  const draw = () => {
    const html = cur === 'tasks' ? tasksHtml(g) : giftHtml(g), dots = { tasks: g.taskNews(), gift: g.dailyCanClaim() }, s = cur + html + JSON.stringify(dots);
    if (s === sig) return; sig = s;
    tabs.innerHTML = [['tasks', 'Tasks', 'check'], ['gift', 'Gift', 'calendar']].map(([id, n, ic]) => `<button class="ui-btn tab ${id === cur ? 'on' : ''} ${dots[id] ? 'dot' : ''}" data-tab="${id}">${icon(ic, 26)}<span>${esc(t(n))}</span></button>`).join('');
    const st = body.scrollTop; body.innerHTML = html; body.scrollTop = st;
  };
  tabs.onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { cur = b.dataset.tab; g.audio.play('tap'); body.scrollTop = 0; draw(); } };
  body.onclick = e => {
    const b = e.target.closest('[data-i]'); if (!b) return;
    const v = b.dataset.i;
    if (v === 'gift') { g.claimDaily(); if (g.tasks()) cur = 'tasks'; }
    else if (v === 'chest') { const r = g.claimChest(); if (r) ui.toast(t('+{0} coins +{1} gems', formatNum(r.coins), r.gems)); }
    else g.claimTask(+v);
    draw();
  };
  draw();
  const iv = setInterval(() => { if (p.isConnected) draw(); else clearInterval(iv); }, 500); // helpers keep selling meanwhile
  return close;
}
