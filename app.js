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