// The bonus spelling game behind the castle door.
// Add a word: put it in a list below. The picture is a name from stickers.js, or a friend's id.
// "extra" is how many letters that aren't needed get mixed in.
const LEVELS = [
  { id: 'easy', name: '3 letters', extra: 1, prize: 'wand', words: [['cat', 'poppy'], ['sun', 'sun'], ['hat', 'hat'], ['bed', 'bed'], ['cup', 'cup'], ['bus', 'bus'], ['pig', 'pig'], ['box', 'box']] },
  { id: 'middle', name: 'More 3 letters', extra: 2, prize: 'treasure', words: [['bow', 'bow'], ['key', 'key'], ['egg', 'egg'], ['paw', 'paw'], ['bee', 'bee'], ['gem', 'gem']] },
  { id: 'hard', name: '4 letters', extra: 2, prize: 'unicorn', words: [['star', 'star'], ['moon', 'moon'], ['cake', 'cupcake'], ['wand', 'wand'], ['fish', 'fish'], ['tree', 'tree'], ['ball', 'ball'], ['boat', 'boat'], ['bell', 'bell'], ['ring', 'ring'], ['kiss', 'kiss']] },
];
const DOOR_OPENS = 3;   // how many friends must be awake before the door opens
const ROUND = 5;        // how many words in a game
