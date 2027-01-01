// node --test
const test = require('node:test'), assert = require('node:assert');
const { CELLS, MINES, fresh, parse, near, mines, current, play, name } = require('./mines'), { render, put } = require('./board'), { playAll } = require('./run');
const SEED = 'test-seed-that-is-not-the-real-one-0123456789';
const closed = s => [...Array(CELLS).keys()].filter(i => !s.open.includes(i));
const begin = (i = 40, issue = 1) => play(fresh(), i, SEED, issue).state;
const finish = s => { const m = mines(SEED, s.start, s.first); for (const i of closed(s)) if (!m.has(i)) s = play(s, i, SEED, 99).state; return s; };
const move = (number, square, game) => ({ number, title: `mines: ${square}, ${game ? `game ${game}` : 'new game'}` });
test('only real moves are accepted', () => {
  assert.deepEqual(parse('mines: A1, game 1'), { square: 0, game: 1 }); assert.deepEqual(parse('Mines: i9, game 12'), { square: 80, game: 12 }); assert.deepEqual(parse('mines: B1, new game'), { square: 1, game: null });
  for (const bad of ['mines: J1, game 1', 'mines: A0, game 1', 'mines: A10, game 1', 'mines: A1', 'mines: A1, game 1\n', 'mines: A1, game 1; ls', 'x mines: A1, game 1', 'mines: $(id)', 'Mines: the board is broken', '']) assert.equal(parse(bad), undefined, bad);
});
test('every first square is safe, with 10 mines placed the same way each time', () => {
  for (let i = 0; i < CELLS; i++) { const m = mines(SEED, 1, i); assert.equal(m.size, MINES); for (const k of [i, ...near(i)]) assert(!m.has(k)); assert.deepEqual(m, mines(SEED, 1, i)); }
  assert.notDeepEqual(mines(SEED, 1, 40), mines(SEED, 2, 40)); assert.notDeepEqual(mines(SEED, 1, 40), mines(SEED + 'x', 1, 40));
});
test('a missing or short secret stops the game', () => { for (const s of [undefined, '', 'short']) assert.throws(() => play(fresh(), 40, s, 1), /MINES_SEED/); assert.throws(() => play(fresh(), 40, SEED), /issue number/); });
test('a mine ends the game and the next click starts a new one', () => {
  const m = [...mines(SEED, 1, 40)][0]; let t = play(begin(), m, SEED, 2);
  assert.equal(t.result, 'boom'); assert.equal(t.state.lost, 1); assert.equal(current(t.state), null);
  t = play(t.state, m, SEED, 3); assert.equal(t.result, 'safe'); assert.equal(t.state.game, 2); assert.equal(t.state.start, 3); assert.equal(t.state.boom, null);
});
test('opening every safe square wins, and an open square changes nothing', () => {
  assert.equal(play(begin(), 40, SEED, 2).result, 'again');
  const s = finish(begin()); assert.equal(s.won, 1); assert.equal(s.open.length, CELLS - MINES); assert.equal(play(s, 0, SEED, 2).state.game, 2);
});
test('waiting moves play in order, and a saved move never plays twice', () => {
  const issues = [move(5, 'E5'), move(6, 'E5', 1)];
  const a = playAll(fresh(), issues, SEED); assert.equal(a.state.last, 6); assert.equal(a.state.moves, 1);
  assert.match(a.replies[1].text, /already open/);
  const b = playAll(a.state, issues, SEED); assert.deepEqual(b.state, a.state); assert.match(b.replies[0].text, /already handled/);
});
test('a click made on a different board is refused, even when two people start one at once', () => {
  const boom = [...mines(SEED, 5, 40)][0], r = playAll(fresh(), [move(5, 'E5'), move(6, name(boom), 1), move(7, 'A1', 1), move(8, 'B2'), move(9, 'H8')], SEED);
  for (const k of [2, 4]) assert.match(r.replies[k].text, /board changed/); assert.equal(r.state.moves, 3); assert.equal(r.state.game, 2); assert.equal(r.state.start, 8);
});
test('a live board never shows where the mines are', () => {
  const s = begin(), html = render(s, SEED, 'a/b');
  for (const m of mines(SEED, 1, 40)) assert(html.includes(`alt="${name(m)}, closed"`));
  assert(!/t-[mbf]\.svg/.test(html)); assert(!html.includes(SEED)); assert.equal(html.match(/<img src="assets\/t-/g).length, CELLS);
  assert.equal(html.match(/<a /g).length, closed(s).length); assert(html.includes('%2C+game+1&'));
});
test('the board replaces only the part between its markers', () => {
  assert.equal(put('a\n<!-- mines:start -->\nold\n<!-- mines:end -->\nb', 'new'), 'a\n<!-- mines:start -->\nnew\n<!-- mines:end -->\nb'); assert.throws(() => put('no markers', 'x'), /markers/);
});
