// Village life: people, friendship, the order board and the story (docs/THEME_BANGLA.md §5). Pure rules, no drawing.

export const PEOPLE = [
  { id: 'mitu', name: 'Mitu', likes: ['carrot', 'corn', 'strawberry', 'jam', 'pitha', 'patishapta', 'apple'],
    lines: ['It is my birthday! Can we have a feast?', 'My kite won today! Let us celebrate.', 'I am packing a picnic for my friends.'] },
  { id: 'hasan', name: 'Hasan Master', likes: ['egg', 'bread', 'milk', 'apple', 'chitoi', 'juice'],
    lines: ['The children study better after a good meal.', 'We have a school trip tomorrow.', 'A prize for the best reader in class!'] },
  { id: 'shefali', name: 'Shefali Apa', likes: ['milk', 'cheese', 'jam', 'honey', 'rosh', 'wheat'],
    lines: ['My sweet shop is out of stock again!', 'A wedding order came in. Please hurry!', 'I am trying a new recipe today.'] },
  { id: 'babu', name: 'Babu', likes: ['rice', 'corn', 'tomato', 'fish', 'egg'],
    lines: ['A long day on the river. I am so hungry!', 'My cousins are visiting from the city.', 'I will trade you a good fishing story.'] },
  { id: 'rafiq', name: 'Rafiq Chacha', likes: ['wheat', 'rice', 'pumpkin', 'wool', 'bread', 'pitha'],
    lines: ['The big haat is on Friday. Help me fill the cart!', 'My old bullock and I have far to go.', 'People ask for your farm by name now.'] },
];
export const PERSON = Object.fromEntries(PEOPLE.map(p => [p.id, p]));

// Friendship: one point per finished order. Each heart makes that person's orders pay 5% more.
export const HEARTS = [2, 5, 10, 18, 30];
export const heartLevel = pts => HEARTS.filter(n => (pts || 0) >= n).length;
export const heartNext = pts => HEARTS.find(n => (pts || 0) < n) || 0;
export const HEART_GEMS = 3;

// Order board
export const BOARD_LEVEL = 2, BOARD_SLOTS = 3, ORDER_WAIT_MS = 45e3, SKIP_WAIT_MS = 60e3;
/** items: what the farm can sell now. taken: people already on the board. */
export function makeOrder({ rand, items, taken = [], level, hearts = {}, price }) {
  const free = PEOPLE.filter(p => !taken.includes(p.id));
  const who = free[Math.floor(rand() * free.length)] || PEOPLE[0];
  const liked = items.filter(i => who.likes.includes(i));
  const from = liked.length && rand() < 0.75 ? liked : items;
  const item = from[Math.floor(rand() * from.length)];
  const n = Math.min(14, 3 + Math.floor(rand() * 4) + Math.floor(level / 4));
  const bonus = 1 + heartLevel(hearts[who.id]) * 0.05;
  return { who: who.id, item, n, have: 0, line: Math.floor(rand() * who.lines.length), coins: Math.round(n * price(item) * 2.2 * bonus), gems: 1 };
}

// The story: bring a quiet village back to life. goal types: orders, sold, fish (counted from the chapter's start),
// pay (give coins), open, pet, home, hearts (what the farm has now).
export const CHAPTERS = [
  { id: 'quiet', who: 'dadi', title: 'The quiet village', lines: ['When I was young, this village was full of songs.', 'Then people moved away and the haat went silent.', 'Let us bring it back, one kind deed at a time.'], goal: { type: 'orders', n: 2 }, coins: 100, gems: 2 },
  { id: 'school', who: 'hasan', title: 'The school roof', lines: ['Rain drips on our books, so we read under umbrellas.', 'With a little money we could build a real school.'], goal: { type: 'pay', n: 300 }, coins: 0, gems: 4 },
  { id: 'puppy', who: 'mitu', title: 'A friend with four legs', lines: ['Every farm needs an animal friend!', 'Look in the shop under Pets. Can we keep one? Please?'], goal: { type: 'pet', n: 1 }, coins: 300, gems: 3 },
  { id: 'ghat', who: 'babu', title: 'The old ghat', lines: ['My father taught me to fish at this pond.', 'Take my rod and stand on the bamboo ghat. I will teach you.'], goal: { type: 'fish', n: 5 }, coins: 400, gems: 3 },
  { id: 'sweets', who: 'shefali', title: 'The sweet shop opens', lines: ['Roshogolla needs fresh milk, a lot of it.', 'When my shop smells sweet again, people will come back.'], goal: { type: 'sold', item: 'milk', n: 20 }, coins: 600, gems: 3 },
  { id: 'cart', who: 'rafiq', title: 'Wheels on the road', lines: ['My cart has been standing still for years.', 'Make a place for it on your farm and the haat will hear of you.'], goal: { type: 'open', id: 'truck', n: 1 }, coins: 500, gems: 4 },
  { id: 'rice', who: 'dadi', title: 'Golden rice', lines: ['The land by the pond was always rice land.', 'Plant it again. I want to see it turn gold.'], goal: { type: 'open', id: 'field_rice', n: 1 }, coins: 600, gems: 4 },
  { id: 'home', who: 'mitu', title: 'A light in the window', lines: ['You work here all day, but where do you sleep?', 'Build a house! Then this is really your home.'], goal: { type: 'home', n: 1 }, coins: 800, gems: 5 },
  { id: 'pitha', who: 'shefali', title: 'Pitha for everyone', lines: ['I can smell the steam from here!', 'Let every house in the village taste your pitha.'], goal: { type: 'sold', item: 'pitha', n: 30 }, coins: 1500, gems: 6 },
  { id: 'nobanno', who: 'dadi', title: 'The village sings again', lines: ['Listen... do you hear that? They are singing.', 'Be a good friend to everyone, and we will raise the big wheel together.'], goal: { type: 'hearts', n: 10 }, coins: 3000, gems: 20 },
];

// Your own house: each step is a new building and lets the farm work longer while you are away.
export const HOMES = [
  { id: 'home_1', name: 'Mud house', cost: 600 },
  { id: 'home_2', name: 'Tin house', cost: 3500 },
  { id: 'home_3', name: 'Brick house', cost: 14000 },
];
export const HOME_AT = [30.5, -9];
export const HOME_HOURS = 1; // more offline hours per step

export const PETS = [
  { id: 'dog', name: 'Dog', desc: 'Digs up coins for you', cost: 500, currency: 'money' },
  { id: 'duck', name: 'Duck', desc: 'Brings worms for fishing', cost: 1500, currency: 'money' },
  { id: 'cat', name: 'Cat', desc: 'Sometimes finds a gem', cost: 25, currency: 'gems' },
];
export const PET_EVERY_S = 45;
/** What a pet finds: { coins, gems, bait } */
export function petFind(id, level, rand) {
  if (id === 'cat' && rand() < 0.2) return { coins: 0, gems: 1, bait: 0 };
  if (id === 'duck' && rand() < 0.6) return { coins: 0, gems: 0, bait: 1 };
  return { coins: Math.round((4 + level * 3) * (id === 'dog' ? 1.5 : 1) * (0.7 + rand() * 0.6)), gems: 0, bait: 0 };
}
