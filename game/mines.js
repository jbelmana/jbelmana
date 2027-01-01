// Minesweeper rules for the shared board: 9 by 9, 10 mines, and the first square is always safe.
// The mines come from a secret, so reading this repo doesn't tell you where they are.
const { createHmac } = require('crypto');
const N = 9, CELLS = N * N, MINES = 10;
const fresh = () => ({ game: 1, start: null, first: null, open: [], boom: null, moves: 0, won: 0, lost: 0, last: 0 });
const name = i => 'ABCDEFGHI'[i % N] + (Math.floor(i / N) + 1);
// "mines: D4, game 3" gives the square's number and the game. "mines: D4, new game" gives game null.
// Anything else isn't a move and gives undefined.
function parse(title) {
  const m = /^mines: ([A-I])([1-9]), (?:game (\d{1,6})|new game)$/i.exec(title);
  return m ? { square: (m[2] - 1) * N + 'ABCDEFGHI'.indexOf(m[1].toUpperCase()), game: m[3] ? +m[3] : null } : undefined;
}
function near(i) {
  const r = [], x = i % N, y = Math.floor(i / N);
  for (let b = y - 1; b <= y + 1; b++) for (let a = x - 1; a <= x + 1; a++) if (a >= 0 && b >= 0 && a < N && b < N && (a !== x || b !== y)) r.push(b * N + a);
  return r;
}
// start is the number of the issue that opened the board. GitHub never reuses one, so no layout repeats.
function mines(seed, start, first) {
  if (first === null) return new Set();
  if (!seed || seed.length < 32) throw new Error('MINES_SEED is missing or too short');
  const safe = new Set([first, ...near(first)]), left = [...Array(CELLS).keys()].filter(i => !safe.has(i)), out = new Set();
  for (let k = 0; k < MINES; k++) {
    const roll = createHmac('sha256', seed).update(`${start}:${first}:${k}`).digest().readUInt32BE(0);
    out.add(left.splice(roll % left.length, 1)[0]);
  }
  return out;
}
const count = (set, i) => near(i).filter(j => set.has(j)).length;
const cleared = s => s.open.length === CELLS - MINES;
const over = s => s.boom !== null || cleared(s);
// The game a click belongs to. Null means it starts one, because the board is untouched or finished.
const current = s => (over(s) || s.first === null ? null : s.game);
// Plays one square and returns the new state and what happened: safe, again, boom or won.
function play(state, i, seed, issue) {
  if (!issue) throw new Error('play needs the issue number');
  const s = { ...state, open: [...state.open] };
  if (over(s)) Object.assign(s, { game: s.game + 1, start: null, first: null, open: [], boom: null });
  if (s.open.includes(i)) return { state: s, result: 'again' };
  if (s.first === null) Object.assign(s, { start: issue, first: i });
  const set = mines(seed, s.start, s.first);
  s.moves++;
  if (set.has(i)) { s.boom = i; s.lost++; return { state: s, result: 'boom' }; }
  const open = new Set(s.open), todo = [i];
  while (todo.length) { const k = todo.pop(); if (open.has(k)) continue; open.add(k); if (!count(set, k)) todo.push(...near(k)); }
  s.open = [...open].sort((a, b) => a - b);
  if (cleared(s)) { s.won++; return { state: s, result: 'won' }; }
  return { state: s, result: 'safe' };
}
module.exports = { N, CELLS, MINES, fresh, name, parse, near, mines, count, cleared, over, current, play };
