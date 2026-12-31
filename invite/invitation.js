(() => {
  "use strict";
  const sealed = document.querySelector("#sealed");
  const letter = document.querySelector("#letter");
  const envelope = document.querySelector("#open-envelope");
  const accept = document.querySelector("#accept");
  const status = document.querySelector("#registration-status");
  const decline = document.querySelector("#decline");
  const declineResponse = document.querySelector("#decline-response");
  let opening = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function registrationLink(value) {
    try {
      const url = new URL(String(value || ""));
      if (url.protocol !== "https:" || url.username || url.password) return "";
      if (url.hostname === "docs.google.com" && /^\/forms\/d\/(?:e\/)?[\w-]+\/viewform\/?$/.test(url.pathname)) return url.href;
      if (url.hostname === "forms.gle" && /^\/[\w-]+\/?$/.test(url.pathname)) return url.href;
    } catch (_) {}
    return "";
  }
  function openLetter() {
    if (opening) return;
    opening = true;
    envelope.setAttribute("aria-expanded", "true");
    sealed.classList.add("opening");
    window.setTimeout(() => {
      sealed.hidden = true;
      letter.hidden = false;
      document.querySelector("#letter-title").focus({preventScroll:true});
      window.scrollTo(0, 0);
    }, reduced.matches ? 0 : 1120);
  }
  envelope.addEventListener("click", openLetter);
  document.querySelector("#replay").addEventListener("click", () => {
    letter.hidden = true;
    sealed.hidden = false;
    sealed.classList.remove("opening");
    envelope.setAttribute("aria-expanded", "false");
    declineResponse.hidden = true;
    opening = false;
    envelope.focus({preventScroll:true});
    window.scrollTo(0,0);
  });
  decline.addEventListener("click", () => { declineResponse.hidden = false; });
  accept.addEventListener("click", event => {
    if (!accept.hasAttribute("href")) event.preventDefault();
  });
  // The public API already exposes the competition record. Only accept verified Forms URLs.
  // The organiser's private setup script adds the responder URL when registration is ready.
  Promise.resolve().then(() => ArenaData.load()).then(data => {
    const href = registrationLink(data.competition.registrationUrl);
    if (!href) {
      status.textContent = "Registration is not open yet. Check back later.";
      return;
    }
    accept.href = href;
    accept.removeAttribute("aria-disabled");
    accept.removeAttribute("tabindex");
    accept.removeAttribute("role");
    status.textContent = "Google sign-in is required for uploading your profile photo.";
  }).catch(() => {
    status.textContent = "Registration availability could not be checked. Refresh to try again.";
  });
})();