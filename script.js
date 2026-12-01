// ==========================================
// 1. GLASS SIDEBAR NAV
// ==========================================
const sidebar = document.getElementById("sidebar");
const sideLinks = [...document.querySelectorAll(".side-link")];
const sidePill = document.getElementById("sidePill");
const sidebarToggle = document.getElementById("sidebarToggle");
const isRail = () => window.matchMedia("(min-width: 1024px) and (hover: hover)").matches;

// Open on hover / keyboard focus; the chevron keeps it open ("pinned")
function setOpen(open) {
  sidebar.classList.toggle("open", open || sidebar.classList.contains("pinned"));
}
sidebar.addEventListener("mouseenter", () => isRail() && setOpen(true));
sidebar.addEventListener("mouseleave", () => setOpen(false));
sidebar.addEventListener("focusin", () => isRail() && setOpen(true));
sidebar.addEventListener("focusout", (e) => { if (!sidebar.contains(e.relatedTarget)) setOpen(false); });
sidebarToggle.addEventListener("click", () => {
  const pinned = sidebar.classList.toggle("pinned");
  sidebarToggle.setAttribute("aria-pressed", String(pinned));
  sidebarToggle.setAttribute("aria-label", pinned ? "Let menu close" : "Keep menu open");
  setOpen(pinned);
});

// Slide the white pill behind the active link
function movePill(link) {
  sidePill.style.setProperty("--x", link.offsetLeft + "px");
  sidePill.style.setProperty("--y", link.offsetTop + "px");
  sidePill.classList.add("ready");
}
function setActive(id) {
  sideLinks.forEach((link) => {
    const on = link.dataset.section === id;
    link.classList.toggle("active", on);
    if (on) {
      link.setAttribute("aria-current", "true");
      movePill(link);
    } else {
      link.removeAttribute("aria-current");
    }
  });
}

// Scroll spy: whichever section crosses the middle of the screen is active
const spy = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
  { rootMargin: "-45% 0px -50% 0px" }
);
sideLinks.forEach((link) => {
  const section = document.getElementById(link.dataset.section);
  if (section) spy.observe(section);
});
setActive("home");
window.addEventListener("resize", () => {
  const active = document.querySelector(".side-link.active");
  if (active) movePill(active);
});

// ==========================================
// 4. MAGNETIC BUTTONS (move slightly towards the mouse)
// ==========================================
document.querySelectorAll(".magnetic").forEach((btn) => {
  btn.addEventListener("mousemove", (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    btn.style.transform = `translate(${x * 0.5}px, ${y * 0.35}px)`;
  });

  btn.addEventListener("mouseleave", () => {
    btn.style.transform = "";
  });
});

// ==========================================
// 5. HERO: AUTOMATION CARD PLAYS STEP BY STEP
// ==========================================
const flowCard = document.getElementById("flowCard");
const flowSteps = [...flowCard.querySelectorAll(".flow-step")];
const flowFoot = document.getElementById("flowFoot");
const flowTimer = document.getElementById("flowTimer");
const stepTimes = flowSteps.map((step) => parseFloat(step.querySelector("em").textContent));
let flowRun = 0;      // bumps on every restart so old timers stop
let flowVisible = false;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function playFlow() {
  const run = ++flowRun;
  flowCard.classList.add("playing");
  [...flowSteps, flowFoot].forEach((el) => el.classList.remove("show", "current"));
  flowTimer.textContent = "0.0s";
  await wait(500);

  for (let i = 0; i < flowSteps.length; i++) {
    if (run !== flowRun) return;
    flowSteps[i - 1]?.classList.remove("current");
    flowSteps[i].classList.add("show", "current");
    flowTimer.textContent = stepTimes[i].toFixed(1) + "s";
    await wait(850);
  }
  if (run !== flowRun) return;
  flowSteps.at(-1).classList.remove("current");
  flowFoot.classList.add("show");
  await wait(3200);
  if (run === flowRun && flowVisible && !document.hidden) playFlow();
}

// Show everything at once for people who prefer less motion
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  new IntersectionObserver(([entry]) => {
    const wasVisible = flowVisible;
    flowVisible = entry.isIntersecting;
    if (flowVisible && !wasVisible) playFlow();
  }).observe(flowCard);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && flowVisible) playFlow();
  });
}

// ==========================================
// 6. CURSOR SPOTLIGHT (only on devices with a mouse)
// ==========================================
const glow = document.getElementById("cursorGlow");
const hasMouse = window.matchMedia("(hover: hover)").matches;

if (hasMouse) {
  let mouseX = 0, mouseY = 0; // where the mouse is
  let glowX = 0, glowY = 0;   // where the glow is

  window.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    glow.classList.add("visible");
  });

  // Move the glow 10% of the way to the mouse every frame, so it trails smoothly
  function moveGlow() {
    glowX += (mouseX - glowX) * 0.1;
    glowY += (mouseY - glowY) * 0.1;
    glow.style.transform = `translate(${glowX}px, ${glowY}px)`;
    requestAnimationFrame(moveGlow);
  }
  moveGlow();
}

// ==========================================
// 7. LIGHT INSIDE SERVICE CARDS FOLLOWS THE MOUSE
// ==========================================
document.querySelectorAll(".service-card").forEach((card) => {
  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty("--x", e.clientX - rect.left + "px");
    card.style.setProperty("--y", e.clientY - rect.top + "px");
  });
});


// ==========================================
// 8. SCROLL REVEAL (elements fade up as you scroll to them)
// ==========================================

// Which elements should reveal. Items inside the same parent get a small
// delay one after another (a "stagger"), so a row of cards doesn't pop in all at once.
const revealGroups = [
  ".section > .eyebrow, .section > .section-title, .section > .section-text",
  ".service-card",
  ".workflow",
  ".about-text, .skills-card",
  ".highlight",
  ".project-card",
  ".contact-form",
];

revealGroups.forEach((selector) => {
  document.querySelectorAll(selector).forEach((el) => {
    el.classList.add("reveal");
    const index = [...el.parentElement.children].indexOf(el);
    el.style.setProperty("--delay", Math.min(index, 4) * 70 + "ms");
  });
});

// IntersectionObserver tells us when an element enters the screen
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target); // reveal only once
      }
    });
  },
  { rootMargin: "0px 0px -80px 0px" } // start a little before it's fully on screen
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// ==========================================
// 9. CONTACT FORM (sends to /api/lead, which forwards to the n8n workflow)
// ==========================================
const contactForm = document.getElementById("contactForm");
const formStatus = document.getElementById("formStatus");

contactForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(contactForm));
  formStatus.className = "form-status";

  if (!data.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    formStatus.textContent = "Please add your name and a valid email.";
    formStatus.classList.add("error");
    return;
  }

  const button = contactForm.querySelector("button");
  button.disabled = true;
  formStatus.textContent = "Sending…";
  data.source = "portfolio";

  try {
    const res = await fetch("/api/lead", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await res.json();
    if (!result.ok) throw new Error(result.error);
    contactForm.reset();
    formStatus.textContent = result.forwarded
      ? "Thanks! Your message is in. Check your inbox for a reply shortly."
      : "Sorry, my inbox isn't connected right now, so this didn't reach me. Please message me on LinkedIn or Fiverr instead.";
    formStatus.classList.add(result.forwarded ? "ok" : "error");
  } catch (error) {
    formStatus.textContent = error.message || "Something went wrong. Please try again.";
    formStatus.classList.add("error");
  } finally {
    button.disabled = false;
  }
});
