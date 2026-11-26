// ===== EDIT ME =====
const CONFIG = {
  friendName: "Barirah imup 145cm",   // your best friend's name
  myName: "Dea cantik pake banget",        // your name
  caption1: "Ini foto jaman kita masi muda",
  caption2: "Kita jarang foto selain photobooth ya kayaknya...",
  caption3: "Ini foto kita pas uda glow up hihi"
};
// ===================

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

$$("[data-text]").forEach((el) => (el.textContent = CONFIG[el.dataset.text]));

// If a photo is missing, remove it so the placeholder note shows
$$(".photo img").forEach((img) => {
  img.addEventListener("error", () => img.remove());
  if (img.complete && !img.naturalWidth) img.remove();
});

/* ---------- Page turning ---------- */
const pages = $$(".page");
let current = 0;

const dots = pages.map((_, i) => {
  const dot = document.createElement("button");
  dot.className = "dot";
  dot.setAttribute("aria-label", `Go to page ${i + 1}`);
  dot.addEventListener("click", () => show(i));
  $("#dots").appendChild(dot);
  return dot;
});

function show(n) {
  current = Math.max(0, Math.min(pages.length - 1, n));
  pages.forEach((page, i) => {
    page.classList.toggle("active", i === current);
    page.classList.toggle("turned", i < current);
    page.inert = i !== current;
  });
  dots.forEach((dot, i) =>
    i === current ? dot.setAttribute("aria-current", "step") : dot.removeAttribute("aria-current"));
  $("#prev").disabled = current === 0;
  $("#next").disabled = current === pages.length - 1;
  pages[current].querySelector(".content").scrollTop = 0;
}

$("#prev").addEventListener("click", () => show(current - 1));
$("#next").addEventListener("click", () => show(current + 1));
$$("[data-next]").forEach((b) => b.addEventListener("click", () => { burst(); show(current + 1); }));
document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") show(current + 1);
  if (e.key === "ArrowLeft") show(current - 1);
});

// Swipe on phones
let startX = 0, startY = 0;
$("#book").addEventListener("touchstart", (e) => {
  startX = e.touches[0].clientX;
  startY = e.touches[0].clientY;
}, { passive: true });
$("#book").addEventListener("touchend", (e) => {
  const dx = e.changedTouches[0].clientX - startX;
  const dy = e.changedTouches[0].clientY - startY;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) show(current + (dx < 0 ? 1 : -1));
}, { passive: true });

/* ---------- Questions: add or replace them here ---------- */
const QUESTIONS = [
  {
    q: "Kegiatan apa yang selalu kita lakukan saat ketemu??",
    yes: "Ghibah, foto-foto, ketawa",
    no: "Belajar Agama Khonghucu",
    win: "Correct! Ada aja yg diomongin yee 🎉"
  },
  {
    q: "Kalau aku jadi monyet, kamu masih mau temenan sama aku gak?",
    yes: "Of course!",
    no: "Who are you?",
    win: "Great. emang sesama monyet tu harus setia kewan 🙊"
  }
];

const no = $("#no"), yes = $("#yes"), reply = $("#reply");
const teases = [
  "Oops! The button ran away. How strange…",
  "Princess didn't accept that answer.",
  "Are you sure? 👀",
  "Even the Princess is disappointed."
];
let tries = 0, step = 0;

const more = document.createElement("button");
more.className = "btn ghost";
more.textContent = "Next question";
reply.after(more);

function showQuestion(n) {
  step = n;
  tries = 0;
  $(".question").textContent = QUESTIONS[n].q;
  yes.textContent = QUESTIONS[n].yes;
  no.textContent = QUESTIONS[n].no;
  no.hidden = false;
  no.style.transform = "";
  yes.style.fontSize = "";
  more.hidden = true;
  reply.textContent = "Choose wisely. The unicorn is watching.";
}

function dodge() {
  const x = (tries % 2 ? 1 : -1) * (10 + Math.random() * 40);
  const y = (Math.random() < .5 ? -1 : 1) * (35 + Math.random() * 20);
  no.style.transform = `translate(${x}px, ${y}px)`;
  reply.textContent = teases[tries % teases.length];
  yes.style.fontSize = `${Math.min(1 + ++tries * .07, 1.35)}rem`;
}
no.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") dodge(); });
no.addEventListener("click", dodge);
yes.addEventListener("click", () => {
  no.hidden = true;
  reply.textContent = QUESTIONS[step].win;
  more.hidden = step === QUESTIONS.length - 1;
  burst();
});
more.addEventListener("click", () => showQuestion(step + 1));
showQuestion(0);

/* ---------- Ending ---------- */
$("#gift").addEventListener("click", () => {
  $("#coupon").hidden = false;
  $("#gift").hidden = true;
  burst();
  setTimeout(() => $("#coupon").scrollIntoView({ block: "nearest" }), 50);
});
$("#replay").addEventListener("click", () => {
  showQuestion(0);
  $("#coupon").hidden = true;
  $("#gift").hidden = false;
  show(0);
});

/* ---------- Ending ---------- */
$("#gift").addEventListener("click", () => {
  $("#coupon").hidden = false;
  $("#gift").hidden = true;
  burst();
  setTimeout(() => $("#coupon").scrollIntoView({ block: "nearest" }), 50);
});
$("#replay").addEventListener("click", () => {
  no.hidden = false;
  no.style.transform = "";
  yes.style.fontSize = "";
  tries = 0;
  reply.textContent = "Choose wisely. The unicorn is watching.";
  $("#coupon").hidden = true;
  $("#gift").hidden = false;
  show(0);
});

/* ---------- Petals, sparkles and confetti ---------- */
const canvas = $("#magic"), ctx = canvas.getContext("2d");
const colors = ["#ff8fc4", "#ffc2df", "#ffd978", "#ffffff", "#c9a7ff"];
let bits = [];

function resize() {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = innerWidth * ratio;
  canvas.height = innerHeight * ratio;
  canvas.style.width = innerWidth + "px";
  canvas.style.height = innerHeight + "px";
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}
addEventListener("resize", resize);
resize();

function bit(x, y, vx, vy, size, life) {
  return { x, y, vx, vy, size, life, spin: Math.random() * 6, color: colors[Math.floor(Math.random() * colors.length)] };
}
const petal = (y) => bit(Math.random() * innerWidth, y, Math.random() - .5, .4 + Math.random() * .8, 3 + Math.random() * 5, Infinity);

function burst() {
  if (calm) return;
  for (let i = 0; i < 110; i++) {
    const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 7;
    bits.push(bit(innerWidth / 2, innerHeight / 2, Math.cos(a) * s, Math.sin(a) * s, 3 + Math.random() * 5, 100));
  }
}

function draw() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  bits = bits.filter((b) => b.life > 0);
  for (const b of bits) {
    b.x += b.vx + Math.sin(b.spin) * .4;
    b.y += b.vy;
    b.spin += .03;
    b.life--;
    if (b.life !== Infinity) { b.vy += .1; b.vx *= .98; }
    else if (b.y > innerHeight + 10) { b.y = -10; b.x = Math.random() * innerWidth; }
    ctx.globalAlpha = Math.min(.85, b.life / 40);
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.ellipse(b.x, b.y, b.size, b.size * .55, b.spin, 0, Math.PI * 2);
    ctx.fill();
  }
  requestAnimationFrame(draw);
}

if (!calm) {
  for (let i = 0; i < 30; i++) bits.push(petal(Math.random() * innerHeight));
  draw();

  // Gentle 3D tilt and sparkle trail following the mouse
  let last = 0;
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    $("#book").style.setProperty("--ry", `${(e.clientX / innerWidth - .5) * 5}deg`);
    $("#book").style.setProperty("--rx", `${(.5 - e.clientY / innerHeight) * 4}deg`);
    if (e.timeStamp - last > 60) {
      last = e.timeStamp;
      bits.push(bit(e.clientX, e.clientY, Math.random() - .5, 0, 2.5, 35));
    }
  });
}

show(0);
/* ---------- Background music ---------- */
const song = $("#song"), musicBtn = $("#music");
song.volume = 0.4;
const label = () => (musicBtn.textContent = song.paused ? "🎵 Play music" : "🔇 Pause music");
song.addEventListener("play", label);
song.addEventListener("pause", label);
musicBtn.addEventListener("click", () => (song.paused ? song.play() : song.pause()));
$("[data-next]").addEventListener("click", () => song.play());

/* ---------- Fancy page transitions ---------- */
const corner = document.createElement("button");
corner.className = "corner";
corner.setAttribute("aria-label", "Turn the page");
corner.addEventListener("click", () => show(current + 1));
$("#book").appendChild(corner);

// Shower of sparkles every time a page turns
function sparkleTrail() {
  if (calm) return;
  const box = $("#book").getBoundingClientRect();
  for (let i = 0; i < 70; i++) {
    bits.push(bit(
      box.left + Math.random() * box.width,
      box.top + Math.random() * box.height,
      -1 - Math.random() * 4, -Math.random() * 4,
      2 + Math.random() * 4, 40 + Math.random() * 40
    ));
  }
}

const turnPage = show;
show = function (n) {
  const before = current;
  turnPage(n);
  if (current !== before) sparkleTrail();
  corner.hidden = current === pages.length - 1;
};

/* ---------- Page turn on EVERY page ---------- */
let flip = null;

function endFlip() {
  if (!flip) return;
  flip.animation.cancel();
  flip.old.classList.remove("leaving");
  flip.sheet.style.zIndex = "";
  flip = null;
}

const changePage = show;
show = function (n) {
  const before = current;
  endFlip();
  pages.forEach((page) => page.classList.remove("returning"));
  changePage(n);
  if (current === before || calm) return;

  const forward = current > before;
  // Forward: the old page turns away. Backward: the earlier page turns back in.
  const sheet = pages[forward ? before : current];
  const old = pages[before];
  old.classList.add("leaving");          // stays visible during the turn
  if (!forward) sheet.classList.add("returning");
  sheet.style.zIndex = 4;

  const flat = { transform: "perspective(1800px) rotateY(0deg)", filter: "brightness(1)", opacity: 1 };
  const open = { transform: "perspective(1800px) rotateY(-105deg)", filter: "brightness(.65)", opacity: 0 };
  const half = { transform: "perspective(1800px) rotateY(-60deg)", filter: "brightness(.85)", opacity: 1 };
  const animation = sheet.animate(
    forward ? [flat, half, open] : [open, half, flat],
    { duration: 1200, easing: "ease-in-out", fill: "both" }
  );
  flip = { animation, sheet, old };
  animation.onfinish = endFlip;
};