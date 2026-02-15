/* ---------------------------
  Micro-interactions + gentle UX
  - IntersectionObserver reveals sections as you scroll
  - Copy-to-clipboard buttons
  - Mood toggle (cinematic/cozy)
  - Tiny confetti (subtle, not chaotic)
  - Lock button hides "timeline" + "misunderstanding" for privacy
  - Download note as text file
---------------------------- */

function toast(msg){
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1500);
}

function estimateReadingTime(text){
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 200));
  return `${mins} min read`;
}

async function copyToClipboard(text){
  await navigator.clipboard.writeText(text);
}

function getNoteText(){
  const note = document.querySelector(".note");
  return note ? note.innerText.trim() : "";
}

/* Reveal sections on scroll */
const observer = new IntersectionObserver((entries) => {
  for (const e of entries){
    if (e.isIntersecting){
      e.target.classList.add("is-visible");
      observer.unobserve(e.target);
    }
  }
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

/* Populate metadata */
document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("readingTime").textContent = estimateReadingTime(getNoteText());

/* Buttons */
document.getElementById("copyNoteBtn").addEventListener("click", async () => {
  try{
    await copyToClipboard(getNoteText());
    toast("Note copied. (Calm wins.)");
  } catch {
    toast("Copy failed — clipboard blocked.");
  }
});

document.getElementById("copyLinkBtn").addEventListener("click", async () => {
  try{
    await copyToClipboard(window.location.href);
    toast("Link copied.");
  } catch {
    toast("Copy failed — clipboard blocked.");
  }
});

document.getElementById("scrollToNote").addEventListener("click", () => {
  document.getElementById("note").scrollIntoView({ behavior: "smooth" });
});

/* Mood toggle: Cinematic ↔ Cozy */
const moodBtn = document.getElementById("toggleMode");
const moodLabel = document.getElementById("moodLabel");

function setMood(mode){
  if (mode === "cozy"){
    document.body.classList.add("mood-cozy");
    moodLabel.textContent = "Cozy";
    localStorage.setItem("mood", "cozy");
    toast("Mood set to Cozy. (Soft lighting engaged.)");
  } else {
    document.body.classList.remove("mood-cozy");
    moodLabel.textContent = "Cinematic";
    localStorage.setItem("mood", "cinematic");
    toast("Mood set to Cinematic. (Score: subtle.)");
  }
}

const savedMood = localStorage.getItem("mood") || "cinematic";
setMood(savedMood);

moodBtn.addEventListener("click", () => {
  const now = document.body.classList.contains("mood-cozy") ? "cozy" : "cinematic";
  setMood(now === "cozy" ? "cinematic" : "cozy");
});

/* Lock/hide sensitive sections */
let locked = false;
document.getElementById("lockBtn").addEventListener("click", () => {
  locked = !locked;

  const timeline = document.getElementById("story");
  const mis = document.getElementById("misunderstanding");

  if (locked){
    if (timeline) timeline.style.display = "none";
    if (mis) mis.style.display = "none";
    toast("Hidden: extra details removed.");
  } else {
    if (timeline) timeline.style.display = "";
    if (mis) mis.style.display = "";
    toast("Visible: sections restored.");
  }
});

/* Download note as .txt */
document.getElementById("downloadBtn").addEventListener("click", () => {
  const text = getNoteText();
  const blob = new Blob([text + "\n"], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "human-note.txt";
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
  toast("Downloaded. (Proof you can close chapters.)");
});

/* Tiny confetti (subtle + short) */
document.getElementById("confettiBtn").addEventListener("click", () => {
  // Minimal confetti: create small particles, fade quickly
  const count = 22;
  const duration = 900;

  for (let i = 0; i < count; i++){
    const p = document.createElement("span");
    p.className = "particle";
    p.textContent = Math.random() > 0.5 ? "✦" : "•";

    const startX = window.innerWidth * 0.15 + Math.random() * window.innerWidth * 0.7;
    const startY = window.scrollY + 120;
    const drift = (Math.random() - 0.5) * 220;
    const rise = 120 + Math.random() * 120;

    p.style.left = `${startX}px`;
    p.style.top = `${startY}px`;
    p.style.opacity = "0.9";
    p.style.position = "absolute";
    p.style.pointerEvents = "none";
    p.style.fontSize = `${12 + Math.random() * 10}px`;
    p.style.filter = "drop-shadow(0 8px 20px rgba(0,0,0,.25))";
    p.style.transition = `transform ${duration}ms ease, opacity ${duration}ms ease`;

    document.body.appendChild(p);

    // trigger motion next tick
    requestAnimationFrame(() => {
      p.style.transform = `translate(${drift}px, -${rise}px) rotate(${Math.random()*180}deg)`;
      p.style.opacity = "0";
    });

    setTimeout(() => p.remove(), duration + 60);
  }

  toast("Tiny celebration deployed. Responsibly.");
});
