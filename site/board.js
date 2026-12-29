// The rules are Cellmate's: Conway's Game of Life with two sides and walls.
const COLUMNS = 33, ROWS = 15, NONE = 0, MINE = 1, YOURS = 2;

const LETTERS = {
  d: ["...#", "...#", ".###", "#..#", "#..#", "#..#", ".###"],
  r: ["...", "...", "#.#", "##.", "#..", "#..", "#.."],
  a: ["....", "....", ".##.", "...#", ".###", "#..#", ".###"],
  t: [".#.", ".#.", "###", ".#.", ".#.", ".#.", "..#"],
  h: ["#...", "#...", "###.", "#..#", "#..#", "#..#", "#..#"],
};

function spell(word) {
  const cells = new Uint8Array(COLUMNS * ROWS);
  let left = 1;
  for (const letter of word) {
    LETTERS[letter].forEach((line, y) => [...line].forEach((mark, x) => {
      if (mark === "#") cells[(y + 4) * COLUMNS + left + x] = MINE;
    }));
    left += LETTERS[letter][0].length + 1;
  }
  return cells;
}

function next(cells) {
  return cells.map((cell, square) => {
    const column = square % COLUMNS, row = (square - column) / COLUMNS;
    let mine = 0, yours = 0;
    for (let y = Math.max(0, row - 1); y <= Math.min(ROWS - 1, row + 1); y++) {
      for (let x = Math.max(0, column - 1); x <= Math.min(COLUMNS - 1, column + 1); x++) {
        const other = y * COLUMNS + x;
        if (other === square) continue;
        if (cells[other] === MINE) mine++;
        if (cells[other] === YOURS) yours++;
      }
    }
    if (mine + yours === 2) return cell;
    // A newborn cell belongs to whoever owns most of its three parents.
    if (mine + yours === 3) return cell || (mine > yours ? MINE : YOURS);
    return NONE;
  });
}

const canvas = document.getElementById("board");
const pen = canvas.getContext("2d");
const run = document.getElementById("run");
const status = document.getElementById("status");
const pace = matchMedia("(prefers-reduced-motion: reduce)").matches ? 800 : 160;

let cells, generation, timer = 0, seen, cursor = Math.floor(COLUMNS * ROWS / 2);

function draw() {
  const size = canvas.width / COLUMNS;
  pen.clearRect(0, 0, canvas.width, canvas.height);
  cells.forEach((cell, square) => {
    const x = square % COLUMNS * size, y = Math.floor(square / COLUMNS) * size;
    const shape = (color, inset, radius) => {
      pen.fillStyle = color;
      pen.beginPath();
      pen.roundRect(x + inset * size, y + inset * size, size * (1 - 2 * inset), size * (1 - 2 * inset), radius * size);
      pen.fill();
    };
    shape("#242a31", .06, .18);
    if (cell === MINE) shape("#ff7a66", .06, .18);
    if (cell === YOURS) shape("#fff", .08, .42);
    if (square === cursor && canvas.matches(":focus-visible")) {
      pen.strokeStyle = "#fff";
      pen.lineWidth = size * .14;
      pen.strokeRect(x, y, size, size);
    }
  });
}

function count(side) {
  return cells.filter(cell => cell === side).length;
}

function pause() {
  clearInterval(timer);
  timer = 0;
  run.textContent = "Play";
}

function report(ending = "") {
  status.textContent = `Generation ${generation}. Mine ${count(MINE)}, yours ${count(YOURS)}. ${ending}`.trim();
}

function advance() {
  cells = next(cells);
  generation++;
  draw();
  const key = cells.join("");
  if (!cells.some(Boolean)) {
    pause();
    report("Everyone died out.");
  } else if (seen.has(key)) {
    pause();
    report("It repeats from here.");
  } else {
    seen.add(key);
  }
}

function toggle(square) {
  if (cells[square] === MINE) return;
  cells[square] = cells[square] === YOURS ? NONE : YOURS;
  seen = new Set();
  draw();
  if (!timer) report();
}

function reset() {
  pause();
  cells = spell("drathar");
  generation = 0;
  seen = new Set();
  status.textContent = "The squares are mine. Tap an empty tile to add yours, then press Play.";
  draw();
}

run.addEventListener("click", () => {
  if (timer) {
    pause();
    report();
    return;
  }
  if (!cells.some(Boolean)) reset();
  seen = new Set([cells.join("")]);
  run.textContent = "Pause";
  status.textContent = "Playing by Cellmate’s rules.";
  timer = setInterval(advance, pace);
});
document.getElementById("reset").addEventListener("click", reset);

canvas.addEventListener("click", event => {
  const box = canvas.getBoundingClientRect();
  const column = Math.min(COLUMNS - 1, Math.floor((event.clientX - box.left) / box.width * COLUMNS));
  const row = Math.min(ROWS - 1, Math.floor((event.clientY - box.top) / box.height * ROWS));
  cursor = row * COLUMNS + column;
  toggle(cursor);
});

canvas.addEventListener("keydown", event => {
  const column = cursor % COLUMNS, row = Math.floor(cursor / COLUMNS);
  if (event.key === "ArrowLeft" && column > 0) cursor--;
  else if (event.key === "ArrowRight" && column < COLUMNS - 1) cursor++;
  else if (event.key === "ArrowUp" && row > 0) cursor -= COLUMNS;
  else if (event.key === "ArrowDown" && row < ROWS - 1) cursor += COLUMNS;
  else if (event.key === " ") toggle(cursor);
  else if (!event.key.startsWith("Arrow")) return;
  event.preventDefault();
  draw();
});
canvas.addEventListener("focus", draw);
canvas.addEventListener("blur", draw);

new ResizeObserver(() => {
  canvas.width = Math.round(canvas.clientWidth * devicePixelRatio);
  canvas.height = Math.round(canvas.width * ROWS / COLUMNS);
  draw();
}).observe(canvas);

document.querySelector(".play").hidden = false;
reset();
