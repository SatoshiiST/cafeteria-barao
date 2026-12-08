const navigation = document.querySelector(".nav");
const menuToggle = document.querySelector(".menu-toggle");
const mobile = window.matchMedia("(max-width: 767px)");
const quickLinks = document.querySelector(".quick-links");
const menuButton = quickLinks.querySelector("summary");

function setMenu(open) {
  navigation.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  menuToggle.querySelector("use").setAttribute("href", open ? "#close" : "#menu");
}

document.querySelector(".header-inner").classList.add("has-menu");
menuToggle.addEventListener("click", () => {
  quickLinks.open = false;
  setMenu(!navigation.classList.contains("is-open"));
});
quickLinks.addEventListener("toggle", () => {
  if (quickLinks.open) setMenu(false);
});
mobile.addEventListener("change", () => setMenu(false));

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
quickLinks.addEventListener("click", (event) => {
  if (event.target.closest("a")) quickLinks.open = false;
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".header-inner")) setMenu(false);
  if (!quickLinks.contains(event.target)) quickLinks.open = false;
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (quickLinks.open) {
    quickLinks.open = false;
    menuButton.focus();
  } else if (navigation.classList.contains("is-open")) {
    setMenu(false);
    menuToggle.focus();
  }
});

const searchDialog = document.querySelector(".search-dialog");
const searchButton = document.querySelector("[data-open-search]");
const searchInput = searchDialog.querySelector("input");
const searchResults = searchDialog.querySelectorAll(".search-results li");
const searchEmpty = searchDialog.querySelector(".search-empty");
const normalize = (value) => value.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").trim();

function filterSections() {
  const words = normalize(searchInput.value).split(/\s+/).filter(Boolean);
  let hasMatch = false;
  for (const result of searchResults) {
    const searchable = normalize(result.textContent + " " + result.dataset.terms);
    result.hidden = !words.every((word) => searchable.includes(word));
    hasMatch ||= !result.hidden;
  }
  searchEmpty.hidden = hasMatch;
}

if (typeof searchDialog.showModal === "function") {
  searchButton.addEventListener("click", () => {
    setMenu(false);
    quickLinks.open = false;
    searchInput.value = "";
    filterSections();
    searchDialog.showModal();
  });
  searchInput.addEventListener("input", filterSections);
  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") searchDialog.querySelector(".search-results li:not([hidden]) a")?.click();
  });
  searchDialog.querySelector("[data-close-search]").addEventListener("click", () => searchDialog.close());
  searchDialog.querySelector(".search-results").addEventListener("click", (event) => {
    if (event.target.closest("a")) searchDialog.close();
  });
} else {
  searchButton.hidden = true;
}

const sections = [...navigation.querySelectorAll("a")];
function updateNavigation() {
  const threshold = Math.min(225, window.innerHeight * .38);
  const current = sections.findLast((link) => document.querySelector(link.hash).getBoundingClientRect().top <= threshold);
  for (const link of sections) {
    if (link === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

let scheduled = false;
window.addEventListener("scroll", () => {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(() => {
    updateNavigation();
    scheduled = false;
  });
}, { passive: true });
updateNavigation();

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const desktopPointer = window.matchMedia("(hover: hover) and (pointer: fine)");
const hero = document.querySelector(".hero");
const rating = document.querySelector("[data-rating]");

async function initializeMotion() {
  if (reduceMotion.matches) return;

  let motion;
  try {
    motion = await import("https://cdn.jsdelivr.net/npm/motion@11/+esm");
  } catch {
    return;
  }
  if (reduceMotion.matches) return;

  const { animate, scroll, inView, stagger } = motion;
  const animations = [];
  const observers = [];
  const pointerEvents = new AbortController();

  function track(control) {
    animations.push(control);
    return control;
  }

  track(animate(".hero-enter", { opacity: [0, 1], y: [22, 0] }, {
    duration: .7, delay: stagger(.08), ease: [.2, .7, .24, 1]
  }));
  track(animate(".hero-photo-frame", { scale: [.94, 1], opacity: [.6, 1] }, {
    type: "spring", stiffness: 145, damping: 23
  }));
  track(animate(0, 5, {
    duration: 1.4,
    ease: "easeOut",
    onUpdate: (value) => {
      rating.textContent = value.toFixed(1).replace(".", ",");
    }
  }));

  observers.push(scroll(
    track(animate(".reading-progress", { scaleX: [0, 1] }, { ease: "linear", autoplay: false }))
  ));

  if (!mobile.matches) {
    const heroScroll = { target: hero, offset: ["start start", "end start"] };
    observers.push(scroll(
      track(animate(".hero-image-wrap", { y: [0, 72], rotate: [0, 4], scale: [1, .97] }, { ease: "linear", autoplay: false })),
      heroScroll
    ));
    observers.push(scroll(
      track(animate(".rating-float", { y: [0, 46] }, { ease: "linear", autoplay: false })),
      heroScroll
    ));

    observers.push(scroll(
      track(animate(".about-photo-frame", { y: [-15, 15] }, { ease: "linear", autoplay: false })),
      { target: document.querySelector(".about"), offset: ["start end", "end start"] }
    ));
  }

  document.querySelectorAll("[data-reveal]").forEach((group) => {
    observers.push(inView(group, () => {
      const items = group.querySelectorAll(":scope > .reveal-item, :scope > li, :scope > .food-card, :scope > figure");
      track(animate(items, { opacity: [0, 1], y: [19, 0], scale: [.98, 1] }, {
        duration: .58, delay: stagger(.08), ease: "easeOut"
      }));
      const drinkCards = group.querySelectorAll(".drink-card");
      if (drinkCards.length) {
        track(animate(drinkCards, { opacity: [0, 1], y: [17, 0] }, {
          duration: .55, delay: stagger(.075, { startDelay: .18 }), ease: "easeOut"
        }));
      }
      const stars = group.querySelectorAll(".review-stars .stars");
      if (stars.length) {
        track(animate(stars, { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] }, {
          duration: 1.3, delay: stagger(.09), ease: "easeOut"
        }));
      }
    }, { amount: .18 }));
  });

  if (desktopPointer.matches) {
    const options = { signal: pointerEvents.signal };
    const springOptions = { type: "spring", stiffness: 330, damping: 20 };
    document.querySelectorAll(".button").forEach((button) => {
      let magnet;
      function move(values, transition) {
        magnet?.stop();
        magnet = animate(button, values, transition);
      }
      button.addEventListener("pointermove", (event) => {
        const box = button.getBoundingClientRect();
        move({
          x: 10 * ((event.clientX - box.left) / box.width - .5),
          y: 8 * ((event.clientY - box.top) / box.height - .5)
        }, { duration: .12 });
      }, options);
      button.addEventListener("pointerleave", () => move({ x: 0, y: 0, scale: 1 }, springOptions), options);
      button.addEventListener("pointerdown", () => move({ scale: .96 }, springOptions), options);
      button.addEventListener("pointerup", () => move({ scale: 1 }, springOptions), options);
      options.signal.addEventListener("abort", () => {
        magnet?.cancel();
        button.style.removeProperty("transform");
      }, { once: true });
    });
  }

  reduceMotion.addEventListener("change", () => {
    observers.forEach((stop) => stop());
    animations.forEach((animation) => animation.cancel());
    pointerEvents.abort();
    rating.textContent = "5,0";
    if (!reduceMotion.matches) initializeMotion().catch(() => {});
  }, { once: true });
}

if (reduceMotion.matches) {
  reduceMotion.addEventListener("change", () => initializeMotion().catch(() => {}), { once: true });
} else {
  initializeMotion().catch(() => {});
}
