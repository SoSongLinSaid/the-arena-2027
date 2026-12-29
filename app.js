const seasonLabels = {
  1: "SEASON 01 / JAN — MAR",
  2: "SEASON 02 / APR — JUN",
  3: "SEASON 03 / JUL — SEP",
  4: "SEASON 04 / OCT — DEC"
};

document.querySelectorAll(".season-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".season-tab").forEach((item) => {
      item.classList.remove("selected");
      item.setAttribute("aria-pressed", "false");
    });
    tab.classList.add("selected");
    tab.setAttribute("aria-pressed", "true");
    const season = Number(tab.dataset.season);
    document.querySelector("#timeline-season").textContent = seasonLabels[season];
    document.querySelectorAll(".week-point").forEach((point, index) => {
      point.classList.toggle("current", index === 0);
    });
  });
});

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector("#main-nav");

if (menuToggle && mainNav) {
menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  mainNav.classList.toggle("open", !isOpen);
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});
}

// Load the published competition dataset. The page remains usable if the file is unavailable.
async function loadCompetitionData() {
  try {
    const response = await fetch("data/competition.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`Dataset request failed: ${response.status}`);
    const data = await response.json();

    const prizeValue = document.querySelector(".prize-value strong");
    const prizeCurrency = document.querySelector(".prize-value .currency");
    const prizeNote = document.querySelector(".prize-note");
    if (prizeValue && Number.isFinite(data.competition?.annualPrizePool)) {
      prizeValue.textContent = Number(data.competition.annualPrizePool).toLocaleString("en-MY");
    }
    if (prizeCurrency) prizeCurrency.textContent = data.competition?.currency === "MYR" ? "RM" : (data.competition?.currency || "RM");
    if (prizeNote && data.competition?.prizeAllocationStatus === "pending") {
      prizeNote.textContent = "ANNUAL TOTAL · ALLOCATION PENDING";
    }

    const seasonNames = new Map((data.seasons || []).map((season) => [Number(season.quarter), season]));
    document.querySelectorAll(".season-tab").forEach((tab) => {
      const season = seasonNames.get(Number(tab.dataset.season));
      if (!season) return;
      tab.setAttribute("aria-label", `${season.label}, quarter ${season.quarter}`);
    });

    document.documentElement.dataset.dataStatus = "loaded";
  } catch (error) {
    console.warn("Competition data could not be loaded; static fallback content remains visible.", error);
    document.documentElement.dataset.dataStatus = "fallback";
  }
}

loadCompetitionData();

const sectionRailLinks = [...document.querySelectorAll(".section-rail-link")];
if (sectionRailLinks.length) {
  const sections = sectionRailLinks.map(link => document.getElementById(link.dataset.section)).filter(Boolean);
  const setActiveSection = (id) => {
    sectionRailLinks.forEach(link => {
      const active = link.dataset.section === id;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };
  const observer = new IntersectionObserver(entries => {
    const visible = entries.filter(entry => entry.isIntersecting).sort((a,b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) setActiveSection(visible.target.id);
  }, { rootMargin: "-25% 0px -55% 0px", threshold: [0, .15, .35, .6] });
  sections.forEach(section => observer.observe(section));
  sectionRailLinks.forEach(link => link.addEventListener("click", () => setActiveSection(link.dataset.section)));
}
