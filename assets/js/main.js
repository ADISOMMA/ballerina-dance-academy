const menu = document.querySelector("[data-menu]");

if (menu) {
  const menuButton = menu.querySelector("summary");

  menu.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link) return;

    menu.open = false;

    const section = document.getElementById(link.hash.slice(1));
    if (section) {
      section.setAttribute("tabindex", "-1");
      section.focus({ preventScroll: true });
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      menuButton.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (!reducedMotion.matches && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        observer.unobserve(entry.target);
      }
    }
  }, { threshold: 0.13 });

  document.querySelectorAll("[data-reveal]").forEach((item) => observer.observe(item));
}

const gallery = document.querySelector("[data-gallery]");

if (gallery) {
  const track = gallery.querySelector("[data-track]");
  const controls = gallery.querySelector("[data-gallery-controls]");
  const previous = gallery.querySelector("[data-prev]");
  const next = gallery.querySelector("[data-next]");

  const updateControls = () => {
    const maximum = track.scrollWidth - track.clientWidth;
    controls.hidden = maximum <= 1;
    previous.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft >= maximum - 1;
  };

  const move = (direction) => {
    const [first, second] = track.children;
    const step = second.offsetLeft - first.offsetLeft;
    track.scrollBy({
      left: direction * step,
      behavior: reducedMotion.matches ? "instant" : "smooth"
    });
  };

  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  track.addEventListener("scroll", updateControls, { passive: true });
  window.addEventListener("resize", updateControls);
  updateControls();
}
