// Farm game HTML overlay UI. Original style, inline SVG icons only.
import { t } from '../i18n.js';
const O = '#5a3e2b';
const s = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const ICONS = {
  dadi: `<path d="M6 62C4 30 12 8 32 8s28 22 26 54z" fill="#faf6ee" ${s()}/><path d="M11 60C10 34 17 15 32 15s22 19 21 45" fill="none" stroke="#d94040" stroke-width="4"/><circle cx="32" cy="37" r="15" fill="#d9a06b" ${s(2.5)}/><path d="M17 33c3-13 27-13 30 0-5-6-10-8-15-8s-10 2-15 8z" fill="#c9c3bb"/><g fill="#fff" fill-opacity=".45" ${s(2)}><circle cx="25.500" cy="38" r="5"/><circle cx="38.500" cy="38" r="5"/></g><path d="M30.500 38h3" ${s(2)}/><circle cx="25.500" cy="38" r="1.9" fill="#2b2b3a"/><circle cx="38.500" cy="38" r="1.9" fill="#2b2b3a"/><path d="M27 46q5 4 10 0" fill="none" ${s(2)}/>`,
  farmer: `<circle cx="32" cy="38" r="18" fill="#d9a06b" ${s()}/><path d="M15 34c2-12 32-12 34 0c-6-5-28-5-34 0z" fill="#2a1d18"/><path d="M4 28l28-20 28 20z" fill="#e6c47e" ${s()}/><circle cx="25" cy="39" r="2.6" fill="#2b2b3a"/><circle cx="39" cy="39" r="2.6" fill="#2b2b3a"/><ellipse cx="20" cy="46" rx="3.5" ry="2.2" fill="#e8836b"/><ellipse cx="44" cy="46" rx="3.5" ry="2.2" fill="#e8836b"/><path d="M28 46q4 3 8 0" fill="none" ${s(2)}/><path d="M18 55q14 6 28 0" fill="none" stroke="#d94040" stroke-width="5"/>`,
  coin: `<circle cx="32" cy="32" r="24" fill="#ffc93c" ${s()}/><circle cx="32" cy="32" r="16" fill="none" stroke="#e0a419" stroke-width="3"/><path d="M32 22v20M27 27h8M27 37h8" ${s(4)} fill="none" stroke="#c98a10"/>`,
  gem: `<path d="M18 14h28l10 14-24 26L8 28z" fill="#c77dff" ${s()}/><path d="M8 28h48M24 14l-4 14 12 26 12-26-4-14" fill="none" ${s(2)}/><path d="M22 18l-4 8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  carrot: `<path d="M22 22c8-4 18-2 20 6L22 56c-4 3-8 0-7-4z" fill="#ff8c2e" ${s()}/><path d="M30 20c-2-8 0-12 4-14M34 22c4-6 10-8 16-6M36 26c6 0 12 4 14 8" fill="none" stroke="#5fbf4a" stroke-width="5" stroke-linecap="round"/><path d="M24 34l6 2M22 44l5 1" ${s(2)}/>`,
  wheat: `<path d="M32 58V14" ${s()}/><g fill="#f2c45a" ${s(2.5)}><ellipse cx="25" cy="22" rx="5" ry="8" transform="rotate(-25 25 22)"/><ellipse cx="39" cy="22" rx="5" ry="8" transform="rotate(25 39 22)"/><ellipse cx="25" cy="35" rx="5" ry="8" transform="rotate(-25 25 35)"/><ellipse cx="39" cy="35" rx="5" ry="8" transform="rotate(25 39 35)"/><ellipse cx="32" cy="12" rx="5" ry="8"/></g>`,
  corn: `<path d="M20 58c-2-14 2-24 8-28M44 58c2-14-2-24-8-28" fill="#7fcf5b" ${s()}/><rect x="23" y="8" width="18" height="40" rx="9" fill="#ffd84a" ${s()}/><path d="M28 16v28M36 16v28M24 24h16M24 32h16M24 40h16" stroke="#e0a419" stroke-width="2"/><path d="M14 58c4-12 10-18 18-14 8-4 14 2 18 14z" fill="#7fcf5b" ${s()}/>`,
  tomato: `<circle cx="32" cy="36" r="20" fill="#ff5b4a" ${s()}/><path d="M22 18l10 6 10-6-4 8 8 2-14 2-14-2 8-2z" fill="#5fbf4a" ${s(2.5)}/><ellipse cx="24" cy="32" rx="4" ry="6" fill="#fff" opacity=".5"/>`,
  strawberry: `<path d="M14 24c4-6 32-6 36 0 2 14-8 30-18 32C22 54 12 38 14 24z" fill="#ff4f6a" ${s()}/><path d="M18 22l6-10 8 8 8-8 6 10-14 4z" fill="#5fbf4a" ${s(2.5)}/><g fill="#ffe08a"><circle cx="24" cy="32" r="2"/><circle cx="34" cy="30" r="2"/><circle cx="42" cy="34" r="2"/><circle cx="28" cy="42" r="2"/><circle cx="38" cy="42" r="2"/><circle cx="32" cy="50" r="2"/></g>`,
  pumpkin: `<ellipse cx="32" cy="38" rx="24" ry="18" fill="#ff9a2e" ${s()}/><path d="M32 20c-8 0-10 36 0 36M32 20c8 0 10 36 0 36" fill="none" ${s(2.5)}/><path d="M30 21c0-6 2-10 6-12" stroke="#5fbf4a" stroke-width="6" stroke-linecap="round"/>`,
  egg: `<path d="M32 8c12 0 20 20 20 32a20 18 0 0 1-40 0C12 28 20 8 32 8z" fill="#fff3dc" ${s()}/><ellipse cx="25" cy="28" rx="4" ry="7" fill="#fff"/>`,
  milk: `<path d="M22 6h20v8l6 10v32a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V24l6-10z" fill="#fff" ${s()}/><path d="M16 34h32v14H16z" fill="#7cc8f2" ${s(2.5)}/><path d="M22 14h20" ${s(2.5)}/>`,
  wool: `<g fill="#fdf7ee" ${s()}><circle cx="22" cy="36" r="12"/><circle cx="42" cy="36" r="12"/><circle cx="32" cy="24" r="13"/><circle cx="32" cy="42" r="12"/></g><path d="M26 26c4-3 8-3 12 0" fill="none" ${s(2)}/>`,
  rice: `<path d="M30 60C30 38 26 24 12 16M32 60C33 36 38 22 52 14M31 60V20" fill="none" stroke="#7fb83f" stroke-width="4" stroke-linecap="round"/><g fill="#f0b83a" ${s(2)}><ellipse cx="11" cy="20" rx="4" ry="7" transform="rotate(25 11 20)"/><ellipse cx="18" cy="26" rx="4" ry="7" transform="rotate(20 18 26)"/><ellipse cx="9" cy="33" rx="4" ry="7" transform="rotate(15 9 33)"/><ellipse cx="53" cy="20" rx="4" ry="7" transform="rotate(-25 53 20)"/><ellipse cx="46" cy="26" rx="4" ry="7" transform="rotate(-20 46 26)"/><ellipse cx="55" cy="33" rx="4" ry="7" transform="rotate(-15 55 33)"/><ellipse cx="31" cy="12" rx="4.500" ry="8"/><ellipse cx="25" cy="22" rx="4" ry="7" transform="rotate(20 25 22)"/><ellipse cx="38" cy="22" rx="4" ry="7" transform="rotate(-20 38 22)"/></g>`,
  rice_flour: `<path d="M12 34C14 14 50 14 52 34z" fill="#fffdf6" ${s()}/><path d="M6 34h52c0 14-10 22-18 22H24C16 56 6 48 6 34z" fill="#c8703f" ${s()}/><path d="M14 42q18 8 36 0" fill="none" stroke="#fff3d6" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/>`,
  pitha: `<path d="M4 46c10-12 46-12 56 0-10 14-46 14-56 0z" fill="#5fae45" ${s()}/><path d="M12 44C12 18 52 18 52 44c-8 6-32 6-40 0z" fill="#fffaf0" ${s()}/><path d="M22 27c4-8 16-8 20 0 0 6-20 6-20 0z" fill="#9a5426" ${s(2.5)}/><path d="M27 25l4 2M35 24l3 2" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/><path d="M26 13q-4-4 0-8M38 13q-4-4 0-8" fill="none" stroke="#b9b2a6" stroke-width="2.500" stroke-linecap="round"/>`,
  rosh: `<path d="M20 20h24v7c8 4 12 10 12 17 0 10-10 14-24 14S8 54 8 44c0-7 4-13 12-17z" fill="#b5673a" ${s()}/><ellipse cx="32" cy="20" rx="13" ry="5" fill="#f0a63c" ${s(2.5)}/><path d="M18 18C18 2 46 2 46 18" fill="none" ${s(2.5)}/><path d="M16 42q16 8 32 0" fill="none" stroke="#fff3d6" stroke-width="3" stroke-dasharray="1 6" stroke-linecap="round"/>`,
  patishapta: `<path d="M4 46c10-12 46-12 56 0-10 14-46 14-56 0z" fill="#5fae45" ${s()}/><g fill="#ffe2a8" ${s()}><rect x="10" y="34" width="44" height="13" rx="6.500"/><rect x="14" y="21" width="36" height="13" rx="6.500"/></g><g fill="#9a5426"><circle cx="15" cy="40.500" r="4"/><circle cx="19" cy="27.500" r="4"/></g><path d="M28 27h6M40 28h4M26 40h7M40 41h6" stroke="#d99a3e" stroke-width="3" stroke-linecap="round"/>`,
  chitoi: `<path d="M6 32h52c0 16-10 24-18 24H24C16 56 6 48 6 32z" fill="#4a86c5" ${s()}/><ellipse cx="32" cy="32" rx="26" ry="9" fill="#fffdf6" ${s()}/><g fill="#f3d9a6" ${s(2)}><ellipse cx="22" cy="30" rx="8" ry="5"/><ellipse cx="41" cy="30" rx="8" ry="5"/><ellipse cx="32" cy="35" rx="8" ry="4.500"/></g><path d="M24 18q-4-4 0-9M38 18q-4-4 0-9" fill="none" stroke="#b9b2a6" stroke-width="2.500" stroke-linecap="round"/>`,
  flour: `<path d="M18 18c0-6 28-6 28 0l6 34c0 6-40 6-40 0z" fill="#f2e1c0" ${s()}/><path d="M18 18c6 4 22 4 28 0" fill="none" ${s(2.5)}/><path d="M26 36l6-8 6 8-6 8z" fill="#f2c45a" ${s(2)}/>`,
  bread: `<path d="M10 30c0-14 44-14 44 0 0 4-3 5-5 5v15H15V35c-2 0-5-1-5-5z" fill="#e8a24c" ${s()}/><path d="M22 28l4 6M32 26l2 8M42 28l-2 6" ${s(2.5)}/>`,
  cheese: `<path d="M8 40L44 18l12 10v20H8z" fill="#ffd84a" ${s()}/><path d="M8 40h48" ${s(2.5)}/><circle cx="22" cy="46" r="3" fill="#e0a419"/><circle cx="40" cy="34" r="3" fill="#e0a419"/><circle cx="46" cy="46" r="2.5" fill="#e0a419"/>`,
  jam: `<rect x="16" y="20" width="32" height="36" rx="8" fill="#d6345a" ${s()}/><rect x="14" y="10" width="36" height="10" rx="4" fill="#f2e1c0" ${s()}/><rect x="22" y="30" width="20" height="14" rx="4" fill="#fff6e0" ${s(2)}/>`,
  star: `<path d="M32 6l8 16 18 3-13 12 3 18-16-9-16 9 3-18L6 25l18-3z" fill="#ffc93c" ${s()}/><path d="M24 26l6-1" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  lock: `<path d="M20 30v-8a12 12 0 0 1 24 0v8" fill="none" ${s(5)}/><rect x="12" y="28" width="40" height="28" rx="8" fill="#ffc93c" ${s()}/><circle cx="32" cy="40" r="4" fill="${O}"/><path d="M32 42v6" ${s(4)}/>`,
  heart: `<path d="M32 54C10 40 8 28 12 20c4-8 16-8 20 2 4-10 16-10 20-2 4 8 2 20-20 34z" fill="#ff5b6e" ${s()}/><ellipse cx="20" cy="24" rx="3" ry="5" fill="#fff" opacity=".6"/>`,
  speed: `<path d="M8 44a24 24 0 0 1 48 0z" fill="#fff" ${s()}/><path d="M32 44l12-14" ${s(4)}/><circle cx="32" cy="44" r="4" fill="${O}"/><path d="M14 40h4M46 40h4M20 26l3 3M44 26l-3 3M32 22v4" ${s(2.5)}/>`,
  bag: `<path d="M14 24h36l-4 32H18z" fill="#c98a4b" ${s()}/><path d="M24 24v-6a8 8 0 0 1 16 0v6" fill="none" ${s()}/><path d="M24 36h16" ${s(2.5)}/>`,
  hand: `<path d="M24 8a4 4 0 0 1 8 0v20l2-1a4 4 0 0 1 8 0v2a4 4 0 0 1 8 2v20c0 6-6 10-12 10h-6c-6 0-9-3-12-8l-8-12a4 4 0 0 1 6-5l6 6z" fill="#fff" ${s()}/><path d="M34 27v10M42 29v8" ${s(2.5)}/>`,
  settings: `<path d="M28 6h8l2 7 6 3 7-3 5 6-4 6 1 7 6 4-2 8-7 1-4 5 1 7-7 4-5-6h-6l-5 6-7-4 1-7-4-5-7-1-2-8 6-4 1-7-4-6 5-6 7 3 6-3z" fill="#9fb4c2" ${s()}/><circle cx="32" cy="32" r="9" fill="#fff6e0" ${s()}/>`,
  mission: `<rect x="12" y="10" width="40" height="46" rx="6" fill="#fff" ${s()}/><rect x="24" y="6" width="16" height="9" rx="3" fill="#3fb8af" ${s(2.5)}/><path d="M20 28l4 4 6-7M20 42l4 4 6-7M36 30h10M36 44h10" fill="none" ${s(3)}/>`,
  sound: `<path d="M10 26h10l12-10v32L20 38H10z" fill="#fff" ${s()}/><path d="M40 24a10 10 0 0 1 0 16M46 18a18 18 0 0 1 0 28" fill="none" ${s()}/>`,
  music: `<path d="M24 46V14l26-6v32" fill="none" ${s(4)}/><ellipse cx="18" cy="46" rx="8" ry="6" fill="#3fb8af" ${s()}/><ellipse cx="44" cy="40" rx="8" ry="6" fill="#3fb8af" ${s()}/><path d="M24 20l26-6" ${s(4)}/>`,
  close: `<path d="M18 18l28 28M46 18L18 46" stroke="#fff" stroke-width="9" stroke-linecap="round"/>`,
  check: `<path d="M14 34l12 12 24-26" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
  arrow: `<path d="M32 58V24M18 34l14-18 14 18" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M32 58V24M18 34l14-18 14 18" fill="none" stroke="#3fb8af" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  truck: `<path d="M8 30c0-20 34-20 34 0z" fill="#e6c47e" ${s()}/><rect x="6" y="30" width="38" height="8" rx="2" fill="#b07a45" ${s()}/><path d="M44 34h16" ${s()}/><circle cx="25" cy="44" r="12" fill="#f0d59a" ${s()}/><path d="M25 32v24M13 44h24M17 36l16 16M33 36l-16 16" ${s(2)}/><circle cx="25" cy="44" r="3" fill="#5a3e2b"/>`,
  mango: `<path d="M34 14C50 14 58 28 54 42c-4 12-18 18-30 14C10 52 6 38 14 28c5-7 12-14 20-14z" fill="#f7b733" ${s()}/><path d="M36 20c10 1 14 10 12 18" fill="none" stroke="#f08a3c" stroke-width="6" stroke-linecap="round"/><path d="M34 14c0-4 1-6 3-9" fill="none" ${s(4)}/><path d="M37 9c6-6 14-4 14-4s-3 8-14 4z" fill="#5fbf4a" ${s(2.5)}/>`,
  amshotto: `<path d="M8 44l24 12 24-12-24-11z" fill="#c96a1a" ${s()}/><path d="M8 34l24 12 24-12-24-11z" fill="#e08a24" ${s()}/><path d="M8 24l24 12 24-12L32 13z" fill="#f5a83a" ${s()}/><path d="M22 18l22 11" stroke="#fff3d6" stroke-width="4"/>`,
  tea_leaf: `<path d="M32 58V30" ${s(4)} fill="none"/><path d="M32 36C20 38 8 30 8 16c14-1 24 6 24 20z" fill="#4c9a3a" ${s()}/><path d="M32 36c12 2 24-6 24-20-14-1-24 6-24 20z" fill="#67b548" ${s()}/><path d="M32 30c-6-8-5-18 0-25 5 7 6 17 0 25z" fill="#a5d860" ${s()}/>`,
  tea: `<path d="M12 26h32v14c0 10-6 16-16 16S12 50 12 40z" fill="#fff" ${s()}/><path d="M44 30h5a7 7 0 0 1 0 14h-6" fill="none" ${s()}/><ellipse cx="28" cy="27" rx="16" ry="5" fill="#a8491c" ${s(2.5)}/><path d="M22 18q-4-5 0-10M34 18q-4-5 0-10" fill="none" stroke="#b9a58a" stroke-width="3.500" stroke-linecap="round"/>`,
  dudh_cha: `<path d="M14 24h36l-6 32H20z" fill="#b8643c" ${s()}/><path d="M17 40h30" stroke="#d98a5c" stroke-width="3"/><ellipse cx="32" cy="24" rx="18" ry="6" fill="#e6b583" ${s()}/><path d="M26 15q-4-5 0-10M38 15q-4-5 0-10" fill="none" stroke="#b9a58a" stroke-width="3.500" stroke-linecap="round"/>`,
  boat: `<path d="M4 36q28 10 56 0-4 18-16 18H20Q8 54 4 36z" fill="#7a4e35" ${s()}/><path d="M18 39c0-22 24-22 24 0z" fill="#e0b55c" ${s()}/><path d="M50 8L44 46" ${s(3.5)}/><path d="M4 60q7-5 14 0t14 0 14 0 14 0" fill="none" stroke="#4cc3e0" stroke-width="4" stroke-linecap="round"/>`,
  apple: `<circle cx="24" cy="38" r="16" fill="#ff5b4a" ${s()}/><circle cx="40" cy="38" r="16" fill="#ff5b4a" ${s()}/><path d="M24 38a16 16 0 0 0 16 0" fill="#ff5b4a"/><path d="M32 24c0-6 2-10 4-14" ${s(4)} fill="none"/><path d="M36 16c6-6 14-4 14-4s-2 8-12 8z" fill="#5fbf4a" ${s(2.5)}/><ellipse cx="20" cy="32" rx="3" ry="5" fill="#fff" opacity=".5"/>`,
  juice: `<path d="M18 18h28l-4 38H22z" fill="#fff" ${s()}/><path d="M20 30h24l-3 24H23z" fill="#ff9a2e"/><path d="M18 18h28l-4 38H22z" fill="none" ${s()}/><path d="M36 18l6-12" ${s(4)}/><circle cx="46" cy="20" r="7" fill="#ffd84a" ${s(2.5)}/>`,
  honey: `<path d="M16 24h32v26a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8z" fill="#ffb627" ${s()}/><rect x="14" y="14" width="36" height="10" rx="4" fill="#c98a4b" ${s()}/><path d="M20 24c0 6 4 6 4 10s4 4 4 0v-6c0-2 4-2 4 0v4c0 3 4 3 4 0v-8" fill="#ffd84a" ${s(2)}/>`,
  fish: `<path d="M8 32c8-12 28-14 40 0-12 14-32 12-40 0z" fill="#7cc8f2" ${s()}/><path d="M46 32l12-10v20z" fill="#7cc8f2" ${s()}/><circle cx="18" cy="30" r="2.6" fill="${O}"/><path d="M28 24c3 5 3 11 0 16" fill="none" ${s(2)}/>`,
  piggy: `<ellipse cx="32" cy="36" rx="22" ry="17" fill="#ffb3c1" ${s()}/><path d="M18 22l-2-10 10 6M40 18l8-6-2 10" fill="#ffb3c1" ${s(2.5)}/><ellipse cx="50" cy="38" rx="6" ry="5" fill="#ff8fa6" ${s(2.5)}/><circle cx="40" cy="30" r="2.4" fill="${O}"/><rect x="26" y="19" width="12" height="4" rx="2" fill="${O}"/><path d="M20 50v6M40 50v6" ${s(5)}/>`,
  sad: `<circle cx="32" cy="32" r="24" fill="#9fd0ff" ${s()}/><circle cx="24" cy="28" r="3" fill="${O}"/><circle cx="40" cy="28" r="3" fill="${O}"/><path d="M22 46q10-10 20 0" fill="none" ${s()}/><path d="M42 34c-2 4-2 7 0 8s3-4 0-8z" fill="#4a9fff"/>`,
  wheel: `<circle cx="32" cy="32" r="26" fill="#fff" ${s()}/><path d="M32 32V6A26 26 0 0 1 58 32zM32 32V58A26 26 0 0 1 6 32z" fill="#ffc93c"/><path d="M32 32H58A26 26 0 0 1 32 58zM32 32H6A26 26 0 0 1 32 6z" fill="#3fb8af"/><circle cx="32" cy="32" r="26" fill="none" ${s()}/><circle cx="32" cy="32" r="6" fill="#ff5b6e" ${s(2.5)}/>`,
  gift: `<rect x="10" y="26" width="44" height="30" rx="4" fill="#ff5b6e" ${s()}/><rect x="6" y="18" width="52" height="12" rx="4" fill="#ff7b8a" ${s()}/><path d="M32 18v38" stroke="#ffd84a" stroke-width="8"/><path d="M32 18c-8-12-20-8-14-2 2 2 8 2 14 2 6 0 12 0 14-2 6-6-6-10-14 2z" fill="#ffd84a" ${s(2.5)}/>`,
  calendar: `<rect x="8" y="12" width="48" height="44" rx="8" fill="#fff" ${s()}/><path d="M8 20a8 8 0 0 1 8-8h32a8 8 0 0 1 8 8v6H8z" fill="#ff5b6e" ${s()}/><path d="M20 6v10M44 6v10" ${s(4)}/><g fill="#3fb8af"><rect x="16" y="32" width="8" height="7" rx="2"/><rect x="28" y="32" width="8" height="7" rx="2"/><rect x="40" y="32" width="8" height="7" rx="2"/><rect x="16" y="43" width="8" height="7" rx="2"/><rect x="28" y="43" width="8" height="7" rx="2" fill="#ffc93c"/></g>`,
  sun: `<g ${s(4)}><path d="M32 4v8M32 52v8M4 32h8M52 32h8M12 12l6 6M46 46l6 6M12 52l6-6M46 18l6-6"/></g><circle cx="32" cy="32" r="14" fill="#ffd84a" ${s()}/>`,
  moon: `<path d="M40 8a24 24 0 1 0 16 34A20 20 0 0 1 40 8z" fill="#ffe9a0" ${s()}/><circle cx="26" cy="36" r="3" fill="#e0c46a"/><circle cx="34" cy="46" r="2" fill="#e0c46a"/>`,
  rain: `<path d="M16 38a10 10 0 0 1 2-20 14 14 0 0 1 26-2 10 10 0 0 1 4 22z" fill="#fff" ${s()}/><path d="M22 46l-3 8M32 46l-3 8M42 46l-3 8" stroke="#4a9fff" stroke-width="4" stroke-linecap="round"/>`,
  fog: `<path d="M18 30a10 10 0 0 1 2-18 13 13 0 0 1 24-2 10 10 0 0 1 4 20z" fill="#fff" ${s()}/><path d="M10 40h38M18 49h38M12 58h30" fill="none" stroke="#8fa9b5" stroke-width="5" stroke-linecap="round"/>`,
  storm: `<path d="M16 36a10 10 0 0 1 2-20 14 14 0 0 1 26-2 10 10 0 0 1 4 22z" fill="#8d9bb0" ${s()}/><path d="M34 30l-12 16h9l-4 14 14-18h-9l6-12z" fill="#ffd84a" ${s(2.5)}/>`,
  fruit: `<ellipse cx="32" cy="38" rx="19" ry="17" fill="#f5b53a" ${s()}/><path d="M32 21V12" ${s()}/><path d="M33 14q12-8 18 0-10 8-18 0z" fill="#6cc551" ${s(2.5)}/>`,
  leaf: `<path d="M10 54C8 30 24 10 54 10c0 30-20 46-44 44z" fill="#7fcf5b" ${s()}/><path d="M12 52C24 40 34 30 46 18" fill="none" ${s(2.5)}/>`,
  paint: `<path d="M32 8C16 8 6 20 6 32s10 24 22 24c4 0 6-2 6-5 0-4-4-5-4-9s3-6 8-6h6c8 0 12-6 12-12C56 14 46 8 32 8z" fill="#f2d3a8" ${s()}/><circle cx="20" cy="26" r="5" fill="#ff5b6e"/><circle cx="32" cy="18" r="5" fill="#ffc93c"/><circle cx="44" cy="24" r="5" fill="#3fb8af"/><circle cx="18" cy="40" r="5" fill="#c77dff"/>`,
  flag: `<path d="M14 58V8" ${s(4)}/><path d="M16 10c10-4 16 4 26 0 4-2 8-2 12 0v24c-4-2-8-2-12 0-10 4-16-4-26 0z" fill="#3fb8af" ${s()}/><circle cx="32" cy="22" r="5" fill="#ff5b6e"/>`,
  graphics: `<rect x="6" y="12" width="52" height="36" rx="6" fill="#bfe8ff" ${s()}/><path d="M10 44l14-16 10 10 8-6 12 12z" fill="#7fcf5b" ${s(2)}/><circle cx="44" cy="22" r="5" fill="#ffd84a"/><path d="M22 56h20M32 48v8" ${s()}/>`,
  video: `<rect x="6" y="14" width="40" height="36" rx="8" fill="#ff5b6e" ${s()}/><path d="M46 26l12-8v28l-12-8z" fill="#ff5b6e" ${s()}/><path d="M20 24l14 8-14 8z" fill="#fff" ${s(2)}/>`,
  pumpkin_lantern: `<ellipse cx="32" cy="38" rx="24" ry="18" fill="#ff9a2e" ${s()}/><path d="M30 21c0-6 2-10 6-12" stroke="#5fbf4a" stroke-width="6" stroke-linecap="round"/><path d="M18 32l6-5 4 6zM46 32l-6-5-4 6zM20 42q12 10 24 0l-4 2-4-3-4 3-4-3-4 3z" fill="#ffd84a" ${s(2)}/>`,
  tree: `<rect x="27" y="38" width="10" height="20" rx="3" fill="#a0714a" ${s()}/><circle cx="32" cy="26" r="18" fill="#5fbf4a" ${s()}/><circle cx="24" cy="22" r="4" fill="#8fdc6a"/><circle cx="38" cy="30" r="3" fill="#ff5b4a"/><circle cx="26" cy="34" r="3" fill="#ff5b4a"/>`,
  worker: `<circle cx="32" cy="36" r="17" fill="#b97a4a" ${s()}/><path d="M15 30c3-10 31-10 34 0z" fill="#2a1d18"/><path d="M14 28h36" stroke="#3f9e4a" stroke-width="6" stroke-linecap="round"/><circle cx="26" cy="37" r="2.4" fill="#2b2b3a"/><circle cx="38" cy="37" r="2.4" fill="#2b2b3a"/><path d="M28 44q4 3 8 0" fill="none" ${s(2)}/><path d="M16 62c0-10 8-12 16-12s16 2 16 12z" fill="#ff8a2a" ${s()}/>`,
};
export function icon(id, size = 32) {
  const b = ICONS[id] || ICONS.star;
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">${b}</svg>`;
}
export function formatNum(n) {
  n = Math.floor(n || 0); const a = Math.abs(n);
  const f = (v, u) => (v >= 100 ? Math.floor(v) : Math.floor(v * 10) / 10) + u;
  if (a >= 1e12) return f(n / 1e12, 'T'); if (a >= 1e9) return f(n / 1e9, 'B');
  if (a >= 1e6) return f(n / 1e6, 'M'); if (a >= 1e4) return f(n / 1e3, 'K');
  if (a >= 1e3) return f(n / 1e3, 'K');
  return String(n);
}
export const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
export const esc = v => String(v).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

class Counter {
  constructor(parent, ic) {
    this.e = el('div', 'counter', icon(ic, 30) + '<span class="num">0</span>');
    this.n = this.e.querySelector('.num'); parent.appendChild(this.e); this.v = 0; this.shown = 0; this.raf = 0;
  }
  set(v) {
    if (v > this.v) { this.e.classList.remove('pulse'); void this.e.offsetWidth; this.e.classList.add('pulse'); }
    this.v = v; const from = this.shown, t0 = performance.now();
    cancelAnimationFrame(this.raf);
    const step = t => { const k = Math.min(1, (t - t0) / 400); this.shown = from + (v - from) * (1 - (1 - k) ** 3); this.n.textContent = formatNum(this.shown); if (k < 1) this.raf = requestAnimationFrame(step); };
    this.raf = requestAnimationFrame(step);
  }
}

class Labels {
  constructor(root) { this.root = root; this.pool = new Map(); this.used = new Set(); }
  begin() { this.used.clear(); }
  _get(key, cls) {
    let o = this.pool.get(key);
    if (!o || o.cls !== cls) { if (o) o.e.remove(); o = { e: el('div', 'lbl ' + cls), cls, sig: '', vis: true }; this.root.appendChild(o.e); this.pool.set(key, o); }
    if (!o.vis) { o.e.style.display = ''; o.vis = true; }
    this.used.add(key); return o;
  }
  _pos(o, x, y) { o.e.style.transform = `translate3d(${x | 0}px,${y | 0}px,0)`; }
  bubble(key, x, y, iconId, count, happy, mood) {
    const o = this._get(key, 'bubble'); const sig = iconId + '|' + count + '|' + !!happy + '|' + (mood || '');
    if (o.sig !== sig) {
      o.sig = sig; o.e.classList.toggle('happy', !!happy && !mood); o.e.classList.toggle('sad', mood === 'sad'); o.e.classList.toggle('tip', mood === 'tip');
      o.e.innerHTML = mood === 'sad' ? icon('sad', 32) : mood === 'tip' ? icon('coin', 24) + icon('heart', 24)
        : icon(happy ? 'heart' : iconId, 30) + (happy ? '' : `<span class="num">x${count}</span>`);
    }
    this._pos(o, x, y);
  }
  price(key, x, y, iconId, label, remaining, frac) {
    const o = this._get(key, 'price'); const sig = iconId + '|' + label + '|' + remaining;
    if (o.sig !== sig) {
      o.sig = sig;
      if (!o.bar) o.e.innerHTML = '<div class="pl"></div><div class="pr"><span class="pi"></span>' + icon('coin', 20) + '<span class="num"></span></div><div class="bar"><i></i></div>';
      o.bar = o.e.querySelector('.bar i');
      o.e.querySelector('.pl').textContent = label; o.e.querySelector('.pi').innerHTML = iconId ? icon(iconId, 22) : '';
      o.e.querySelector('.pr .num').textContent = formatNum(remaining);
    }
    o.bar.style.transform = `scaleX(${Math.max(0, Math.min(1, frac))})`; o.bar.style.transformOrigin = 'left'; o.bar.style.width = '100%';
    this._pos(o, x, y);
  }
  tag(key, x, y, html) {
    const o = this._get(key, 'tagw'); if (o.sig !== html) { o.sig = html; o.e.innerHTML = `<div class="tag">${html}</div>`; }
    this._pos(o, x, y);
  }
  timer(key, x, y, frac, iconId) {
    const o = this._get(key, 'timer');
    if (o.sig !== iconId) { o.sig = iconId; o.e.innerHTML = `<svg width="40" height="40" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#fff6e0" stroke="#5a3e2b" stroke-width="3"/><circle class="arc" cx="20" cy="20" r="13" fill="none" stroke="#3fb8af" stroke-width="6" stroke-dasharray="81.7" transform="rotate(-90 20 20)"/>${iconId ? `<g transform="translate(11 11) scale(.28)">${ICONS[iconId] || ''}</g>` : ''}</svg>`; o.arc = o.e.querySelector('.arc'); }
    o.arc.style.strokeDashoffset = (81.7 * (1 - Math.max(0, Math.min(1, frac)))).toFixed(1);
    this._pos(o, x, y);
  }
  end() { for (const [k, o] of this.pool) if (!this.used.has(k) && o.vis) { o.vis = false; o.e.style.display = 'none'; } }
}

export class UI {
  constructor(rootEl) {
    this.root = rootEl; rootEl.classList.add('ui-root');
    this.onMissionClick = null; this.onUpgradesClick = null; this.onSettingsClick = null;
    this.vig = el('div', 'vignette'); rootEl.appendChild(this.vig);
    this.onDailyClick = null; this.onWheelClick = null; this.onShopClick = null; this.onWheelTick = null; this._badges = {};
    this.lblLayer = el('div'); rootEl.appendChild(this.lblLayer);
    this.labels = new Labels(this.lblLayer);
    const tr = el('div', 'hud-tr'); rootEl.appendChild(tr);
    this.money = new Counter(tr, 'coin'); this.gems = new Counter(tr, 'gem');
    this.clock = el('button', 'clock'); rootEl.appendChild(this.clock); this.setClock(0.5, {});
    this.clock.onclick = () => this._weatherText && this.toast(this._weatherText);
    this.seasonChip = el('button', 'season-chip'); rootEl.appendChild(this.seasonChip);
    this.seasonChip.onclick = () => this._season && this.toast(this._seasonInfo());
    const tl = el('div', 'hud-tl'); rootEl.appendChild(tl);
    this.av = el('div', 'avatar', `<svg class="ring" viewBox="0 0 62 62"><circle cx="31" cy="31" r="28" fill="#5a3e2b"/><circle cx="31" cy="31" r="26" fill="none" stroke="#e3cfa3" stroke-width="5"/><circle class="xp" cx="31" cy="31" r="26" fill="none" stroke="#ffc93c" stroke-width="5" stroke-linecap="round" stroke-dasharray="163.4" stroke-dashoffset="163.4" transform="rotate(-90 31 31)" style="transition:stroke-dashoffset .4s"/></svg><div class="face">${icon('farmer', 40)}</div><div class="lvl"><span class="num">1</span></div>`);
    tl.appendChild(this.av);
    const sb = el('button', 'ui-btn round-btn', icon('settings', 30)); sb.onclick = () => this.onSettingsClick && this.onSettingsClick(); tl.appendChild(sb);
    const side = el('div', 'side-l'); const ub = el('button', 'ui-btn round-btn', icon('speed', 40));
    ub.onclick = () => this.onUpgradesClick && this.onUpgradesClick(); side.appendChild(ub); side.appendChild(el('div', 'cap num', esc(t('Upgrades')))); rootEl.appendChild(side);
    for (const [name, ic, label, cb] of [['daily', 'calendar', t('Daily'), 'onDailyClick'], ['wheel', 'wheel', t('Wheel'), 'onWheelClick'], ['shop', 'paint', t('Shop'), 'onShopClick']]) {
      const b = el('button', 'ui-btn round-btn mini', icon(ic, 32)); b.onclick = () => this[cb] && this[cb]();
      side.appendChild(b); side.appendChild(el('div', 'cap num', esc(label))); this._badges[name] = b;
    }
    const right = el('div', 'side-r'), vb = el('button', 'ui-btn round-btn', icon('village', 42)); // village life, on the right
    vb.onclick = () => this.onVillage && this.onVillage(); right.appendChild(vb); right.appendChild(el('div', 'cap num', esc(t('Village')))); rootEl.appendChild(right); this._badges.village = vb;
    this.act = el('button', 'ui-btn action'); this.act.onclick = () => this._act && this._act.on(); rootEl.appendChild(this.act);
    this.mis = el('button', 'ui-btn mission hidden', '<div class="mi"></div><div class="mt"><div class="mtext"></div><div class="bar"><i></i><b></b></div></div><div class="claimtxt">' + esc(t('Claim')) + '</div>');
    this.mis.onclick = () => this.onMissionClick && this.onMissionClick(); rootEl.appendChild(this.mis);
    this.dadi = el('div', 'dadi', `<div class="df">${icon('dadi', 60)}</div><div class="dt"><b>${esc(t('Dadi'))}</b><span></span></div><button class="ui-btn db"></button>`); rootEl.appendChild(this.dadi);
    this.dadi.querySelector('.db').onclick = () => this._dadiBtn && this._dadiBtn();
    this.fxLayer = el('div'); rootEl.appendChild(this.fxLayer);
    this.hand = el('div', 'thand', `<div>${icon('hand', 56)}</div>`); rootEl.appendChild(this.hand);
    this.modalLayer = el('div'); rootEl.appendChild(this.modalLayer);
    this._toastEl = null; this._upg = null;
    this._key = e => { if (e.key === 'Escape' && this._closeTop) this._closeTop(); };
    addEventListener('keydown', this._key);
  }
  setMoney(n) { this.money.set(n); }
  setGems(n) { this.gems.set(n); }
  setLevel(level, frac) {
    this.av.querySelector('.lvl .num').textContent = level;
    this.av.querySelector('.xp').style.strokeDashoffset = (163.4 * (1 - Math.max(0, Math.min(1, frac || 0)))).toFixed(1);
  }
  setMission(m) {
    if (!m) { this.mis.classList.add('hidden'); return; }
    this.mis.classList.remove('hidden');
    const done = Math.min(m.done, m.goal);
    this.mis.querySelector('.mi').innerHTML = icon(m.icon || 'mission', 30);
    this.mis.querySelector('.mtext').textContent = m.text;
    this.mis.querySelector('.bar i').style.width = (m.goal ? 100 * done / m.goal : 0) + '%';
    this.mis.querySelector('.bar b').textContent = `${done}/${m.goal}`;
    this.mis.classList.toggle('claim', m.done >= m.goal);
  }
  // Dadi's speech bubble at the bottom: { key, text, button, onButton }, or null to hide it.
  say(m) {
    this._dadiBtn = m && m.onButton;
    const sig = m ? m.key + '|' + m.text : '';
    if (this._dadiSig === sig) return; this._dadiSig = sig;
    this.dadi.classList.remove('show'); if (!m) return;
    this.dadi.querySelector('span').textContent = m.text;
    this.dadi.querySelector('.db').textContent = m.button;
    void this.dadi.offsetWidth; // restart the pop animation
    this.dadi.classList.add('show');
  }
  // One big button for the thing you stand next to: { key, icon, text, on }, or null.
  setAction(a) {
    this._act = a; const sig = a ? a.key + a.text : '';
    if (this._actSig === sig) return; this._actSig = sig;
    this.act.classList.toggle('show', !!a); if (a) this.act.innerHTML = icon(a.icon, 34) + `<span>${esc(a.text)}</span>`;
  }
  iconHtml(id, size) { return icon(id, size); }
  // Visiting a friend: hide everything that belongs to your own farm.
  setVisiting(title, backText, onBack) {
    this.root.classList.add('visiting');
    const b = el('div', 'visitbar', `<b>${esc(title)}</b><button class="ui-btn sbtn primary">${esc(backText)}</button>`);
    b.querySelector('button').onclick = onBack; this.root.appendChild(b);
  }
  get modalOpen() { return this.modalLayer.childElementCount > 0; }
  toast(text) {
    if (this._toastEl) this._toastEl.remove();
    const t = this._toastEl = el('div', 'toast'); t.textContent = text; this.root.appendChild(t);
    setTimeout(() => { t.remove(); if (this._toastEl === t) this._toastEl = null; }, 2200);
  }
  floatText(x, y, text, kind = 'coin') {
    const f = el('div', 'float num ' + kind); f.textContent = text;
    f.style.transform = `translate3d(${x | 0}px,${y | 0}px,0) translateX(-50%)`;
    this.fxLayer.appendChild(f); setTimeout(() => f.remove(), 1000);
  }
  hudTarget(kind) {
    const r = (kind === 'gems' ? this.gems : this.money).e.getBoundingClientRect();
    return { x: r.left + 22, y: r.top + r.height / 2 };
  }
  flyIcon(fromX, fromY, iconId, toKind = 'money') {
    const f = el('div', 'fly', icon(iconId, 28)); this.fxLayer.appendChild(f);
    const to = this.hudTarget(toKind), t0 = performance.now(), D = 650;
    const cx = (fromX + to.x) / 2 + (Math.random() - .5) * 120, cy = Math.min(fromY, to.y) - 60;
    const step = t => {
      const k = Math.min(1, (t - t0) / D), e = k * k * (3 - 2 * k), u = 1 - e;
      const x = u * u * fromX + 2 * u * e * cx + e * e * to.x, y = u * u * fromY + 2 * u * e * cy + e * e * to.y;
      f.style.transform = `translate3d(${x}px,${y}px,0) scale(${1 + .4 * Math.sin(k * Math.PI)})`;
      if (k < 1) requestAnimationFrame(step); else { f.remove(); const c = toKind === 'gems' ? this.gems : this.money; c.e.classList.remove('pulse'); void c.e.offsetWidth; c.e.classList.add('pulse'); }
    };
    requestAnimationFrame(step);
  }
  showPanel(title, bodyHtml, buttons = [], extraCls = '') {
    const bd = el('div', 'backdrop');
    const p = el('div', 'panel ' + extraCls, `<h2>${esc(title)}</h2><button class="ui-btn x">${icon('close', 22)}</button><div class="body">${bodyHtml}</div>`);
    if (buttons.length) {
      const bs = el('div', 'btns');
      for (const b of buttons) {
        const kind = b.kind || 'primary';
        const be = el('button', 'ui-btn pbtn ' + kind, (kind === 'ad' ? icon('star', 24) : '') + esc(b.text));
        be.onclick = () => { if (b.onClick && b.onClick() === false) return; close(); };
        bs.appendChild(be);
      }
      p.appendChild(bs);
    }
    bd.appendChild(p); this.modalLayer.appendChild(bd);
    const prev = this._closeTop; let closed = false;
    const close = () => { if (closed) return; closed = true; bd.remove(); if (this._closeTop === close) this._closeTop = prev; if (p === this._upgPanel) this._upgPanel = null; };
    bd.addEventListener('pointerdown', e => { if (e.target === bd) close(); });
    p.querySelector('.x').onclick = close;
    this._closeTop = close; close.panel = p; return close;
  }
  _upgHtml(list) {
    return '<div class="upg">' + list.map((u, i) => {
      const max = u.maxLevel > 0 && u.level >= u.maxLevel; // maxLevel 0 = repeatable (no levels)
      const pips = !u.maxLevel ? '' : Array.from({ length: Math.min(u.maxLevel, 10) }, (_, j) => `<i class="${j < Math.round(u.level * Math.min(u.maxLevel, 10) / u.maxLevel) ? 'on' : ''}"></i>`).join('');
      const btn = max ? `<button class="ui-btn buy max"><span class="num">${esc(t('MAX'))}</span></button>`
        : `<button class="ui-btn buy ${u.canAfford ? '' : 'no'}" data-i="${i}">${icon(u.currency === 'gems' ? 'gem' : 'coin', 22)}<span class="num">${formatNum(u.cost)}</span></button>`;
      return `<div class="card"><div class="ci">${icon(u.icon, 40)}</div><div class="cm"><div class="cn">${esc(u.name)} ${u.maxLevel ? `<small>${esc(t('Lv {0}', u.level))}</small>` : ''}</div><div class="cd">${esc(u.desc || '')}</div><div class="pips">${pips}</div></div>${btn}</div>`;
    }).join('') + '</div>';
  }
  showUpgrades(list) {
    let p = this._upgPanel;
    if (!p) { const c = this.showPanel(t('Upgrades'), '', []); p = this._upgPanel = c.panel; }
    const body = p.querySelector('.body'), st = body.scrollTop;
    body.innerHTML = this._upgHtml(list); body.scrollTop = st;
    body.querySelectorAll('.buy[data-i]').forEach(b => b.onclick = () => { const u = list[+b.dataset.i]; if (u.canAfford && u.onBuy) u.onBuy(); });
  }
  showOffline(amount, onCollect, onDouble) {
    return this.showPanel(t('Welcome back!'), `<div>${esc(t('Your farm kept working while you were away'))}</div><div class="big-amt">${icon('coin', 52)}<span class="num">${formatNum(amount)}</span></div>`,
      [{ text: t('Collect'), kind: 'primary', onClick: onCollect }, { text: t('x2 (watch video)'), kind: 'ad', onClick: onDouble }]);
  }
  showLevelUp(level, rewardsText, onClose) {
    const cols = ['#ffc93c', '#3fb8af', '#ff5b6e', '#c77dff', '#7fcf5b'];
    let conf = '<div class="confetti">';
    for (let i = 0; i < 36; i++) conf += `<i style="left:${Math.random() * 100}%;background:${cols[i % 5]};animation-duration:${1.6 + Math.random() * 1.8}s;animation-delay:${-Math.random() * 3}s"></i>`;
    const close = this.showPanel(t('Level Up!'), `<div class="star">${icon('star', 120)}<span class="num">${level}</span></div><div>${esc(rewardsText || '')}</div>`, [{ text: t('Great!'), kind: 'primary', onClick: onClose }], 'lvlup');
    close.panel.parentNode.insertAdjacentHTML('afterbegin', conf + '</div>');
    return close;
  }
  showSettings(state, h = {}) {
    const st = { sound: !!state.sound, music: !!state.music, lowGfx: !!state.lowGfx };
    const row = (k, ic, name) => `<div class="set-row"><div class="l">${icon(ic, 30)}${esc(name)}</div><button class="ui-btn tog ${st[k] ? 'on' : ''}" data-k="${k}"></button></div>`;
    const langs = state.langs || [];
    const langHtml = langs.length ? `<div class="set-row col"><div class="l">${icon('flag', 30)}${esc(t('Language'))}</div><div class="chips">${langs.map(l => `<button class="ui-btn chip ${l.code === state.lang ? 'on' : ''}" data-c="${esc(l.code)}">${esc(l.name)}</button>`).join('')}</div></div>` : '';
    const resetBtn = `<button class="ui-btn pbtn danger reset">${esc(t('Reset farm'))}</button>`;
    const close = this.showPanel(t('Settings'), row('sound', 'sound', t('Sound')) + row('music', 'music', t('Music')) + row('lowGfx', 'graphics', t('Low graphics')) + langHtml + (h.onAccount ? `<button class="ui-btn pbtn primary ac">${esc(t('Account'))}</button>` : '') + (h.onBackup ? `<button class="ui-btn pbtn primary bk">${esc(t('Save backup'))}</button>` : '') + `<div class="rs">${resetBtn}</div>`, []);
    const body = close.panel.querySelector('.body');
    body.querySelectorAll('.tog').forEach(b => b.onclick = () => {
      const k = b.dataset.k; st[k] = !st[k]; b.classList.toggle('on', st[k]);
      const f = k === 'sound' ? h.onSound : k === 'music' ? h.onMusic : h.onLowGfx; f && f(st[k]);
    });
    body.querySelectorAll('.chip').forEach(c => c.onclick = () => {
      body.querySelectorAll('.chip').forEach(o => o.classList.toggle('on', o === c));
      h.onLang && h.onLang(c.dataset.c);
    });
    const ac = body.querySelector('.ac'); if (ac) ac.onclick = () => { close(); h.onAccount(); };
    const bk = body.querySelector('.bk'); if (bk) bk.onclick = () => { close(); h.onBackup(); };
    const rs = body.querySelector('.rs');
    const ask = () => {
      rs.innerHTML = `<div style="margin-bottom:8px;font-weight:800">${esc(t('Are you sure? All progress will be lost.'))}</div><div style="display:flex;gap:10px"><button class="ui-btn pbtn secondary no">${esc(t('No'))}</button><button class="ui-btn pbtn danger yes">${esc(t('Yes, reset'))}</button></div>`;
      rs.querySelector('.no').onclick = () => { rs.innerHTML = resetBtn; rs.querySelector('.reset').onclick = ask; };
      rs.querySelector('.yes').onclick = () => { close(); h.onReset && h.onReset(); };
    };
    rs.querySelector('.reset').onclick = ask;
    return close;
  }
  showWheel(segments, spinsLeft, onSpin, onWatchAd) {
    const n = segments.length, a = 360 / n, R = 100;
    const pt = (deg, r) => { const k = (deg - 90) * Math.PI / 180; return `${(110 + r * Math.cos(k)).toFixed(1)} ${(110 + r * Math.sin(k)).toFixed(1)}`; };
    let svg = `<svg class="wsvg" viewBox="0 0 220 220"><g class="wrot">`;
    segments.forEach((sg, i) => {
      const a0 = i * a - a / 2, a1 = a0 + a, mid = i * a;
      svg += `<path d="M110 110L${pt(a0, R)}A${R} ${R} 0 0 1 ${pt(a1, R)}z" fill="${sg.color || (i % 2 ? '#ffe9a0' : '#bfeee9')}" stroke="${O}" stroke-width="3"/>`;
      // icon with the words under it, one or two lines; turned back while the wheel turns, so it always reads upright
      const [w1, ...w2] = sg.label.split(' '), line = (y, w) => `<text y="${y}" text-anchor="middle" class="wl${w.length > 6 ? ' sm' : ''}">${esc(w)}</text>`;
      svg += `<g transform="translate(${pt(mid, 69)})"><g class="wup"><g transform="translate(-12 -23) scale(.375)">${ICONS[sg.icon] || ICONS.star}</g>${line(9, w1)}${line(18.5, w2.join(' '))}</g></g>`;
    });
    svg += `</g><circle cx="110" cy="110" r="${R}" fill="none" stroke="${O}" stroke-width="6"/><circle cx="110" cy="110" r="14" fill="#ff5b6e" stroke="${O}" stroke-width="4"/></svg><div class="wptr"></div>`;
    const close = this.showPanel(t('Lucky Wheel'), `<div class="wheel">${svg}</div><div class="wres"></div>`, [], 'wheelp');
    const p = close.panel, rot = p.querySelector('.wrot'), ups = p.querySelectorAll('.wup'), res = p.querySelector('.wres');
    const bs = el('div', 'btns'); p.appendChild(bs);
    let cur = 0, busy = false, left = spinsLeft;
    const btns = () => {
      bs.innerHTML = '';
      if (left > 0) {
        const b = el('button', 'ui-btn pbtn primary', esc(t('Spin')) + ` <small>(${left})</small>`);
        b.onclick = spin; bs.appendChild(b);
      } else {
        const b = el('button', 'ui-btn pbtn ad', icon('video', 24) + esc(t('Free spin (watch video)')));
        b.onclick = () => { if (busy) return; if (onWatchAd) { busy = true; Promise.resolve(onWatchAd()).then(r => { busy = false; if (r !== false) { left = 1; btns(); } }); } };
        bs.appendChild(b);
      }
    };
    const spin = () => {
      if (busy) return;
      const idx = onSpin ? onSpin() : -1;
      if (idx == null || idx < 0) return;
      busy = true; left = Math.max(0, left - 1); res.textContent = '';
      bs.querySelectorAll('button').forEach(b => b.disabled = true);
      const from = cur, jitter = (Math.random() - .5) * a * .6;
      const to = from - (from % 360) + 360 * 5 + (360 - idx * a) % 360 + jitter;
      const t0 = performance.now(), D = 3500; let lastSeg = Math.floor((from + a / 2) / a);
      const step = now => {
        const k = Math.min(1, (now - t0) / D), e = 1 - (1 - k) ** 4;
        cur = from + (to - from) * e; rot.setAttribute('transform', `rotate(${cur.toFixed(2)} 110 110)`); ups.forEach(u => u.setAttribute('transform', `rotate(${(-cur).toFixed(2)})`));
        const sg = Math.floor((cur + a / 2) / a); if (sg !== lastSeg) { lastSeg = sg; this.onWheelTick && this.onWheelTick(); }
        if (k < 1) requestAnimationFrame(step);
        else { busy = false; res.innerHTML = `${icon(segments[idx].icon, 34)}<span class="num">${esc(t('You won {0}!', segments[idx].label))}</span>`; btns(); }
      };
      requestAnimationFrame(step);
    };
    btns();
    return close;
  }
  _shopHtml(list) {
    return '<div class="upg">' + list.map((u, i) => {
      const btn = u.owned ? `<button class="ui-btn buy max"><span class="num">${esc(t('Owned'))}</span></button>`
        : `<button class="ui-btn buy ${u.canAfford ? '' : 'no'}" data-i="${i}">${icon(u.currency === 'gems' ? 'gem' : 'coin', 22)}<span class="num">${formatNum(u.cost)}</span></button>`;
      return `<div class="card"><div class="ci">${icon(u.icon, 40)}</div><div class="cm"><div class="cn">${esc(u.name)}</div><div class="cd">${esc(u.desc || '')}</div></div>${btn}</div>`;
    }).join('') + '</div>';
  }
  showShop(title, list) {
    let p = this._shopPanel;
    if (!p || !p.isConnected) { const c = this.showPanel(title, '', []); p = this._shopPanel = c.panel; }
    else p.querySelector('h2').textContent = title;
    const body = p.querySelector('.body'), st = body.scrollTop;
    body.innerHTML = this._shopHtml(list); body.scrollTop = st;
    body.querySelectorAll('.buy[data-i]').forEach(b => b.onclick = () => { const u = list[+b.dataset.i]; if (u.canAfford && u.onBuy) u.onBuy(); });
  }
  // Day or night, the weather now (or faded: coming soon) and fruit left to find. Tap it for a sentence.
  setClock(dayFrac, w) {
    this._weatherText = w.text;
    const night = dayFrac < 0.22 || dayFrac > 0.78;
    const sig = [night, w.kind, w.soon, w.fruit].join('|');
    if (this._clockSig === sig) return; this._clockSig = sig;
    this.clock.innerHTML = icon(night ? 'moon' : 'sun', 24) + (w.kind ? icon(w.kind, 24) : w.soon ? `<span class="soon">${icon(w.soon, 24)}</span>` : '') + (w.fruit ? icon('fruit', 24) + `<b>${w.fruit}</b>` : '');
    this.clock.classList.toggle('night', night);
  }
  // Screen y for a label at (x, y), moved just below the mission box if it would sit behind it.
  clearOfMission(x, y) {
    const b = this.mis.getBoundingClientRect(); // all zero while hidden
    const hidden = b.height && x > b.left - 70 && x < b.right + 70 && y > b.top - 20 && y < b.bottom + 22;
    return hidden ? b.bottom + 22 : y;
  }
  // Season pill under the clock: icon + name; tap it for the bonus crops and days left.
  setSeason(s, msLeft) {
    this._season = s; this._seasonLeft = msLeft;
    if (this._seasonSig === s.id) return; this._seasonSig = s.id;
    this.seasonChip.innerHTML = icon(s.icon, 22) + '<span>' + esc(t(s.name + ' (' + s.en + ')')) + '</span>';
  }
  _seasonInfo() {
    const s = this._season, d = Math.ceil(this._seasonLeft / 86400000);
    const crops = s.crops.map(c => t(c.charAt(0).toUpperCase() + c.slice(1))).join(', ');
    return t('{0}: {1} grow faster and sell for 20% more.', t(s.name + ' (' + s.en + ')'), crops) + (d > 0 ? ' ' + t('{0} days left', d) : '');
  }
  setBadge(name, on) { const b = this._badges[name]; if (b) b.classList.toggle('dot', !!on); }
  flash(kind = 'unlock') {
    const f = el('div', 'flash ' + kind); this.fxLayer.appendChild(f);
    setTimeout(() => f.remove(), kind === 'rain' ? 1400 : 700);
  }
  setVignette(amount) { this.vig.style.opacity = Math.max(0, Math.min(1, amount || 0)).toFixed(3); }
  joystickHtml() { return '<div class="joy"><div class="knob"></div></div>'; }
  setTutorialHand(x, y, visible) {
    this.hand.classList.toggle('show', !!visible);
    if (visible) this.hand.style.transform = `translate3d(${x | 0}px,${y | 0}px,0)`;
  }
}
