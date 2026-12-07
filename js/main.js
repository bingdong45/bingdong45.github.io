// ── Scroll reveal ────────────────────────────────────────────
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("revealed");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
);

document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

// ── Navbar: scrolled shadow ───────────────────────────────────
const navbar = document.getElementById("navbar");

window.addEventListener("scroll", () => {
  navbar.classList.toggle("scrolled", window.scrollY > 10);
  updateActiveLink();
}, { passive: true });

// ── Active nav link on scroll ─────────────────────────────────
// Section ids in page order.
const sections = ["hero", "publications", "projects", "background", "contact"];

// Sections without their own nav item highlight a neighbouring one.
const navAlias = {};

function updateActiveLink() {
  const scrollY = window.scrollY + 80; // offset for navbar height

  let current = sections[0];
  sections.forEach((id) => {
    const el = document.getElementById(id);
    if (el && el.offsetTop <= scrollY) current = id;
  });

  // The last section is short, so it never reaches the top of the viewport.
  const atBottom =
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  if (atBottom) current = sections[sections.length - 1];

  const active = navAlias[current] || current;

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("active", link.dataset.section === active);
  });
}

updateActiveLink(); // run once on load

// ── Smooth scroll for all anchor links (offset for fixed nav) ─
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (e) => {
    const href = anchor.getAttribute("href");
    if (href === "#room") {          // links to the classroom open it (see "The classroom box" below)
      e.preventDefault();
      closeMobileMenu();
      if (window.enterClassroom) window.enterClassroom();
      return;
    }
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 56;
    const top = target.getBoundingClientRect().top + window.scrollY - navH;
    window.scrollTo({ top, behavior: "smooth" });
    // close mobile drawer if open
    closeMobileMenu();
  });
});

// ── Hamburger / mobile drawer ─────────────────────────────────
const hamburger = document.getElementById("hamburger");
const drawer    = document.getElementById("nav-drawer");

function closeMobileMenu() {
  hamburger.classList.remove("open");
  drawer.classList.remove("open");
}

hamburger.addEventListener("click", () => {
  const isOpen = hamburger.classList.toggle("open");
  drawer.classList.toggle("open", isOpen);
});

// close drawer on drawer-link click
document.querySelectorAll(".drawer-link").forEach((link) => {
  link.addEventListener("click", closeMobileMenu);
});

// ── Email reveal (anti-scrape) ────────────────────────────────
function revealEmail() {
  const btn = document.getElementById("email-reveal");
  const email = "bingyxdong" + "@" + "gmail.com";
  btn.outerHTML =
    '<a href="mailto:' + email + '" class="contact-link">' +
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 7l-10 7L2 7"/></svg>' +
    "<span>" + email + "</span>" +
    '<svg class="link-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>' +
    "</a>";
}

// ── The classroom box ─────────────────────────────────────────
// The box in the hero is the 3D classroom itself (room.html?embed=1 in an iframe), running
// as a preview. Clicking it lifts the frame out of the page and grows it to fill the screen;
// "Leave the classroom" (or the browser's Back button, or Esc) shrinks it back.
// The two pages talk with postMessage — the other half is at the bottom of app.js.
(function () {
  const slot = document.getElementById("classroom");
  const frame = document.getElementById("roomFrame");
  const view = document.getElementById("roomView");
  const enterBtn = document.getElementById("roomEnter");
  if (!slot || !frame || !view || !enterBtn) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const GROW_MS = reduced ? 0 : 560;      // keep in step with .room-frame.is-floating in style.css
  let ready = false;     // the 3D room has loaded
  let off = false;       // no WebGL: the room can't run
  let open = false;      // the box is (or is becoming) full screen
  let inView = true;
  let timer = 0;

  const tell = (msg) => { if (view.contentWindow) view.contentWindow.postMessage(msg, "*"); };
  const setRect = (r) => {
    frame.style.top = r.top + "px"; frame.style.left = r.left + "px";
    frame.style.width = r.width + "px"; frame.style.height = r.height + "px";
  };
  const clearRect = () => { frame.style.top = frame.style.left = frame.style.width = frame.style.height = ""; };
  const screenRect = () => ({ top: 0, left: 0, width: window.innerWidth, height: window.innerHeight });

  // While the frame is moving, the room inside is laid out at full-screen size the whole
  // time and scaled down just enough to cover the frame. So it is drawn sharp from the
  // first frame, nothing is stretched, and the growing frame simply uncovers more of it.
  let border = 9;                          // the frame's wood, measured when it opens
  const coverScale = (r) => Math.max(
    (r.width - 2 * border) / window.innerWidth,
    (r.height - 2 * border) / window.innerHeight
  );
  function fitView(scale, jump) {
    if (jump) view.style.transition = "none";
    view.style.width = window.innerWidth + "px";
    view.style.height = window.innerHeight + "px";
    view.style.transform = "translate(-50%, -50%) scale(" + scale + ")";
    if (jump) { void view.offsetWidth; view.style.transition = ""; }
  }
  const clearView = () => { view.style.width = view.style.height = view.style.transform = view.style.transition = ""; };

  // grow the box to fill the screen. `animate` is false when the page was opened straight at #room.
  function openUI(animate) {
    if (open || off) return;
    open = true;
    clearTimeout(timer);
    const finish = () => {
      frame.classList.add("is-full");
      clearView();
      view.removeAttribute("aria-hidden");
      view.tabIndex = 0;
      view.focus({ preventScroll: true });
      // coming from the live preview you are already looking at the room, so skip the walk in
      if (ready) tell({ type: "room:enter", intro: !animate });
    };
    const moving = frame.classList.contains("is-floating");   // reopened while still shrinking
    const r = frame.getBoundingClientRect();
    if (!moving) border = frame.clientLeft || border;
    document.documentElement.classList.add("room-open");
    setRect(r);
    frame.classList.add("is-floating");
    if (!animate || !GROW_MS) { frame.classList.add("is-open"); finish(); return; }
    if (!moving) fitView(coverScale(r), true);
    void frame.offsetWidth;                // let the starting rectangle take effect before moving
    frame.classList.add("is-open");
    setRect(screenRect());
    fitView(1, false);
    timer = setTimeout(finish, GROW_MS + 40);
  }

  // shrink it back into its place in the page
  function closeUI() {
    if (!open) return;
    open = false;
    clearTimeout(timer);
    tell({ type: "room:leave" });
    view.setAttribute("aria-hidden", "true");
    view.tabIndex = -1;
    document.documentElement.classList.remove("room-open");
    const target = slot.getBoundingClientRect();
    const done = () => {
      frame.classList.remove("is-floating");
      clearRect();
      clearView();
      enterBtn.focus({ preventScroll: true });
      tell({ type: inView ? "room:play" : "room:pause" });
    };
    if (frame.classList.contains("is-full")) {
      setRect(screenRect());
      fitView(1, true);
      frame.classList.remove("is-full");
    }
    if (!GROW_MS) { frame.classList.remove("is-open"); done(); return; }
    void frame.offsetWidth;
    frame.classList.remove("is-open");
    setRect(target);
    fitView(coverScale(target), false);
    timer = setTimeout(done, GROW_MS + 40);
  }

  // The address bar says #room while you are inside, so Back leaves the room and a
  // link to bingyixuan.com/#room opens it.
  function enter() {
    if (open || off) return;
    history.pushState({ room: true }, "", "#room");
    openUI(true);
    if (typeof gtag === "function") gtag("event", "enter_classroom");
  }
  function leave() {
    if (!open) return;
    if (history.state && history.state.room) history.back();   // → popstate → closeUI
    else { history.replaceState(null, "", location.pathname + location.search); closeUI(); }
  }
  window.addEventListener("popstate", () => {
    if (location.hash === "#room") openUI(true); else closeUI();
  });
  window.enterClassroom = enter;
  enterBtn.addEventListener("click", enter);

  // while the mouse is over the box, the room looks toward it and the mouse becomes the
  // yellow "Step inside" disc (.room-cursor)
  const disc = document.getElementById("roomCursor");
  enterBtn.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || open) return;
    const r = enterBtn.getBoundingClientRect();
    enterBtn.classList.add("has-mouse");
    if (disc) disc.style.transform = "translate(" + (e.clientX - r.left) + "px, " + (e.clientY - r.top) + "px)";
    if (reduced) return;
    tell({ type: "room:look", nx: ((e.clientX - r.left) / r.width) * 2 - 1, ny: ((e.clientY - r.top) / r.height) * 2 - 1 });
  });
  enterBtn.addEventListener("pointerleave", () => tell({ type: "room:lookaway" }));

  // don't draw the room while the box is scrolled out of sight
  new IntersectionObserver((entries) => {
    inView = entries[entries.length - 1].isIntersecting;
    if (!open) tell({ type: inView ? "room:play" : "room:pause" });
  }).observe(slot);

  window.addEventListener("message", (e) => {
    if (e.source !== view.contentWindow) return;
    const type = (e.data || {}).type;
    if (type === "room:ready") {
      ready = true;
      frame.classList.add("is-ready");
      if (open) tell({ type: "room:enter", intro: true });
      else if (!inView) tell({ type: "room:pause" });
    } else if (type === "room:unavailable") {
      off = true;
      if (open) leave();
      frame.classList.add("is-off");
      enterBtn.disabled = true;
      document.getElementById("roomCaption").textContent =
        "The 3D classroom can’t run in this browser";
    } else if (type === "room:leave") {
      leave();
    }
  });

  if (location.hash === "#room") openUI(false);
})();
