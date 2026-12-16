import { BIRTHDAY_CONFIG } from "./config.js";
import { BirthdayAudio } from "./audio.js";

const audio = new BirthdayAudio(BIRTHDAY_CONFIG.audio.customTrackUrl);

const stages = {
  blossom1: document.getElementById("stage-blossom-1"),
  passcode: document.getElementById("stage-passcode"),
  blossom2: document.getElementById("stage-blossom-2"),
  note: document.getElementById("stage-note"),
  scrapbook: document.getElementById("stage-scrapbook"),
};

const bloomOverlay = document.getElementById("bloom-overlay");
const audioToggle = document.getElementById("audio-toggle");
const srStatus = document.getElementById("sr-status");

let currentStage = "blossom1";
let enteredCode = "";
let isTransitioning = false;

/* ---------------------------------------------------------
   1. Populate Copy & Photos from BIRTHDAY_CONFIG
   --------------------------------------------------------- */
function hydrateFromConfig() {
  const getByPath = (obj, path) =>
    path.split(".").reduce((acc, key) => (acc ? acc[key] : undefined), obj);

  document.querySelectorAll("[data-config]").forEach((el) => {
    const val = getByPath(BIRTHDAY_CONFIG, el.dataset.config);
    if (typeof val === "string") {
      el.textContent = val;
    }
  });

  // Recipient & monogram
  document.getElementById("scrapbook-hero-name").textContent = BIRTHDAY_CONFIG.recipientName;
  document.getElementById("card-recipient-name").textContent = BIRTHDAY_CONFIG.recipientName;
  document.getElementById("wax-monogram").textContent = BIRTHDAY_CONFIG.waxSealMonogram || "♡";
  document.title = `Special Delivery for ${BIRTHDAY_CONFIG.recipientName} — Happy Birthday`;

  // Notecard lines
  const linesWrap = document.getElementById("notecard-lines");
  linesWrap.replaceChildren();
  BIRTHDAY_CONFIG.notecard.lines.forEach((line) => {
    const p = document.createElement("p");
    p.textContent = line;
    linesWrap.appendChild(p);
  });

  // Photos
  const notecardImg = document.getElementById("notecard-photo");
  notecardImg.src = BIRTHDAY_CONFIG.notecard.photo;
  notecardImg.alt = BIRTHDAY_CONFIG.notecard.photoAlt;

  const leftPol = document.getElementById("polaroid-photo-left");
  leftPol.src = BIRTHDAY_CONFIG.polaroids.leftPhoto;
  leftPol.alt = BIRTHDAY_CONFIG.polaroids.leftAlt;

  const rightPol = document.getElementById("polaroid-photo-right");
  rightPol.src = BIRTHDAY_CONFIG.polaroids.rightPhoto;
  rightPol.alt = BIRTHDAY_CONFIG.polaroids.rightAlt;

  const stampImg = document.getElementById("stamp-photo");
  stampImg.src = BIRTHDAY_CONFIG.stamp.photo;
  stampImg.alt = BIRTHDAY_CONFIG.stamp.photoAlt;

  // Cutout letter tiles ("MEMORIES")
  const buildCutout = (containerId, word) => {
    const el = document.getElementById(containerId);
    if (!el) return;
    el.replaceChildren();
    Array.from(word).forEach((ch) => {
      const span = document.createElement("span");
      span.textContent = ch;
      el.appendChild(span);
    });
  };
  buildCutout("envelope-cutout", BIRTHDAY_CONFIG.polaroids.cutoutWord);
  buildCutout("collage-cutout", BIRTHDAY_CONFIG.polaroids.cutoutWord);
}

/* ---------------------------------------------------------
   2. Botanical Flower Burst Overlay (Uploaded Flower Elements)
   --------------------------------------------------------- */
const FLOWER_ASSETS = [
  "assets/elements/flower-pink.png",
  "assets/elements/flower-purple.png",
  "assets/elements/flower-blue.png",
];

function createFlowerElement(src) {
  const img = document.createElement("img");
  img.src = src;
  img.alt = "";
  img.decoding = "async";
  return img;
}

function triggerFlowerBurst(mode = "cascade", onCovered) {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) {
    onCovered();
    return;
  }

  bloomOverlay.replaceChildren();
  const count = 34;

  for (let i = 0; i < count; i += 1) {
    const wrap = document.createElement("div");
    wrap.className = "bloom-flower";
    const src = FLOWER_ASSETS[i % FLOWER_ASSETS.length];
    wrap.appendChild(createFlowerElement(src));

    let xPct;
    let yPct;
    let delayMs;

    if (mode === "cascade") {
      // Sweeps upward from bottom-left across full viewport like Video 2 (00:03-00:05)
      const t = i / count;
      xPct = ((i * 29) % 108) - 4;
      yPct = 100 - ((t * 95 + ((i * 17) % 24)) % 106);
      delayMs = Math.round(t * 420);
    } else {
      // Radial burst expanding from center like Video 2 (00:13-00:15)
      const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.28;
      const radius = 8 + ((i * 19) % 48);
      xPct = 50 + Math.cos(angle) * radius * 1.15;
      yPct = 50 + Math.sin(angle) * radius * 1.05;
      delayMs = Math.round((radius / 55) * 320);
    }

    const sizePx = 115 + ((i * 37) % 140);
    wrap.style.setProperty("--x", `${xPct}%`);
    wrap.style.setProperty("--y", `${yPct}%`);
    wrap.style.setProperty("--size", `${sizePx}px`);
    wrap.style.setProperty("--delay", `${delayMs}ms`);
    wrap.style.setProperty("--rot-start", `${-25 + (i % 5) * 12}deg`);
    wrap.style.setProperty("--rot-mid", `${-10 + (i % 7) * 6}deg`);
    wrap.style.setProperty("--rot-end", `${12 + (i % 4) * 10}deg`);
    bloomOverlay.appendChild(wrap);
  }

  bloomOverlay.classList.add("is-active");

  // Switch underlying screen right as flowers reach full coverage
  window.setTimeout(() => {
    onCovered();
  }, 620);

  window.setTimeout(() => {
    bloomOverlay.classList.remove("is-active");
    bloomOverlay.replaceChildren();
    isTransitioning = false;
  }, 1950);
}

/* ---------------------------------------------------------
   3. Stage Navigation + View Transitions + Focus Routing
   --------------------------------------------------------- */
const STAGE_FOCUS_TARGETS = {
  blossom1: "touch-title-1",
  passcode: "passcode-heading",
  blossom2: "touch-title-2",
  note: "note-heading",
  scrapbook: "scrapbook-hero-name",
};

function switchStage(targetKey, { useViewTransition = true, announce = "" } = {}) {
  const updateDOM = () => {
    Object.entries(stages).forEach(([key, el]) => {
      const active = key === targetKey;
      el.hidden = !active;
      el.classList.toggle("stage--active", active);
    });
    currentStage = targetKey;
    if (targetKey === "scrapbook") {
      window.scrollTo({ top: 0, behavior: "instant" });
      setupScrapbookScroll();
    }
  };

  const afterUpdate = () => {
    const focusId = STAGE_FOCUS_TARGETS[targetKey];
    if (focusId) {
      document.getElementById(focusId)?.focus({ preventScroll: true });
    }
    if (announce) {
      srStatus.textContent = announce;
    }
  };

  if (useViewTransition && document.startViewTransition) {
    const vt = document.startViewTransition(() => updateDOM());
    vt.finished.finally(afterUpdate);
  } else {
    updateDOM();
    afterUpdate();
  }
}

/* ---------------------------------------------------------
   4. Stage Interactions (Blossoms, Passcode 2167, Audio)
   --------------------------------------------------------- */
document.getElementById("blossom-trigger-1").addEventListener("click", () => {
  if (isTransitioning) return;
  isTransitioning = true;
  audio.start();
  audio.playBloomChime();
  triggerFlowerBurst("cascade", () => {
    switchStage("passcode", {
      useViewTransition: false,
      announce: "Passcode screen. Enter the 4-digit code.",
    });
  });
});

// Passcode logic
const pinDotsWrap = document.getElementById("pin-dots");
const pinDots = Array.from(pinDotsWrap.querySelectorAll(".pin-dot"));
const passcodeFeedback = document.getElementById("passcode-feedback");

function renderPinDots() {
  pinDots.forEach((dot, idx) => {
    dot.classList.toggle("is-filled", idx < enteredCode.length);
  });
  pinDotsWrap.setAttribute("aria-label", `${enteredCode.length} of 4 digits entered`);
}

function handleDigitInput(digit) {
  if (isTransitioning || currentStage !== "passcode") return;
  if (enteredCode.length >= 4) return;

  passcodeFeedback.textContent = "";
  pinDotsWrap.classList.remove("is-error");
  enteredCode += digit;
  audio.playTap(enteredCode.length - 1);
  renderPinDots();

  if (enteredCode.length === 4) {
    if (enteredCode === BIRTHDAY_CONFIG.passcode) {
      isTransitioning = true;
      audio.playBloomChime();
      window.setTimeout(() => {
        switchStage("blossom2", {
          useViewTransition: true,
          announce: "Unlocked. Touch the blossom to reveal your gift.",
        });
        isTransitioning = false;
      }, 240);
    } else {
      audio.playErrorChime();
      pinDotsWrap.classList.add("is-error");
      passcodeFeedback.textContent = BIRTHDAY_CONFIG.intro.wrongCodeHint;
      window.setTimeout(() => {
        enteredCode = "";
        pinDotsWrap.classList.remove("is-error");
        renderPinDots();
      }, 520);
    }
  }
}

function handleBackspace() {
  if (isTransitioning || currentStage !== "passcode" || enteredCode.length === 0) return;
  enteredCode = enteredCode.slice(0, -1);
  passcodeFeedback.textContent = "";
  pinDotsWrap.classList.remove("is-error");
  renderPinDots();
}

document.querySelectorAll(".key-btn[data-digit]").forEach((btn) => {
  btn.addEventListener("click", () => handleDigitInput(btn.dataset.digit));
});

document.getElementById("key-backspace").addEventListener("click", handleBackspace);

document.addEventListener("keydown", (e) => {
  if (currentStage !== "passcode") return;
  if (/^[0-9]$/.test(e.key)) {
    handleDigitInput(e.key);
  } else if (e.key === "Backspace") {
    handleBackspace();
  } else if (e.key === "Escape") {
    enteredCode = "";
    renderPinDots();
  }
});

// Stage 3: Second Blossom -> Stage 4 Opening Note
document.getElementById("blossom-trigger-2").addEventListener("click", () => {
  if (isTransitioning) return;
  isTransitioning = true;
  audio.playBloomChime();
  triggerFlowerBurst("radial", () => {
    switchStage("note", {
      useViewTransition: false,
      announce: "Birthday note revealed.",
    });
  });
});

// Stage 4 -> Scrapbook (Video 1)
document.getElementById("enter-scrapbook-btn").addEventListener("click", () => {
  audio.playBloomChime();
  switchStage("scrapbook", {
    useViewTransition: true,
    announce: `Special delivery for ${BIRTHDAY_CONFIG.recipientName}. Scroll to open the envelope.`,
  });
});

// Replay / Back buttons
function resetToStart() {
  enteredCode = "";
  passcodeFeedback.textContent = "";
  renderPinDots();
  isTransitioning = false;
  switchStage("blossom1", {
    useViewTransition: true,
    announce: "Returned to start.",
  });
}

document.getElementById("back-to-start").addEventListener("click", resetToStart);
document.getElementById("replay-intro-btn").addEventListener("click", resetToStart);
document.getElementById("footer-replay-btn").addEventListener("click", resetToStart);

document.getElementById("scroll-top-btn").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// Audio Mute/Unmute Toggle
audioToggle.addEventListener("click", () => {
  const muted = audio.toggleMute();
  audioToggle.setAttribute("aria-pressed", String(muted));
  audioToggle.setAttribute("aria-label", muted ? "Unmute background music" : "Mute background music");
});

/* ---------------------------------------------------------
   5. Scrapbook Scroll-Driven Fallback & Wax Seal Click
   --------------------------------------------------------- */
let scrapbookInitialized = false;

function setupScrapbookScroll() {
  const envelopeStage = document.getElementById("envelope-stage");
  const waxSealBtn = document.getElementById("wax-seal-btn");

  if (!scrapbookInitialized) {
    scrapbookInitialized = true;

    waxSealBtn.addEventListener("click", () => {
      const targetY = envelopeStage.offsetTop + Math.round(envelopeStage.offsetHeight * 0.48);
      window.scrollTo({ top: targetY, behavior: "smooth" });
    });

    const supportsScrollTimeline = CSS.supports(
      "(animation-timeline: scroll()) and (animation-range: 0% 100%)"
    );
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!supportsScrollTimeline && !prefersReduced) {
      let ticking = false;
      const updateEnvelopeProgress = () => {
        ticking = false;
        if (currentStage !== "scrapbook") return;
        const rect = envelopeStage.getBoundingClientRect();
        const scrollable = Math.max(1, envelopeStage.offsetHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
        envelopeStage.style.setProperty("--env-p", progress.toFixed(4));
      };

      window.addEventListener(
        "scroll",
        () => {
          if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(updateEnvelopeProgress);
          }
        },
        { passive: true }
      );
      updateEnvelopeProgress();
    }

    // Card entry fallback when view() timeline isn't supported
    const supportsViewTimeline = CSS.supports(
      "(animation-timeline: view()) and (animation-range: entry)"
    );
    if (!supportsViewTimeline && !prefersReduced) {
      const cards = document.querySelectorAll(".reveal-card");
      cards.forEach((card) => card.classList.add("is-fallback-hidden"));
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-fallback-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.16 }
      );
      cards.forEach((card) => observer.observe(card));
    }
  }
}

hydrateFromConfig();
renderPinDots();
FLOWER_ASSETS.forEach((src) => {
  const pre = new Image();
  pre.src = src;
});
