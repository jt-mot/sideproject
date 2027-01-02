// The bonus spelling game behind the castle door.
// Add a word: put it in a list below. The picture is a name from stickers.js, or a friend's id.
const LEVELS = [
  { id: 'easy', name: 'Short words', prize: 'wand', words: [['cat', 'poppy'], ['bow', 'bow'], ['sun', 'sun'], ['gem', 'gem'], ['paw', 'paw'], ['key', 'key'], ['egg', 'egg']] },
  { id: 'middle', name: 'Longer words', prize: 'treasure', words: [['star', 'star'], ['moon', 'moon'], ['heart', 'heart'], ['crown', 'crown'], ['cloud', 'cloud'], ['cake', 'cupcake'], ['wand', 'wand'], ['fairy', 'fern']] },
  { id: 'hard', name: 'Tricky words', prize: 'unicorn', words: [['unicorn', 'unicorn'], ['kitten', 'poppy'], ['castle', 'castle'], ['princess', 'rose'], ['rainbow', 'rainbow'], ['flower', 'flower'], ['butterfly', 'butterfly'], ['treasure', 'treasure']] },
];
const DOOR_OPENS = 3;   // how many friends must be awake before the door opens
const ROUND = 5;        // how many words in a game
