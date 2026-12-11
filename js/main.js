// ── The tabs ─────────────────────────────────────────────────
// Publications, Projects and Background share one place on the page: the three links in
// .tabs show one .panel and hide the other two. The address bar follows (#projects), so a
// link to bingyixuan.com/#projects opens that tab. With JavaScript off, all three show.
const tabLinks = Array.from(document.querySelectorAll(".tab"));
const panelIds = tabLinks.map((a) => a.getAttribute("href").slice(1));
const tabBar = document.getElementById("tabs");
const topBar = document.getElementById("topbar");
const shortcuts = Array.from(document.querySelectorAll(".topbar-links a"));

function showTab(id, opts) {
  if (!panelIds.includes(id)) return false;
  panelIds.forEach((pid) => { document.getElementById(pid).hidden = pid !== id; });
  tabLinks.concat(shortcuts).forEach((a) => {
    if (a.getAttribute("href") === "#" + id) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
  // if you had scrolled down a long tab, start the new one at its top
  const barH = topBar ? topBar.offsetHeight : 0;
  if (tabBar && (tabBar.getBoundingClientRect().top <= barH || (opts && opts.scroll))) {
    tabBar.scrollIntoView({ block: "start" });
  }
  return true;
}

// PREVIEW SWITCH (temporary, while choosing a layout): index.html?view=all turns the tabs off
// and shows the three sections one after another on a single page.
const tabsWanted = !/[?&]view=all\b/.test(location.search);
if (!tabsWanted) document.documentElement.classList.add("tabs-off");

if (tabLinks.length && tabsWanted) {
  document.documentElement.classList.add("tabs-on");
  const fromAddress = location.hash.slice(1);
  if (!showTab(fromAddress, { scroll: true })) showTab(panelIds[0]);
  window.addEventListener("hashchange", () => showTab(location.hash.slice(1)));
}

// ── Links that stay on this page ──────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (e) => {
    const id = anchor.getAttribute("href").slice(1);
    if (id === "room") {             // links to the classroom open it (see "The classroom box" below)
      e.preventDefault();
      if (window.enterClassroom) window.enterClassroom();
      return;
    }
    if (tabsWanted && panelIds.includes(id)) {     // a tab, or a link to one
      e.preventDefault();
      showTab(id, { scroll: !anchor.classList.contains("tab") });
      history.replaceState(null, "", "#" + id);
    }
  });
});

// ── Email reveal (anti-scrape) ────────────────────────────────
function revealEmail() {
  const btn = document.getElementById("email-reveal");
  const email = "bingyxdong" + "@" + "gmail.com";
  btn.outerHTML = '<a class="hero-link" id="email-link" href="mailto:' + email + '">' + email + "</a>";
  const link = document.getElementById("email-link");
  if (link) link.focus();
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

// ── The Starling card ─────────────────────────────────────────
// The bird on the Starling project card starts as Starling's own mark (a picture)
// and is swapped for the 3D model from the classroom (starling.js) once that has loaded.
// three.js is only fetched when the card is about to come into view (the Projects tab is open), the bird is only drawn
// while the card is on screen, and with reduced motion it is a still. No WebGL: the mark stays.
(function () {
  const link = document.getElementById("starlingPerch");
  const canvas = document.getElementById("starlingCanvas");
  const mark = document.getElementById("starlingMark");
  const card = link && link.closest(".project-card");
  if (!link || !canvas || !card || !("IntersectionObserver" in window)) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let started = false, visible = false, raf = 0, draw = null;

  const load = (src) => new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = fail;
    document.head.appendChild(s);
  });

  function start() {
    const THREE = window.THREE;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
    catch (e) { return; }
    const size = 176;                          // .starling-perch in style.css
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;

    const scene = new THREE.Scene();
    scene.add(new THREE.AmbientLight(0xfff6e0, 0.95));
    const key = new THREE.DirectionalLight(0xffe2b8, 1.5);
    key.position.set(-2, 3, 2.5);
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xbcd6e6, 0.5);
    fill.position.set(3, 1, 1);
    scene.add(fill);

    const bird = window.Starling.build({ twig: true });
    scene.add(bird.group);
    const camera = new THREE.PerspectiveCamera(30, 1, 0.05, 5);
    camera.position.set(0.09, 0.14, 0.45);
    camera.lookAt(0, 0.09, 0);

    draw = (now) => { bird.update(now); renderer.render(scene, camera); };
    draw(performance.now());
    if (mark) mark.hidden = true;
    canvas.hidden = false;

    if (reduced) return;                       // a still picture
    const frame = (now) => { draw(now); raf = visible ? requestAnimationFrame(frame) : 0; };
    const run = () => { if (visible && !raf && !document.hidden) raf = requestAnimationFrame(frame); };
    card.addEventListener("pointerenter", () => bird.chirp());
    link.addEventListener("focus", () => bird.chirp());
    document.addEventListener("visibilitychange", run);
    start.run = run;
    run();
  }

  new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    if (visible && !started) {
      started = true;
      (window.THREE ? Promise.resolve() : load("https://unpkg.com/three@0.160.0/build/three.min.js"))
        .then(() => (window.Starling ? null : load("starling.js?v=46")))
        .then(start)
        .catch(() => {});
    } else if (visible && start.run) start.run();
  }, { rootMargin: "300px 0px" }).observe(card);
})();
