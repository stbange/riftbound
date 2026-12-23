import { latLngToCell, gridDisk, cellToLatLng } from "h3-js";
export const home = [52.47, 16.88];
export const cards = [
  ["Slash", 1, 6],
  ["Guard", 1, 0, 6],
  ["Firebolt", 1, 4, 0, 2],
  ["Venom Fang", 1, 0, 0, 4],
  ["Parry", 1, 3, 3],
  ["Quick Cut", 0, 3],
  ["Cleave", 2, 14],
  ["Bastion", 2, 0, 15],
  ["Renew", 1, 0, 0, 0, 5],
  ["Siphon", 2, 9, 0, 0, 4],
  ["Focus", 0, 0, 0, 0, 0, 2],
  ["Spark", 0, 2, 0, 0, 0, 1],
  ["Thorns", 2, 0, 8, 4],
  ["Avalanche", 3, 23],
  ["Wildfire", 2, 8, 0, 5],
  ["Retreat", 1, 0, 4, 0, 0, 1],
  ["Shadowstep", 0, 0, 3],
  ["Antidote", 2, 0, 7, 0, 7],
  ["Rot", 0, 0, 0, 2],
  ["Storm", 2, 11, 0, 0, 0, 2],
  ["Lunge", 1, 5, 0, 0, 0, 1],
  ["Vampirism", 3, 16, 0, 0, 8],
  ["Fortify", 3, 0, 25],
  ["Ambush", 1, 8],
  ["Plague", 3, 0, 0, 12],
  ["Rebirth", 3, 0, 0, 0, 19],
  ["Briar Wall", 1, 0, 5, 2],
  ["Riposte", 2, 8, 8],
  ["Moonlight", 0, 0, 0, 0, 2, 1],
  ["Eclipse", 3, 18, 6, 3],
];
export const effects = ["damage", "block", "poison", "heal", "draw"];
export const enemies = [
  "Shadow Wolf",
  "Forest Rat",
  "Skeleton Guard",
  "Giant Spider",
  "Goblin Shaman",
  "Stone Golem",
  "Vampire Knight",
  "Ancient Treant",
  "Ash Drake",
  "Frost Wraith",
];
export const health = [32, 19, 37, 29, 33, 49, 41, 54, 46, 39];
export const pick = (n) => Math.floor(Math.random() * n);
export function fresh() {
  let deck = [0, 0, 0, 1, 1, 1, 2, 2, 3, 4, 4, 5];
  return {
    deck,
    bag: [...deck, 6, 7, 8, 9],
    gold: 0,
    xp: 0,
    hp: 50,
    done: {},
    wins: 0,
    opened: 0,
  };
}
export function world(pos, local) {
  const period = (local ? 2 : 4) * 3600000,
    end = (Math.floor(Date.now() / period) + 1) * period;
  return gridDisk(latLngToCell(...pos, 10), 14).flatMap((cell) => {
    let seed = parseInt(cell.slice(2, 12), 16) ^ Math.floor(end / period);
    function rand() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    rand();
    if (rand() > (local ? 0.52 : 0.32)) return [];
    let p = cellToLatLng(cell),
      r = rand();
    return [
      {
        id: cell + end,
        p,
        end,
        type: r < 0.25 ? "chest" : r < 0.4 ? "gem" : "fight",
        n: Math.floor(rand() * 10),
      },
    ];
  });
}
export function shuffle(a) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    let j = pick(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function draw(b, n) {
  while (n-- && b.hand.length < 8) {
    if (!b.pile.length) {
      b.pile = shuffle(b.discard);
      b.discard = [];
    }
    if (!b.pile.length) return;
    b.hand.push(b.pile.pop());
  }
}
export function battle(n, deck) {
  let b = {
    n,
    hp: health[n],
    turn: 1,
    energy: 3,
    block: 0,
    poison: 0,
    pile: shuffle(deck),
    discard: [],
    hand: [],
  };
  draw(b, 5);
  return b;
}
export function intent(b) {
  let { n, turn: t } = b;
  return [5 + t, 4, 7, 5 + t, 6, 9, 8, 10, t % 3 ? 6 : 16, t % 2 ? 10 : 4][n];
}
export function play(b, i, s) {
  let id = b.hand[i],
    [, cost, d = 0, a = 0, p = 0, h = 0, k = 0] = cards[id];
  if (cost > b.energy) return;
  b.energy -= cost;
  b.hp -= d;
  b.block += a;
  b.poison += p;
  s.hp = Math.min(50, s.hp + h);
  b.hand.splice(i, 1);
  draw(b, k);
  b.discard.push(id);
}
export function endTurn(b, s) {
  b.hp -= b.poison;
  b.poison = Math.max(0, b.poison - 1);
  if (b.hp <= 0) return;
  let hit = Math.max(0, intent(b) - b.block);
  s.hp -= hit;
  b.hp = Math.min(
    health[b.n],
    b.hp + (b.n === 6 ? Math.floor(hit / 2) : b.n === 4 ? 3 : 0),
  );
  b.turn++;
  b.block = 0;
  b.energy = 3;
  b.discard.push(...b.hand);
  b.hand = [];
  draw(b, 5);
}
