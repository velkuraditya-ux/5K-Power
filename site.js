const header = document.querySelector(".site-header");
const progress = document.querySelector(".progress");
const menuButton = document.querySelector(".menu-toggle");
const mobileMenu = document.querySelector(".mobile-menu");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function updateScrollUI() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (header) header.classList.toggle("scrolled", window.scrollY > 12);
  if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
}

window.addEventListener("scroll", updateScrollUI, { passive: true });
window.addEventListener("resize", updateScrollUI, { passive: true });
updateScrollUI();

if (menuButton && mobileMenu) {
  const closeMenu = () => {
    mobileMenu.classList.remove("open");
    document.body.classList.remove("menu-open");
    menuButton.setAttribute("aria-expanded", "false");
  };

  menuButton.addEventListener("click", () => {
    const open = mobileMenu.classList.toggle("open");
    document.body.classList.toggle("menu-open", open);
    menuButton.setAttribute("aria-expanded", String(open));
  });

  mobileMenu.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobileMenu.classList.contains("open")) closeMenu();
  });
}

// Assign subtle staggered entrance delays for sibling reveal items inside heroes and card grids
document.querySelectorAll(".hero-content, .cards, .soon-grid").forEach((group) => {
  const items = group.querySelectorAll(":scope > .reveal");
  items.forEach((item, index) => {
    item.style.setProperty("--reveal-delay", `${Math.min(index * 85, 260)}ms`);
  });
});

const reveals = [...document.querySelectorAll(".reveal")];
if (reduceMotion || !("IntersectionObserver" in window)) {
  reveals.forEach((element) => element.classList.add("visible"));
} else {
  const revealElement = (element, observer) => {
    element.classList.add("visible");
    if (observer) observer.unobserve(element);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      revealElement(entry.target, observer);
    });
  }, { threshold: 0.02, rootMargin: "0px 0px 40px 0px" });

  reveals.forEach((element) => observer.observe(element));

  // Fallback for fast scrollbar drags or anchor jumps that skip intermediate intersections
  const revealInOrAboveViewport = () => {
    const cutoff = window.innerHeight + 40;
    reveals.forEach((element) => {
      if (element.classList.contains("visible")) return;
      if (element.getBoundingClientRect().top <= cutoff) {
        revealElement(element, observer);
      }
    });
  };
  window.addEventListener("scroll", revealInOrAboveViewport, { passive: true });
  revealInOrAboveViewport();
}
