const menu = document.querySelector("[data-menu]");

if (menu) {
  const toggle = menu.querySelector("summary");

  menu.addEventListener("click", (event) => {
    const link = event.target.closest("a[href^='#']");
    if (!link) return;

    menu.open = false;
    const target = document.getElementById(link.hash.slice(1));
    if (target) {
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      toggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  });
}

if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  const reveal = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (isIntersecting) {
        target.classList.add("has-entered");
        reveal.unobserve(target);
      }
    }
  }, { threshold: 0.12 });

  document.querySelectorAll("[data-reveal]").forEach((item) => reveal.observe(item));
}

const gallery = document.querySelector("[data-gallery]");
const dialog = gallery.querySelector("[data-lightbox]");

if (typeof dialog.showModal === "function") {
  const expanded = dialog.querySelector("img");

  gallery.addEventListener("click", (event) => {
    const link = event.target.closest(".gallery-grid a");
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    expanded.src = link.href;
    expanded.alt = link.querySelector("img").alt;
    dialog.showModal();
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}
