// Game content and balance. Map: x = east, z = south (toward the camera). Road runs along z = 9.5.

export const ITEMS = {
  carrot: { name: 'Carrot', price: 2 },
  wheat: { name: 'Wheat', price: 3 },
  egg: { name: 'Egg', price: 6 },
  corn: { name: 'Corn', price: 7 },
  flour: { name: 'Flour', price: 10 },
  bread: { name: 'Bread', price: 18 },
  milk: { name: 'Milk', price: 13 },
  tomato: { name: 'Tomato', price: 18 },
  cheese: { name: 'Cheese', price: 36 },
  wool: { name: 'Wool', price: 32 },
  strawberry: { name: 'Strawberry', price: 26 },
  jam: { name: 'Jam', price: 60 },
  pumpkin: { name: 'Pumpkin', price: 75 },
  rice: { name: 'Rice', price: 15 },
  rice_flour: { name: 'Rice flour', price: 24 },
  pitha: { name: 'Pitha', price: 42 },
  rosh: { name: 'Rosh', price: 22 },
  patishapta: { name: 'Patishapta', price: 80 },
  chitoi: { name: 'Milk chitoi', price: 95 },
  apple: { name: 'Apple', price: 45 },
  juice: { name: 'Juice', price: 110 },
  honey: { name: 'Honey', price: 130 },
  fish: { name: 'Fish', price: 95 },
  // from across the river
  mango: { name: 'Mango', price: 150 },
  amshotto: { name: 'Amshotto', price: 270 },
  tea_leaf: { name: 'Tea leaves', price: 75 },
  tea: { name: 'Tea', price: 230 },
  dudh_cha: { name: 'Milk tea', price: 360 },
};

export const CROPS = {
  carrot: { grow: 5 }, wheat: { grow: 7 }, corn: { grow: 10 }, rice: { grow: 11 }, tomato: { grow: 13 }, strawberry: { grow: 15 }, pumpkin: { grow: 20 }, apple: { grow: 18 }, mango: { grow: 20 }, tea_leaf: { grow: 14 },
};

// Every building/area. kind: field | stall | pen | workshop | hut | truck
// cost 0 = owned from the start. after = id that must be unlocked before this pad shows up.
// pad = where the unlock pad sits (defaults to the building position).
export const PLACES = [
  { id: 'field_carrot', kind: 'field', crop: 'carrot', x: -12, z: -1, cost: 0 },
  { id: 'stall_carrot', kind: 'stall', item: 'carrot', x: -13, z: 5.2, cost: 0 },
  { id: 'field_wheat', kind: 'field', crop: 'wheat', x: -7, z: -1, cost: 20, after: 'stall_carrot' },
  { id: 'stall_wheat', kind: 'stall', item: 'wheat', x: -7.5, z: 5.2, cost: 30, after: 'field_wheat' },
  { id: 'coop', kind: 'pen', model: 'coop', animal: 'chicken', feed: 'wheat', out: 'egg', time: 5, animals: 3, x: -1.5, z: -2, cost: 70, after: 'stall_wheat' },
  { id: 'stall_egg', kind: 'stall', item: 'egg', x: -2, z: 5.2, cost: 80, after: 'coop' },
  { id: 'field_corn', kind: 'field', crop: 'corn', x: 4.5, z: -1, cost: 110, after: 'stall_egg' },
  { id: 'stall_corn', kind: 'stall', item: 'corn', x: 3.5, z: 5.2, cost: 140, after: 'field_corn' },
  { id: 'helper_hut', kind: 'hut', model: 'helper_hut', x: -17.5, z: -1.5, cost: 200, after: 'stall_corn' },
  { id: 'mill', kind: 'workshop', model: 'mill', in: 'wheat', out: 'flour', time: 2.5, x: -12, z: -8.5, cost: 300, after: 'stall_corn' },
  { id: 'bakery', kind: 'workshop', model: 'bakery', in: 'flour', out: 'bread', time: 3.5, x: -6.5, z: -8.5, cost: 330, after: 'mill' },
  { id: 'stall_bread', kind: 'stall', item: 'bread', x: 9, z: 5.2, cost: 430, after: 'bakery' },
  { id: 'barn', kind: 'pen', model: 'barn', animal: 'cow', feed: 'corn', out: 'milk', time: 7, animals: 2, x: 1.5, z: -9, cost: 500, after: 'stall_bread' },
  { id: 'stall_milk', kind: 'stall', item: 'milk', x: 14.5, z: 5.2, cost: 520, after: 'barn' },
  { id: 'truck', kind: 'truck', model: 'truck', x: -19, z: 6.2, cost: 650, after: 'stall_milk' },
  // rice quarter by the pond (west): rice -> dhenki -> rice flour -> pitha
  { id: 'field_rice', kind: 'field', crop: 'rice', x: -24.7, z: -1, cost: 700, after: 'truck' },
  { id: 'stall_rice', kind: 'stall', item: 'rice', x: -31, z: 5.2, cost: 720, after: 'field_rice' },
  { id: 'dhenki', kind: 'workshop', model: 'dhenki', in: 'rice', out: 'rice_flour', time: 3, x: -30.5, z: -1, cost: 760, after: 'stall_rice' },
  { id: 'pitha_kitchen', kind: 'workshop', model: 'pitha_kitchen', in: 'rice_flour', out: 'pitha', time: 4, x: -31, z: -8.5, cost: 780, after: 'dhenki' },
  { id: 'stall_pitha', kind: 'stall', item: 'pitha', x: -25, z: 5.2, cost: 800, after: 'pitha_kitchen' },
  // more pitha (in2 = second ingredient): date-palm juice, patishapta and chitoi in milk
  { id: 'date_palm', kind: 'source', model: 'date_palm', out: 'rosh', time: 4.5, x: -37.5, z: -1, cost: 1250, after: 'stall_pitha' },
  { id: 'stall_rosh', kind: 'stall', item: 'rosh', x: -36.5, z: 5.2, cost: 1300, after: 'date_palm' },
  { id: 'patishapta_kitchen', kind: 'workshop', model: 'patishapta_kitchen', in: 'rice_flour', in2: 'rosh', out: 'patishapta', time: 5, x: -38, z: -8.5, cost: 1700, after: 'stall_rosh' },
  { id: 'stall_patishapta', kind: 'stall', item: 'patishapta', x: -42, z: 5.2, cost: 1750, after: 'patishapta_kitchen' },
  { id: 'chitoi_kitchen', kind: 'workshop', model: 'chitoi_kitchen', in: 'rice_flour', in2: 'milk', out: 'chitoi', time: 5, x: -45, z: -8.5, cost: 2300, after: 'stall_patishapta' },
  { id: 'stall_chitoi', kind: 'stall', item: 'chitoi', x: -47.5, z: 5.2, cost: 2400, after: 'chitoi_kitchen' },
  { id: 'field_tomato', kind: 'field', crop: 'tomato', x: 9.5, z: -1, cost: 820, after: 'stall_milk' },
  { id: 'stall_tomato', kind: 'stall', item: 'tomato', x: 20, z: 5.2, cost: 800, after: 'field_tomato' },
  { id: 'dairy', kind: 'workshop', model: 'dairy', in: 'milk', out: 'cheese', time: 4, x: 8.5, z: -9, cost: 900, after: 'stall_tomato' },
  { id: 'stall_cheese', kind: 'stall', item: 'cheese', x: 25.5, z: 5.2, cost: 1100, after: 'dairy' },
  { id: 'shed', kind: 'pen', model: 'shed', animal: 'sheep', feed: 'carrot', out: 'wool', time: 8, animals: 2, x: 15, z: -2, cost: 1350, after: 'stall_cheese' },
  { id: 'stall_wool', kind: 'stall', item: 'wool', x: 31, z: 5.2, cost: 1450, after: 'shed' },
  { id: 'field_strawberry', kind: 'field', crop: 'strawberry', x: 20.5, z: -1, cost: 1900, after: 'stall_wool' },
  { id: 'jam_kitchen', kind: 'workshop', model: 'jam_kitchen', in: 'strawberry', out: 'jam', time: 5, x: 15, z: -9.5, cost: 2000, after: 'field_strawberry' },
  { id: 'stall_jam', kind: 'stall', item: 'jam', x: 36.5, z: 5.2, cost: 2200, after: 'jam_kitchen' },
  { id: 'field_pumpkin', kind: 'field', crop: 'pumpkin', x: 21.5, z: -9, cost: 2500, after: 'stall_jam' },
  { id: 'stall_pumpkin', kind: 'stall', item: 'pumpkin', x: 42, z: 5.2, cost: 3200, after: 'field_pumpkin' },
  // piggy-bank cashier: gathers the coins of every stall
  { id: 'cashier', kind: 'cashier', model: 'cash_box', x: -18, z: 5.6, cost: 260, after: 'helper_hut' },
  // second zone across the stream (east): the bridge opens it
  { id: 'bridge', kind: 'bridge', x: 46.8, z: 2.6, cost: 4000, after: 'stall_pumpkin', pad: [43.6, 2.6] },
  { id: 'field_apple', kind: 'field', crop: 'apple', layout: { cols: 2, rows: 2, gap: 1.75 }, x: 51, z: -1, cost: 1500, after: 'bridge' },
  { id: 'stall_apple', kind: 'stall', item: 'apple', x: 50.5, z: 5.2, cost: 1800, after: 'field_apple' },
  { id: 'juice_press', kind: 'workshop', model: 'juice_press', in: 'apple', out: 'juice', time: 5, x: 51, z: -9, cost: 4500, after: 'stall_apple' },
  { id: 'stall_juice', kind: 'stall', item: 'juice', x: 56, z: 5.2, cost: 4200, after: 'juice_press' },
  { id: 'beehive', kind: 'pen', model: 'beehive', animal: null, feed: 'apple', out: 'honey', time: 6, animals: 2, x: 58, z: -1.5, cost: 6000, after: 'stall_juice' },
  { id: 'stall_honey', kind: 'stall', item: 'honey', x: 61.5, z: 5.2, cost: 5500, after: 'beehive' },
  { id: 'fish_dock', kind: 'source', model: 'fish_dock', out: 'fish', time: 4, x: 64, z: -7, cost: 7500, after: 'stall_honey' },
  { id: 'stall_fish', kind: 'stall', item: 'fish', x: 67, z: 5.2, cost: 7000, after: 'fish_dock' },
  // third zone across the river (see river.js): mangoes, tea, and a tea stall that needs milk from the first farm
  { id: 'kheya', kind: 'ferry', x: 84, z: 2.6, cost: 12000, after: 'stall_fish', pad: [75.6, 2.6] },
  { id: 'field_mango', kind: 'field', crop: 'mango', layout: { cols: 2, rows: 2, gap: 1.75 }, x: 104, z: -1, cost: 5000, after: 'kheya' },
  { id: 'stall_mango', kind: 'stall', item: 'mango', x: 104.5, z: 5.2, cost: 6000, after: 'field_mango' },
  { id: 'island_hut', kind: 'hut', model: 'helper_hut', x: 118, z: -1.5, cost: 8000, after: 'stall_mango' },
  { id: 'amshotto_yard', kind: 'workshop', model: 'amshotto_yard', in: 'mango', out: 'amshotto', time: 5, x: 104, z: -9, cost: 9500, after: 'stall_mango' },
  { id: 'stall_amshotto', kind: 'stall', item: 'amshotto', x: 110, z: 5.2, cost: 10000, after: 'amshotto_yard' },
  { id: 'field_tea_leaf', kind: 'field', crop: 'tea_leaf', x: 111, z: -1, cost: 11500, after: 'stall_amshotto' },
  { id: 'tea_house', kind: 'workshop', model: 'tea_factory', in: 'tea_leaf', out: 'tea', time: 4.5, x: 111, z: -9, cost: 13000, after: 'field_tea_leaf' },
  { id: 'stall_tea', kind: 'stall', item: 'tea', x: 115.5, z: 5.2, cost: 13500, after: 'tea_house' },
  { id: 'tea_tong', kind: 'workshop', model: 'tea_tong', in: 'tea', in2: 'milk', out: 'dudh_cha', time: 5, x: 118, z: -9, cost: 16000, after: 'stall_tea' },
  { id: 'stall_dudh_cha', kind: 'stall', item: 'dudh_cha', x: 121, z: 5.2, cost: 18000, after: 'tea_tong' },
];
export const PLACE = Object.fromEntries(PLACES.map(p => [p.id, p]));

export const FIELD = { cols: 3, rows: 3, gap: 1.15 }; // 9 plants
export const STALL_MAX = 12;   // items on a counter
export const PALLET_MAX = 10;  // items on workshop/pen in/out pallets

export const UPGRADES = [
  { id: 'cap', name: 'Bigger basket', desc: 'Carry +2 items', icon: 'bag', max: 10, base: 40, mul: 1.65 },
  { id: 'speed', name: 'Running shoes', desc: 'Walk 8% faster', icon: 'speed', max: 8, base: 60, mul: 1.75 },
  { id: 'grow', name: 'Rich soil', desc: 'Crops grow 10% faster', icon: 'carrot', max: 8, base: 90, mul: 1.8 },
  { id: 'price', name: 'Better prices', desc: 'Everything sells for 10% more', icon: 'coin', max: 10, base: 120, mul: 1.85 },
  { id: 'helpers', name: 'Hire a helper', desc: 'One more farm helper', icon: 'worker', max: 4, base: 400, mul: 2.6, needs: 'helper_hut' },
  { id: 'hcap', name: 'Helper baskets', desc: 'Helpers carry +2', icon: 'worker', max: 6, base: 300, mul: 1.9, needs: 'helper_hut' },
  { id: 'shelf', name: 'Bigger counters', desc: 'Stalls hold 4 more items', icon: 'bag', max: 3, base: 250, mul: 2.4 },
  { id: 'service', name: 'Quick service', desc: 'Shoppers take items faster', icon: 'heart', max: 5, base: 200, mul: 2.0 },
  { id: 'auto', name: 'Piggy bank pocket', desc: 'Piggy bank coins go straight to your wallet', icon: 'piggy', max: 1, base: 2500, mul: 1, needs: 'cashier' },
];
export const upgradeCost = (u, level) => Math.round(u.base * Math.pow(u.mul, level));

export const BOOSTS = [
  { id: 'ripen', name: 'Magic rain', desc: 'All crops ripe right now', icon: 'star', gems: 3 },
  { id: 'rush', name: 'Rush hour', desc: 'Twice the shoppers for 2 minutes', icon: 'heart', gems: 5 },
  { id: 'boots', name: 'Speedy boots', desc: 'Run 50% faster for 2 minutes', icon: 'speed', gems: 3 },
];

export const xpForLevel = l => Math.round(25 * Math.pow(l, 1.55));
export const PLAYER = { baseCap: 8, baseSpeed: 4.6, reach: 1.0 };
export const VILLAGERS = ['villager_mitu', 'villager_hasan', 'villager_shefali', 'villager_babu', 'villager_rafiq', 'villager_dadi'];
export const OFFLINE_CAP_S = 2 * 3600;

// Decorations shop: bought items appear on these free spots, in order.
export const DECOS = [
  { id: 'deco_flowerbed', name: 'Flower bed', cost: 150, currency: 'money' },
  { id: 'deco_swing', name: 'Tree swing', cost: 400, currency: 'money' },
  { id: 'deco_fountain', name: 'Fountain', cost: 900, currency: 'money' },
  { id: 'deco_arch', name: 'Flower arch', cost: 1500, currency: 'money' },
  { id: 'deco_windmill_small', name: 'Little windmill', cost: 2500, currency: 'money' },
  { id: 'deco_pond_duck', name: 'Duck pond', cost: 3500, currency: 'money' },
  { id: 'deco_tree_lights', name: 'Twinkle tree', cost: 15, currency: 'gems' },
  { id: 'deco_bunny_statue', name: 'Farmer statue', cost: 25, currency: 'gems' },
];
export const DECO_SLOTS = [[-21, 0.5], [-3.5, 12.6], [7, 12.8], [27, -1.2], [26, -13.5], [33, -4], [18, 12.8], [-9.5, 12.7], [37, -10], [29, 12.8]];

// Daily login reward (7-day loop) and the lucky wheel.
export const DAILY = [{ coins: 100 }, { coins: 200 }, { gems: 3 }, { coins: 400 }, { coins: 600 }, { gems: 5 }, { gems: 10 }];
export const WHEEL = [
  { kind: 'coins', k: 1, label: 'Coins', icon: 'coin', color: '#ffc93c' },
  { kind: 'gems', n: 2, label: '2 gems', icon: 'gem', color: '#c77dff' },
  { kind: 'boost', id: 'ripen', label: 'Magic rain', icon: 'rain', color: '#7cc7f0' },
  { kind: 'coins', k: 3, label: 'Big coins', icon: 'coin', color: '#ff9f43' },
  { kind: 'boost', id: 'boots', label: 'Speedy boots', icon: 'speed', color: '#3fb8af' },
  { kind: 'gems', n: 5, label: '5 gems', icon: 'gem', color: '#b49cf0' },
  { kind: 'boost', id: 'rush', label: 'Rush hour', icon: 'heart', color: '#ff8fa3' },
  { kind: 'coins', k: 1.5, label: 'Coins', icon: 'coin', color: '#ffe08a' },
];
export const WHEEL_AD_SPINS = 3;
export const DAY_LENGTH_S = 480;   // one full day/night cycle
export const PATIENCE_S = 40;      // shoppers give up after waiting this long

// People from the village who send market-cart orders (see docs/THEME_BANGLA.md §5).
export const ORDER_GIVERS = ['Mitu', 'Hasan Master', 'Shefali Apa', 'Babu', 'Rafiq Chacha'];
