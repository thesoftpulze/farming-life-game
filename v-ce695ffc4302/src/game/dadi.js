// Dadi (grandmother) guides the first minutes, then gives a few one-time tips (docs/THEME_BANGLA.md §5).
// Pure rules, no drawing: game.js collects the state, ui.js shows the speech bubble.

/** The tutorial ends once this many missions are done: pick, stock, collect coins, first unlock. */
export const TUTORIAL_MISSIONS = 4;
/** Carry at least this many before walking to the stall, so the advice does not flip after every carrot. */
export const BASKET = 6;

const say = (key, text, target = null, args = []) => ({ key, text, target, args });

/**
 * What to say now and where the arrow should point: 'field' | 'drop' | 'coin' | 'pad' | null (wait).
 * s: { mission, moved, touch, carrots, delivering, stock, stallMax, coins, money, cost, paid, place }
 */
export function tutorialStep(s) {
  if (!s.moved) return s.touch
    ? say('walk', 'Hello dear, I am Dadi! Put your finger on the screen and drag to walk.', 'field')
    : say('walk', 'Hello dear, I am Dadi! Walk with the arrow keys, or drag with the mouse.', 'field');
  if (s.mission === 0) return say('pick', 'Walk into the carrot field. Ripe carrots jump into your hands!', 'field');
  if (s.mission === 1) return s.delivering
    ? say('stock', 'Lovely carrots! Take them to the stall and stand on the wooden board beside it.', 'drop')
    : say('more', 'Good start! Pick a few more carrots for the stall.', 'field');
  // from here on the player needs coins
  if (s.mission === 3 && s.money >= s.cost - s.paid)
    return say('unlock', 'You have enough coins! Stand on the sign "{0}" and wait a moment.', 'pad', [s.place]);
  if (s.coins > 0) return say('coins', 'Look, coins beside the stall! Walk over them to pick them up.', 'coin');
  if (s.delivering) return s.stock >= s.stallMax
    ? say('full', 'The stall is full, well done! Now wait for the villagers to buy.')
    : say('restock', 'Put these carrots on the stall too.', 'drop');
  if (s.stock > 0) return say('wait', 'The villagers are coming to buy. Pick more carrots while you wait!', 'field');
  return s.mission === 3
    ? say('earn', 'We need {0} coins for "{1}". Pick and sell more carrots!', 'field', [s.cost, s.place])
    : say('empty', 'The stall is empty. Bring more carrots!', 'field');
}

export const FINISHED = 'Well done, dear! The farm is yours now. Follow the arrow and it will grow and grow.';

/** One-time tips after the tutorial, most useful first. g = the game. */
export const TIPS = [
  { id: 'order', when: g => g.byId.truck.pop >= 1 && !!g.byId.truck.order && g.byId.truck.away <= 0, text: 'The market cart is here! Bring what the label shows. It pays double.' },
  { id: 'helper', when: g => g.isOpen('helper_hut') && !g.up('helpers') && g.canAfford('helpers'), text: 'The helper hut is ready. Tap Upgrades and hire a helper!' },
  { id: 'mill', when: g => g.byId.mill.pop >= 1 && g.byId.mill.inp === 0, text: 'The mill turns wheat into flour. Put wheat on its wooden board.' },
  { id: 'dhenki', when: g => g.byId.dhenki.pop >= 1 && g.byId.dhenki.inp === 0, text: 'This is a dhenki, we pound rice into flour with it. Then we make pitha!' },
  { id: 'coop', when: g => g.byId.coop.pop >= 1 && g.byId.coop.inp === 0, text: 'Hens eat wheat and give eggs. Put wheat on the board beside the coop.' },
  { id: 'board', when: g => g.boardOpen(), text: 'The villagers put orders on the board. Tap Village to help them!' },
  { id: 'tasks', when: g => !!g.S.tasks, text: 'Every day I have three small jobs for you. Tap Daily, and finish all three for a big prize!' },
  { id: 'fest', when: g => !!g.fest && g.S.level >= 3, text: 'It is festival time! Tap Village to see the prizes.' },
  { id: 'fishing', when: g => g.canFish(), text: 'Babu left his rod at the pond. Stand on the bamboo ghat and catch some fish!' },
  { id: 'two', when: g => g.byId.patishapta_kitchen.pop >= 1, text: 'This kitchen needs two things. Look at the small pictures on the boards.' },
  { id: 'basket', when: g => g.player.stack.length >= g.cap, text: 'Your hands are full! Put things on their stalls first.' },
  { id: 'ferry', when: g => g.byId.kheya.pop >= 1, text: 'Rafiq got his boat! Stand on the ghat at the river and he rows you across.' },
  { id: 'tong', when: g => g.byId.tea_tong.pop >= 1 && g.byId.tea_tong.inp2 === 0, text: 'Milk tea needs milk. Take some from the cow barn and bring it over on the boat!' },
  { id: 'upgrade', when: g => g.canAfford('cap') && !g.up('cap'), text: 'You have saved some coins! Tap Upgrades for a bigger basket.' },
  { id: 'rain', when: g => g.weather.kind === 'rain', text: 'Rain! Crops grow faster now, so keep picking.' },
  { id: 'storm', when: g => g.weather.warn, text: 'Dark clouds! Pick what is ripe before the storm, and you earn extra.' },
  { id: 'fruit', when: g => !!g.fruit, text: 'The storm is over. Run and pick up the fallen fruit before it is gone!' },
  { id: 'fog', when: g => g.weather.kind === 'fog' && g.canFish(), text: 'Such fog! Go to the ghat now, the big rare fish like this weather.' },
  { id: 'backup', when: g => g.S.level >= 4 && !g.S.backupAt, text: 'Your farm is growing well! Open Settings and keep a backup, so it is never lost.' },
  { id: 'season', when: g => g.S.level >= 3, text: 'Every season has its own crops that pay more. Tap the season sign at the top right.' },
];
export const nextTip = (g, seen) => TIPS.find(tip => !seen[tip.id] && tip.when(g)) || null;
