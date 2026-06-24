const data = window.BIRTHDAY_PAGE;
const textTargets = document.querySelectorAll("[data-config-text]");
const imageTargets = document.querySelectorAll("[data-config-img]");
const petals = document.querySelector("[data-petals]");
const gallery = document.querySelector("[data-gallery]");
const typed = document.querySelector("[data-typed]");
const letterButton = document.querySelector(".open-letter");
const pickButton = document.querySelector("[data-pick]");
const picked = document.querySelector("[data-picked]");
const wishLayer = document.querySelector("[data-wish-layer]");
const musicButton = document.querySelector(".music-btn");

let audio;
let audioContext;
let musicLoopTimer;
let musicStarted = false;
let musicBooting = false;
let typingStarted = false;

document.title = `${data.name}生日快乐`;

textTargets.forEach((node) => {
  node.textContent = data[node.dataset.configText] || "";
});

imageTargets.forEach((node) => {
  node.src = data[node.dataset.configImg] || "";
});

gallery.innerHTML = data.cards
  .map(
    (card) => `
      <figure class="flower-card">
        <img src="${card.src}" alt="${card.title}">
        <h3>${card.title}</h3>
        <p>${card.text}</p>
      </figure>
    `,
  )
  .join("");

function buildPetals() {
  petals.innerHTML = "";

  for (let index = 0; index < 26; index += 1) {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.setProperty("--x", `${Math.random() * 100}vw`);
    petal.style.setProperty("--drift", `${-18 + Math.random() * 36}vw`);
    petal.style.setProperty("--duration", `${12 + Math.random() * 12}s`);
    petal.style.setProperty("--delay", `${Math.random() * -16}s`);
    petal.style.background = index % 3 === 0 ? "rgba(216, 140, 155, 0.5)" : index % 3 === 1 ? "rgba(231, 176, 119, 0.42)" : "rgba(124, 154, 114, 0.36)";
    petals.appendChild(petal);
  }
}

function typeLetter() {
  if (typingStarted) return;
  typingStarted = true;
  let index = 0;
  const content = data.letterBody;
  const timer = setInterval(() => {
    typed.textContent = content.slice(0, index);
    index += 1;
    if (index > content.length) clearInterval(timer);
  }, 34);
}

function playTone(frequency, start, duration, gainValue = 0.11) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  oscillator.type = "sine";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.001, start);
  gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.04);
}

function scheduleMelody() {
  if (!audioContext || audioContext.state !== "running") return;

  const start = audioContext.currentTime + 0.04;
  const notes = [392, 440, 523, 587, 523, 440, 392, 494, 587, 659, 587, 523, 440, 392];
  notes.forEach((note, index) => {
    playTone(note, start + index * 0.28, 0.22, index % 4 === 0 ? 0.1 : 0.075);
  });
}

async function startGeneratedMusic() {
  if (musicBooting || musicStarted) return musicStarted;
  musicBooting = true;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) {
    musicBooting = false;
    return false;
  }

  audioContext = audioContext || new AudioCtor();
  await audioContext.resume();

  if (audioContext.state !== "running") {
    musicBooting = false;
    return false;
  }

  musicStarted = true;
  musicBooting = false;
  musicButton.classList.add("is-playing");
  scheduleMelody();
  musicLoopTimer = window.setInterval(scheduleMelody, 4200);
  return true;
}

async function startMusic() {
  if (musicStarted) return true;

  if (audio) {
    audio.muted = false;
    audio.volume = 0.48;
    await audio.play();
    musicStarted = true;
    musicButton.classList.add("is-playing");
    return true;
  }

  return startGeneratedMusic();
}

function armMusicFallback() {
  const unlock = () => {
    startMusic().catch(() => {});
  };

  ["pointerdown", "touchstart", "click", "keydown", "scroll"].forEach((eventName) => {
    window.addEventListener(eventName, unlock, { once: true, passive: true });
  });
}

function autoStartMusic() {
  startMusic().then((started) => {
    if (!started) armMusicFallback();
  }).catch(() => {
    musicBooting = false;
    armMusicFallback();
  });
}

function flowerWish() {
  wishLayer.innerHTML = "";

  for (let index = 0; index < 70; index += 1) {
    const petal = document.createElement("span");
    const angle = Math.random() * Math.PI * 2;
    const distance = 88 + Math.random() * 300;
    petal.className = "wish-petal";
    petal.style.left = `${50 + (Math.random() - 0.5) * 10}%`;
    petal.style.top = `${50 + (Math.random() - 0.5) * 9}%`;
    petal.style.setProperty("--x", `${Math.cos(angle) * distance}px`);
    petal.style.setProperty("--y", `${Math.sin(angle) * distance}px`);
    petal.style.setProperty("--r", `${Math.random() * 180}deg`);
    petal.style.setProperty("--delay", `${Math.random() * 0.55}s`);
    petal.style.setProperty("--duration", `${3.1 + Math.random() * 1.2}s`);
    petal.style.background = index % 3 === 0 ? "#d88c9b" : index % 3 === 1 ? "#e7b077" : "#7c9a72";
    wishLayer.appendChild(petal);
  }

  window.setTimeout(() => {
    wishLayer.innerHTML = "";
  }, 4700);
}

letterButton.addEventListener("click", () => {
  document.querySelector(".letter").scrollIntoView({ behavior: "smooth" });
  window.setTimeout(typeLetter, 520);
  startMusic().catch(() => {});
});

pickButton.addEventListener("click", () => {
  const text = data.picks[Math.floor(Math.random() * data.picks.length)];
  picked.textContent = text;
  picked.classList.remove("is-visible");
  void picked.offsetWidth;
  picked.classList.add("is-visible");
  flowerWish();
  startMusic().catch(() => {});
});

if (data.musicUrl) {
  audio = new Audio(data.musicUrl);
  audio.loop = true;
  audio.preload = "auto";
  audio.autoplay = true;
  audio.playsInline = true;
  audio.volume = 0.48;
}

musicButton.addEventListener("click", async () => {
  if (musicStarted) {
    if (audio && !audio.paused) audio.pause();
    if (audioContext) audioContext.suspend().catch(() => {});
    window.clearInterval(musicLoopTimer);
    musicLoopTimer = undefined;
    musicStarted = false;
    musicButton.classList.remove("is-playing");
    return;
  }

  await startMusic();
});

const letterObserver = new IntersectionObserver(
  (entries) => {
    if (entries.some((entry) => entry.isIntersecting)) typeLetter();
  },
  { threshold: 0.45 },
);

buildPetals();
letterObserver.observe(document.querySelector(".letter"));
window.addEventListener("pageshow", autoStartMusic);
document.addEventListener("DOMContentLoaded", autoStartMusic);
document.addEventListener("WeixinJSBridgeReady", autoStartMusic);
window.setTimeout(autoStartMusic, 680);
