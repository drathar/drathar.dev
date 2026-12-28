// One of the game's challenges, medium-24. A9 is the only square that wins.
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
    square.ariaLabel = `${name(i)}, ${{ m: "yours", c: "the computer’s" }[cells[i]] || "empty"}`;
  });
}
function reset() {
  cells = squares.map((_, i) => START[name(i)] || "");
  busy = false;
  board.classList.remove("busy");
  again.hidden = won.hidden = true;
  say.textContent = "Which square wins?";
  draw();
}
const wait = () => new Promise(done => setTimeout(done, 800));
async function place(i) {
  if (busy || cells[i]) return;
  busy = true;
  board.classList.add("busy");
  cells[i] = "m";
  say.textContent = `You added ${name(i)}.`;
  draw(i);
  for (let generation = 1; generation <= 3 && count("c") && count("m"); generation++) {
    await wait();
    cells = next(cells);
    say.textContent = `Generation ${generation} of 3`;
    draw();
  }
  await wait();
  const win = !count("c") && count("m") > 0, left = count("c");
  say.textContent = win ? `${name(i)} it is! Ready for a computer that fights back?`
    : !count("m") ? `${name(i)}: your cells died out.`
    : `${name(i)}: ${left} dark ${left === 1 ? "cell" : "cells"} survived.`;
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

const form = document.getElementById("form"), error = document.getElementById("error");
form.addEventListener("submit", async event => {
  event.preventDefault();
  const send = form.querySelector("button");
  send.disabled = true;
  error.textContent = "";
  const answer = await fetch(form.action, { method: "POST", body: new FormData(form) }).catch(() => null);
  send.disabled = false;
  if (!answer?.ok) {
    error.textContent = answer?.status === 422
      ? "That email address doesn’t look right. Please check it."
      : "That didn’t go through. Please write to hello@drathar.dev instead, and I’ll add you.";
    return;
  }
  form.hidden = true;
  const done = document.getElementById("done");
  done.hidden = false;
  done.focus();
});
