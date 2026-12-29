// One of the game's challenges, easy-1. Of the 360 codes without a repeated color, only this one fits.
const CLUES = [[2, 3, 0, 5], [1, 5, 0, 3], [5, 1, 3, 0]], CODE = [2, 4, 0, 1];
// The game's standard pins, in its order.
const PINS = ["#d93a3f", "#ffd84a", "#2fc08a", "#2f78f0", "#fff", "#d58cf5"];
const TEXT = {
  en: {
    colors: ["Red", "Yellow", "Green", "Blue", "White", "Purple"],
    clue: (number, pins, dots, rings) => `Guess ${number}: ${pins}. Solid dots: ${dots}. Rings: ${rings}.`,
    filled: (place, color) => `Place ${place}, ${color}, tap to remove`,
    empty: place => `Place ${place}, empty`,
    ask: "Which code fits all three answers?",
    full: "Your row is full. Tap a pin in it to take it out.",
    unfinished: "Fill all four places first.",
    repeats: "No color is used twice here.",
    misses: rows => rows.length === 3 ? "That doesn’t fit any of the three answers."
      : `That doesn’t fit ${rows.length === 1 ? "answer" : "answers"} ${rows.join(" and ")}.`,
    solved: "Solved! That’s the only code that fits.",
    badEmail: "That email address doesn’t look right. Please check it.",
    failed: "That didn’t go through. Please write to hello@drathar.dev instead, and I’ll add you.",
  },
  hu: {
    colors: ["Piros", "Sárga", "Zöld", "Kék", "Fehér", "Lila"],
    clue: (number, pins, dots, rings) => `${number}. tipp: ${pins}. Teli pont: ${dots}. Karika: ${rings}.`,
    filled: (place, color) => `${place}. hely, ${color}, koppints rá, ha kivennéd`,
    empty: place => `${place}. hely, üres`,
    ask: "Melyik kód illik mindhárom válaszhoz?",
    full: "Megtelt a sorod. Koppints benne egy korongra, ha kivennéd.",
    unfinished: "Előbb töltsd ki mind a négy helyet.",
    repeats: "Itt egy szín csak egyszer szerepelhet.",
    misses: rows => rows.length === 3 ? "Ez egyik válaszhoz sem illik."
      : `Ez nem illik ${rows.length === 1 ? "ehhez a válaszhoz" : "ezekhez a válaszokhoz"}: ${rows.join(" és ")}.`,
    solved: "Megfejtetted! Ez az egyetlen kód, amely illik.",
    badEmail: "Ez az e-mail-cím nem tűnik jónak. Nézd meg még egyszer!",
    failed: "Ez most nem ment át. Írj inkább a hello@drathar.dev címre, és felveszlek.",
  },
}[document.documentElement.lang];

const clues = document.getElementById("clues"), row = document.getElementById("row"), colors = document.getElementById("colors");
const say = document.getElementById("status"), check = document.getElementById("check"), won = document.getElementById("won");
const pin = color => `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="${PINS[color]}"/></svg>`;
const names = pins => pins.map(color => TEXT.colors[color]).join(", ");
// Only for guesses and codes that don't repeat a color.
function answer(guess, code) {
  const dots = guess.filter((color, i) => color === code[i]).length;
  return { dots, rings: guess.filter(color => code.includes(color)).length - dots };
}
const fits = (clue, code) => {
  const given = answer(clue, CODE), would = answer(clue, code);
  return given.dots === would.dots && given.rings === would.rings;
};
let places = [null, null, null, null], solved = false;

clues.innerHTML = CLUES.map((clue, i) => {
  const { dots, rings } = answer(clue, CODE);
  return `<li role="img" aria-label="${TEXT.clue(i + 1, names(clue), dots, rings)}"><b>${i + 1}</b>${clue.map(pin).join("")}
    <span class="marks">${"<i></i>".repeat(dots)}${'<i class="ring"></i>'.repeat(rings)}</span></li>`;
}).join("");
row.innerHTML = '<button type="button"></button>'.repeat(4);
colors.innerHTML = PINS.map((_, color) => `<button type="button" aria-label="${TEXT.colors[color]}">${pin(color)}</button>`).join("");

function draw(text, missed = []) {
  [...row.children].forEach((button, i) => {
    const color = places[i];
    button.innerHTML = color === null ? "" : pin(color);
    button.ariaLabel = color === null ? TEXT.empty(i + 1) : TEXT.filled(i + 1, TEXT.colors[color]);
  });
  [...clues.children].forEach((clue, i) => clue.classList.toggle("missed", missed.includes(i + 1)));
  say.textContent = text;
}
colors.addEventListener("click", event => {
  const button = event.target.closest("button"), place = places.indexOf(null);
  if (!button || solved) return;
  if (place < 0) return draw(TEXT.full);
  places[place] = [...colors.children].indexOf(button);
  draw(TEXT.ask);
});
row.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button || solved) return;
  places[[...row.children].indexOf(button)] = null;
  draw(TEXT.ask);
});
check.addEventListener("click", () => {
  if (places.includes(null)) return draw(TEXT.unfinished);
  if (new Set(places).size < 4) return draw(TEXT.repeats);
  const missed = [1, 2, 3].filter(number => !fits(CLUES[number - 1], places));
  if (missed.length) return draw(TEXT.misses(missed), missed);
  solved = true;
  draw(TEXT.solved);
  check.hidden = true;
  won.hidden = false;
  won.focus({ preventScroll: true });
});
document.querySelector(".play").hidden = false;
draw(TEXT.ask);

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
      ? TEXT.badEmail
      : TEXT.failed;
    return;
  }
  form.hidden = true;
  const done = document.getElementById("done");
  done.hidden = false;
  done.focus();
});
