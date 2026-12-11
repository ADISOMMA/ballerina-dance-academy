const menu = document.querySelector("[data-menu]");

if (menu) {
  const toggle = menu.querySelector("summary");

  menu.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link) return;

    menu.open = false;
    if (link.pathname !== location.pathname || link.search !== location.search) return;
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

const gallery = document.querySelector("[data-gallery]");
const dialog = gallery?.querySelector("[data-lightbox]");

if (typeof dialog?.showModal === "function") {
  const expanded = dialog.querySelector("img");

  gallery.addEventListener("click", (event) => {
    const link = event.target.closest(".course-photo");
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

const courseIndex = document.querySelector(".course-index");

if (courseIndex) {
  const links = courseIndex.querySelectorAll("a");

  function indicateCourse() {
    for (const link of links) {
      if (link.hash === location.hash) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }

  addEventListener("hashchange", indicateCourse);
  indicateCourse();
}

const courseRequest = document.querySelector("[data-course-request]");

if (courseRequest) {
  const courseNames = new Map([
    ["avviamento", "Avviamento alla danza"],
    ["modern", "Modern"],
    ["modern-adulti", "Modern adulti"]
  ]);
  const course = courseNames.get(new URLSearchParams(location.search).get("corso"));

  if (course) {
    courseRequest.textContent = `Richiesta per ${course}`;
    courseRequest.hidden = false;
    const subject = encodeURIComponent(`Orari e iscrizioni · ${course}`);
    document.querySelector("[data-course-email]").href = `mailto:info@ballerinadanceacademy.com?subject=${subject}`;
  }
}

function drawTransition(context, width, height, phase, colors) {
  const turn = Math.sin(phase);
  const x = (n) => n * width;
  const y = (n) => n * height;

  context.beginPath();
  context.moveTo(0, y(.58 + turn * .12));
  context.bezierCurveTo(x(.24), y(.15), x(.38), y(.29 - turn * .18), x(.54), y(.57));
  context.bezierCurveTo(x(.72), y(.85 + turn * .10), x(.85), y(.33), width, y(.37 - turn * .1));
  context.lineTo(width, height + 1);
  context.lineTo(0, height + 1);
  context.closePath();
  context.fillStyle = colors.fill;
  context.fill();

  context.beginPath();
  context.moveTo(x(-.03), y(.45 - turn * .12));
  context.bezierCurveTo(x(.10), y(.72), x(.22), y(.02 + turn * .10), x(.40), y(.23 + turn * .12));
  context.bezierCurveTo(x(.57), y(.46 + turn * .21), x(.64), y(.91), x(.77), y(.56 + turn * .1));
  context.bezierCurveTo(x(.88), y(.24), x(.95), y(.40 - turn * .25), x(1.03), y(.22));
  context.strokeStyle = colors.wash;
  context.lineWidth = Math.max(3, height * .064);
  context.stroke();
  context.strokeStyle = colors.ink;
  context.lineWidth = Math.max(1, height * .013);
  context.stroke();
}

const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
const transitions = [...document.querySelectorAll("[data-flow]")].flatMap((element, index) => {
  const canvas = element.querySelector("canvas");
  const context = canvas.getContext("2d");
  if (!context) return [];

  const style = getComputedStyle(element);
  return [{
    element, canvas, context, index,
    colors: {
      fill: style.getPropertyValue("--flow-to").trim(),
      wash: style.getPropertyValue("--flow-wash").trim(),
      ink: style.getPropertyValue("--flow-ink").trim()
    }
  }];
});

let transitionFrame = 0;

function updateTransitions() {
  transitionFrame = 0;
  const scale = Math.min(devicePixelRatio || 1, 2);

  for (const transition of transitions) {
    const { element, canvas, context, colors, index } = transition;
    const { width, height, top } = element.getBoundingClientRect();
    const progress = motionPreference.matches
      ? .5
      : Math.max(0, Math.min(1, (innerHeight - top) / (innerHeight + height)));
    const phase = progress * 3.2 + index * 1.05;
    const pixelWidth = Math.round(width * scale);
    const pixelHeight = Math.round(height * scale);

    if (!pixelWidth || !pixelHeight) continue;
    if (transition.phase === phase && canvas.width === pixelWidth && canvas.height === pixelHeight) continue;

    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    context.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
    context.clearRect(0, 0, width, height);
    drawTransition(context, width, height, phase, colors);
    transition.phase = phase;
    element.dataset.ready = "";
  }
}

function scheduleTransitions() {
  if (!transitionFrame) transitionFrame = requestAnimationFrame(updateTransitions);
}

if (transitions.length) {
  addEventListener("scroll", scheduleTransitions, { passive: true });
  addEventListener("resize", scheduleTransitions);
  motionPreference.addEventListener("change", scheduleTransitions);
  document.fonts?.ready.then(scheduleTransitions);
  scheduleTransitions();
}
