// One of the game's challenges, medium-24. A9 is the only square that wins.
const TEXT = {
  en: {
    mine: "yours", theirs: "the computer’s", empty: "empty",
    ask: "Which square wins?",
    added: square => `You added ${square}.`,
    generation: number => `Generation ${number} of 3`,
    won: square => `${square} it is! Ready for a computer that fights back?`,
    diedOut: square => `${square}: your cells died out.`,
    survived: (square, left) => `${square}: ${left} dark ${left === 1 ? "cell" : "cells"} survived.`,
  },
  hu: {
    mine: "a tiéd", theirs: "a gépé", empty: "üres",
    ask: "Melyik mező nyer?",
    added: square => `Ide tettél: ${square}.`,
    generation: number => `${number}. generáció a 3-ból`,
    won: square => `${square}: ez az! Jöhet egy gép, amelyik vissza is vág?`,
    diedOut: square => `${square}: elfogytak a sejtjeid.`,
    survived: (square, left) => `${square}: ${left} sötét sejt életben maradt.`,
  },
}[document.documentElement.lang];

const COLUMNS = 9, ROWS = 12, START = { C9: "m", E9: "m", B10: "m", B5: "c", D5: "c", B6: "c", E6: "c", C7: "c" };
const board = document.getElementById("board"), say = document.getElementById("status");
const again = document.getElementById("again"), won = document.getElementById("won");
const name = i => String.fromCharCode(65 + i % COLUMNS) + (Math.floor(i / COLUMNS) + 1);
let cells, busy;

document.querySelectorAll(".mini").forEach(mini => mini.innerHTML = [...mini.dataset.cells].map(mark =>
  `<i class="${{ m: "m", x: "m dies", "+": "born" }[mark] || ""}"></i>`).join(""));
board.innerHTML = '<button type="button" tabindex="-1"></button>'.repeat(COLUMNS * ROWS);
const squares = [...board.children];
squares[0].tabIndex = 0;

function next(cells) {
  return cells.map((cell, i) => {
    const x = i % COLUMNS, y = Math.floor(i / COLUMNS);
    const near = cells.filter((_, j) => j !== i && Math.abs(j % COLUMNS - x) < 2 && Math.abs(Math.floor(j / COLUMNS) - y) < 2).join("");
    if (near.length === 2) return cell;
    if (near.length === 3) return cell || (near.replaceAll("c", "").length > 1 ? "m" : "c");
    return "";
  });
}
const count = side => cells.filter(cell => cell === side).length;
function draw(placed = -1) {
  squares.forEach((square, i) => {
    square.className = cells[i] + (i === placed ? " new" : "");
    square.ariaLabel = `${name(i)}, ${{ m: TEXT.mine, c: TEXT.theirs }[cells[i]] || TEXT.empty}`;
  });
}
function reset() {
  cells = squares.map((_, i) => START[name(i)] || "");
  busy = false;
  board.classList.remove("busy");
  again.hidden = won.hidden = true;
  say.textContent = TEXT.ask;
  draw();
}
const wait = () => new Promise(done => setTimeout(done, 800));
async function place(i) {
  if (busy || cells[i]) return;
  busy = true;
  board.classList.add("busy");
  cells[i] = "m";
  say.textContent = TEXT.added(name(i));
  draw(i);
  for (let generation = 1; generation <= 3 && count("c") && count("m"); generation++) {
    await wait();
    cells = next(cells);
    say.textContent = TEXT.generation(generation);
    draw();
  }
  await wait();
  const win = !count("c") && count("m") > 0, left = count("c");
  say.textContent = win ? TEXT.won(name(i))
    : !count("m") ? TEXT.diedOut(name(i))
    : TEXT.survived(name(i), left);
  won.hidden = !win;
  again.hidden = win;
}
board.addEventListener("click", event => { const i = squares.indexOf(event.target); if (i >= 0) place(i); });
board.addEventListener("keydown", event => {
  const i = squares.indexOf(document.activeElement), step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -COLUMNS, ArrowDown: COLUMNS }[event.key];
  if (!step) return;
  event.preventDefault();
  if (Math.abs(step) === 1 && Math.floor((i + step) / COLUMNS) !== Math.floor(i / COLUMNS)) return;
  if (!squares[i + step]) return;
  squares[i].tabIndex = -1;
  squares[i + step].tabIndex = 0;
  squares[i + step].focus();
});
again.addEventListener("click", reset);
document.querySelector(".play").hidden = false;
reset();

// The page can't see who joined the group, so either button in step 1 leads to step 2.
const group = document.getElementById("group"), game = document.getElementById("game");
function showStep(step) {
  group.hidden = step !== group;
  game.hidden = step !== game;
}
function goTo(step) {
  showStep(step);
  step.querySelector("h3").focus();
  // Storage can be switched off. Then the page starts at step 1 next time.
  try { localStorage.setItem("cellmate-step", step.id); } catch {}
}
let saved;
try { saved = localStorage.getItem("cellmate-step"); } catch {}
showStep(saved === "game" ? game : group);
document.querySelectorAll(".step .text").forEach(button => button.hidden = false);
group.querySelectorAll(".button, .text").forEach(button => button.addEventListener("click", () => goTo(game)));
game.querySelector(".text").addEventListener("click", () => goTo(group));
