// What the GitHub job runs. "node game/run.js play" plays every waiting move and saves the board.
// "node game/run.js reply" then answers and closes those issues. Nothing typed by a visitor reaches a shell.
const fs = require('fs'), path = require('path');
const { parse, name, current, play } = require('./mines'), { render, put } = require('./board');
const at = f => path.join(__dirname, f), STATE = at('state.json'), README = at('../README.md');
const read = f => fs.readFileSync(f, 'utf8');
const SAY = {
  safe: sq => `${sq} was safe. Thanks for playing.`,
  again: sq => `${sq} was already open, so nothing changed.`,
  boom: sq => `Boom. ${sq} was a mine. The next click starts a new board.`,
  won: sq => `${sq} cleared the board. Nice. The next click starts a new one.`,
  late: () => 'The board changed before your move got here, so nothing happened. Take another look and pick a square.',
  done: () => 'This move was already handled. The board shows how it went.',
};
// Anything that isn't exactly a move is left alone for a person to read.
const isMove = x => !x.pull_request && parse(x.title) !== undefined;
async function api(method, url, body) {
  const { GITHUB_API_URL, GITHUB_REPOSITORY, GITHUB_TOKEN } = process.env;
  const headers = { authorization: `Bearer ${GITHUB_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': 'mines' };
  const r = await fetch(`${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}${url}`, { method, headers, body: body && JSON.stringify(body) });
  if (!r.ok) throw new Error(`${method} ${url}: ${r.status}`);
  return r.json();
}
// Every open issue that is a move, oldest first.
async function waiting() {
  const moves = [];
  for (let page = 1; page <= 20; page++) {
    const batch = await api('GET', `/issues?state=open&sort=created&direction=asc&per_page=100&page=${page}`);
    moves.push(...batch.filter(isMove));
    if (batch.length < 100) break;
  }
  return moves;
}
// A move that was already saved but never closed is not played twice.
function playAll(state, issues, seed) {
  const replies = [];
  for (const { number, title } of issues) {
    const { square, game } = parse(title);
    let result = 'done';
    if (number > state.last) {
      const turn = game === current(state) ? play(state, square, seed, number) : { state, result: 'late' };
      state = { ...turn.state, last: number };
      result = turn.result;
    }
    replies.push({ number, text: SAY[result](name(square)) });
  }
  return { state, replies };
}
// Closes each issue and empties its body. GitHub still keeps the edit history. One failure doesn't stop the rest.
async function reply(replies) {
  let failed = 0;
  for (const { number, text } of replies) {
    try {
      await api('PATCH', `/issues/${number}`, { state: 'closed', body: '' });
      await api('POST', `/issues/${number}/comments`, { body: text });
    } catch (e) { failed++; console.error(e.message); }
  }
  if (failed) throw new Error(`${failed} issues were not answered`);
}
async function main(step, file) {
  if (step === 'reply') return reply(JSON.parse(read(file)));
  const seed = process.env.MINES_SEED, { state, replies } = playAll(JSON.parse(read(STATE)), await waiting(), seed);
  fs.writeFileSync(README, put(read(README), render(state, seed, process.env.GITHUB_REPOSITORY)));
  fs.writeFileSync(STATE, JSON.stringify(state) + '\n');
  fs.writeFileSync(file, JSON.stringify(replies));
}
if (require.main === module) main(process.argv[2], process.argv[3]).catch(e => { console.error(e.message); process.exit(1); });
module.exports = { playAll };
