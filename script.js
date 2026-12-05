"use strict";

const weddingTime = new Date("2026-12-31T16:00:00+05:30");
const screens = Array.from(document.querySelectorAll(".screen"));
const openingScreen = document.getElementById("opening");
const openButton = document.getElementById("open-invitation");
const music = document.getElementById("background-music");
const musicToggle = document.getElementById("music-toggle");
const musicNotice = document.getElementById("music-notice");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let noticeTimeout;

function showNotice(message) {
  musicNotice.textContent = message;
  musicNotice.classList.add("is-visible");
  window.clearTimeout(noticeTimeout);
  noticeTimeout = window.setTimeout(() => musicNotice.classList.remove("is-visible"), 4500);
}

function updateMusicButton(isPlaying) {
  musicToggle.setAttribute("aria-pressed", String(isPlaying));
  musicToggle.setAttribute("aria-label", isPlaying ? "Pause background music" : "Play background music");
  musicToggle.title = isPlaying ? "Pause background music" : "Play background music";
}

async function playMusic() {
  try {
    await music.play();
    updateMusicButton(true);
    return true;
  } catch (error) {
    updateMusicButton(false);
    if (error.name === "NotAllowedError") {
      showNotice("Your browser blocked playback. Tap Music to try again.");
    } else {
      showNotice("Music could not play. Check that your licensed assets/nasheed.mp3 file is present and playable.");
    }
    return false;
  }
}

music.addEventListener("play", () => updateMusicButton(true));
music.addEventListener("pause", () => updateMusicButton(false));
music.addEventListener("error", () => {
  updateMusicButton(false);
  showNotice("Add a licensed MP3 named nasheed.mp3 inside the assets folder to enable music.");
});

function activateScreen(screenId) {
  const nextScreen = document.getElementById(screenId);
  if (!nextScreen || !nextScreen.classList.contains("screen")) return;

  screens.forEach((screen) => {
    const active = screen === nextScreen;
    screen.classList.toggle("is-active", active);
    screen.setAttribute("aria-hidden", String(!active));
  });
  window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  if (screenId === "invitation") observeReveals();
}

openButton.addEventListener("click", () => {
  openingScreen.classList.add("envelope-open");
  playMusic();
  window.setTimeout(() => activateScreen("invitation"), reducedMotion ? 50 : 850);
});

document.querySelectorAll("[data-screen]").forEach((control) => {
  control.addEventListener("click", (event) => {
    event.preventDefault();
    activateScreen(control.dataset.screen);
  });
});

musicToggle.addEventListener("click", async () => {
  if (music.paused) {
    await playMusic();
  } else {
    music.pause();
  }
});

function updateCountdown() {
  const remaining = weddingTime.getTime() - Date.now();
  if (remaining <= 0) {
    document.getElementById("countdown").hidden = true;
    document.getElementById("countdown-complete").hidden = false;
    return;
  }
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  document.getElementById("days").textContent = String(days).padStart(3, "0");
  document.getElementById("hours").textContent = String(hours).padStart(2, "0");
  document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
  document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
}
updateCountdown();
window.setInterval(updateCountdown, 1000);

function observeReveals() {
  const revealItems = document.querySelectorAll("#invitation .reveal:not(.is-revealed)");
  if (!("IntersectionObserver" in window) || reducedMotion) {
    revealItems.forEach((item) => item.classList.add("is-revealed"));
    return;
  }
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-revealed");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => observer.observe(item));
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const destination = document.querySelector(link.getAttribute("href"));
    if (destination && !link.dataset.screen) {
      event.preventDefault();
      destination.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
    }
  });
});

document.getElementById("calendar-button").addEventListener("click", () => {
  const start = "20261231T103000Z";
  const end = "20261231T123000Z";
  const event = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Akmal and Nida//Wedding Invitation//EN",
    "CALSCALE:GREGORIAN", "BEGIN:VEVENT", `DTSTART:${start}`, `DTEND:${end}`,
    "SUMMARY:Akmal & Nida — Wedding Celebration", "LOCATION:PULINJOLI HOUSE",
    "DESCRIPTION:With gratitude to Allah, join us to celebrate the wedding of Akmal and Nida.",
    "URL:https://maps.app.goo.gl/DRzJa8m6Mt3UJiJV6?g_st=ic",
    "END:VEVENT", "END:VCALENDAR"
  ].join("\r\n");
  const file = new Blob([event], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const download = document.createElement("a");
  download.href = url;
  download.download = "akmal-nida-wedding.ics";
  document.body.append(download);
  download.click();
  download.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  document.getElementById("action-feedback").textContent = "Calendar event downloaded. Open it to add the celebration to your calendar.";
});

document.getElementById("share-button").addEventListener("click", async () => {
  const shareData = {
    title: "Akmal & Nida — Wedding Invitation",
    text: "You are warmly invited to celebrate Akmal and Nida on 31 December 2026 at PULINJOLI HOUSE.",
    url: window.location.href
  };
  const feedback = document.getElementById("action-feedback");
  try {
    if (navigator.share) {
      await navigator.share(shareData);
    } else if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(window.location.href);
      feedback.textContent = "Invitation link copied. Share it with your loved ones.";
    } else {
      window.prompt("Copy and share this invitation link:", window.location.href);
    }
  } catch (error) {
    if (error.name !== "AbortError") {
      feedback.textContent = "Sharing isn’t available here. Copy the page address from your browser to share it.";
    }
  }
});

function addAmbientParticles() {
  if (reducedMotion) return;
  const host = document.querySelector(".details-screen");
  for (let index = 0; index < 14; index += 1) {
    const particle = document.createElement("span");
    particle.className = "particle";
    particle.setAttribute("aria-hidden", "true");
    particle.style.left = `${5 + Math.random() * 90}%`;
    particle.style.top = `${8 + Math.random() * 84}%`;
    particle.style.setProperty("--duration", `${6 + Math.random() * 7}s`);
    particle.style.animationDelay = `${Math.random() * 8}s`;
    host.append(particle);
  }
}
addAmbientParticles();
