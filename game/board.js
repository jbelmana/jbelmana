// Turns the game state into the board in README.md, between the two "mines" markers.
const { N, MINES, CELLS, name, mines, count, cleared, over, current } = require('./mines');
const START = '<!-- mines:start -->', END = '<!-- mines:end -->';
// The picture tag gives small phones a smaller tile, and stops GitHub linking open squares to the image file.
const art = (file, alt) => `<picture><source media="(max-width: 374px)" srcset="assets/${file}-phone.svg"><img src="assets/${file}.svg" alt="${alt}" align="top"></picture>`;
function status(s) {
  const score = `Won ${s.won}, lost ${s.lost}.`;
  if (s.boom !== null) return `Boom. ${name(s.boom)} was a mine. Click any square to start a new board. ${score}`;
  if (cleared(s)) return `Cleared. Click any square to start a new board. ${score}`;
  if (s.first === null) return `New board. The first square is always safe. ${score}`;
  return `${CELLS - MINES - s.open.length} squares to go. ${score}`;
}
// Which picture a square shows. Mines only appear once the board is finished.
function face(s, set, open, i) {
  if (i === s.boom) return ['b', 'the mine that went off'];
  if (over(s) && set.has(i)) return [s.boom === null ? 'f' : 'm', 'mine'];
  return open.has(i) ? [count(set, i), `${count(set, i)} nearby`] : ['x', 'closed'];
}
function render(s, seed, repo) {
  const set = mines(seed, s.start, s.first), open = new Set(s.open);
  const game = current(s) === null ? 'new+game' : `game+${current(s)}`;
  const url = i => `https://github.com/${repo}/issues/new?title=mines%3A+${name(i)}%2C+${game}&amp;body=Press+Create.+The+board+updates+by+itself.`;
  const cell = i => {
    const [file, say] = face(s, set, open, i), img = art(`t-${file}`, `${name(i)}, ${say}`);
    return over(s) || !open.has(i) ? `<a href="${url(i)}">${img}</a>` : img;
  };
  const rows = [...Array(N).keys()].map(y => [...Array(N).keys()].map(x => cell(y * N + x)).join(''));
  return `<p align="center">${art('top', `Minesweeper, ${MINES} mines`)}<br>${rows.join('<br>')}<br><sub>${status(s)}</sub></p>`;
}
function put(readme, board) {
  const a = readme.indexOf(START), b = readme.indexOf(END);
  if (a < 0 || b < a) throw new Error('README.md has lost its mines markers');
  return readme.slice(0, a + START.length) + '\n' + board + '\n' + readme.slice(b);
}
module.exports = { render, put, status };
