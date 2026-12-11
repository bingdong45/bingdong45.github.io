// Starling — the bird from the Tutor Moves Library logo, as a small 3D model. Like the mark it
// is paper-white drawn in teal line: teal outlines, teal ticks and dots on the chest, a few
// sparkles around it. In the classroom it sits on the laptop lid and looks
// around; on the home page it sits on a twig in its project card. Given more than one perch it
// flies between them, and comes home when you click it (the classroom gives it only one).
// Self-contained: needs only the global THREE (r160). Units in metres, y up.
//
//   const bird = window.Starling.build({ perches: [{ x, y, z, yaw, home: true }, …] });
//   scene.add(bird.group);                  // the group sits at the origin; perches are world positions
//   bird.interactive.forEach(o => interactive.push(o));
//   bird.update(performance.now(), dt);     // every frame
//   bird.hold(true);                        // fly to the home perch and stay there (false: free again)
//   bird.chirp();                           // hop, flutter, sing
//
// A perch is the point its feet grip; `yaw` is the way it faces once settled (0 = +z).
// With no perches it stands at the origin and never flies; { twig: true } gives it something to hold.
// { sparkle: '#fff' } recolours the sparkles (teal by default; pale ones show better on a dark wall).

window.Starling = (function () {
  const THREE = window.THREE;

  // ---- look ----
  // Starling's own palette (the site's --accent and its paper), so the model matches the mark
  const TEAL = '#0f5d60', TEAL_DEEP = '#0a4447';
  const PAPER = '#fffdf6', PAPER_SHADE = '#f1ecdc';
  const LINE = 0.0021;         // how thick the drawn outline is
  const SIZE = 1.2;            // a little larger than life, so it can be found across the room
  const HIP = 0.04;            // how far the body's pivot sits above the perch
  const BODY_YAW = 0.3;        // the body is turned a little; the head does the looking

  // ---- small helpers ----
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const damp = (dt, rate) => 1 - Math.exp(-dt * rate);
  const smooth = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const TAU = Math.PI * 2;
  function shortAngle(a) {
    a = (a + Math.PI) % TAU;
    if (a < 0) a += TAU;
    return a - Math.PI;
  }

  function canvasTexture(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }

  // the same speckles every visit
  function seeded(seed) {
    let s = seed >>> 0;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  }

  function star4(ctx, x, y, r) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, rr = i % 2 ? r * 0.3 : r;
      ctx.lineTo(x + Math.sin(a) * rr, y - Math.cos(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Plumage: paper, shaded a little toward the bottom, marked in teal with the logo's dots and small ticks.
  function plumage(top, bottom, marks, seed) {
    return canvasTexture(256, 256, (ctx, W, H) => {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, top);
      g.addColorStop(1, bottom);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      const rnd = seeded(seed);
      ctx.fillStyle = TEAL;
      ctx.strokeStyle = TEAL;
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < marks; i++) {
        const x = rnd() * W;
        const y = (0.2 + rnd() * 0.72) * H;        // keep clear of the pinched top of the sphere
        const r = 2.2 + rnd() * 1.6;
        if (i % 9 === 4) star4(ctx, x, y, r * 2.4);
        else if (i % 2) {                           // a tick, like a tiny "v"
          ctx.beginPath();
          ctx.moveTo(x - r * 1.5, y - r * 1.3);
          ctx.lineTo(x, y + r * 1.1);
          ctx.lineTo(x + r * 1.5, y - r * 1.3);
          ctx.stroke();
        } else { ctx.beginPath(); ctx.arc(x, y, r * 0.75, 0, Math.PI * 2); ctx.fill(); }
      }
    });
  }

  // lit by the room, plus a little of its own colour so it still reads at night
  function feather(map) {
    return new THREE.MeshLambertMaterial({ map, emissive: 0x9a9a9a, emissiveMap: map });
  }
  const paper = (extra) => new THREE.MeshLambertMaterial(Object.assign({ color: PAPER, emissive: 0x99968c }, extra || {}));

  // The drawn line round a part: the same shape, pushed out a little and shown from the inside,
  // in flat teal. Where it sticks out past the part it reads as a pen outline.
  const lineMat = new THREE.MeshBasicMaterial({ color: TEAL, side: THREE.BackSide });
  function outline(m, t) {
    t = t || LINE;
    const g = m.geometry.clone();
    const pos = g.attributes.position, nor = g.attributes.normal;
    for (let i = 0; i < pos.count; i++) {
      pos.setXYZ(i,
        pos.getX(i) + nor.getX(i) * t / m.scale.x,
        pos.getY(i) + nor.getY(i) * t / m.scale.y,
        pos.getZ(i) + nor.getZ(i) * t / m.scale.z);
    }
    const hull = new THREE.Mesh(g, lineMat);
    hull.userData.noShadow = true;
    m.add(hull);
    return m;
  }
  const lambert = (color, extra) => new THREE.MeshLambertMaterial(Object.assign({ color }, extra || {}));

  function mesh(geo, mat, x, y, z, parent) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (parent) parent.add(m);
    return m;
  }

  // a thin rod from a to b
  const UP = new THREE.Vector3(0, 1, 0);
  function rod(a, b, r, mat, parent) {
    const d = new THREE.Vector3().subVectors(b, a);
    const len = d.length();
    const m = mesh(new THREE.CapsuleGeometry(r, len, 3, 8), mat,
      (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, parent);
    m.quaternion.setFromUnitVectors(UP, d.normalize());
    return m;
  }

  function sparkleGeometry(r) {
    const s = new THREE.Shape();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4, rr = i % 2 ? r * 0.26 : r;
      const x = Math.sin(a) * rr, y = Math.cos(a) * rr;
      if (i === 0) s.moveTo(x, y); else s.lineTo(x, y);
    }
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }

  // an open wing seen from above: pointed, swept back a little; `s` = which side it is on
  function openWingGeometry(s) {
    const w = new THREE.Shape();
    w.moveTo(0, 0.024);
    w.quadraticCurveTo(0.055, 0.036, 0.118, -0.006);
    w.quadraticCurveTo(0.088, -0.027, 0.06, -0.03);
    w.quadraticCurveTo(0.03, -0.047, 0, -0.04);
    w.closePath();
    const g = new THREE.ShapeGeometry(w, 10);
    g.rotateX(Math.PI / 2);                 // lay it flat: forward edge toward +z
    if (s < 0) g.scale(-1, 1, 1);
    return g;
  }

  function build(opts) {
    opts = opts || {};
    const group = new THREE.Group();        // sits at the origin: the bird moves inside it
    group.name = 'Starling';
    const root = new THREE.Group();         // where the bird is and which way it points
    root.rotation.order = 'YXZ';            // heading, then climb, then bank
    root.scale.setScalar(SIZE);
    group.add(root);
    const hop = new THREE.Group();          // lifts the whole bird when it hops
    root.add(hop);

    const bodyMat = feather(plumage(PAPER, PAPER_SHADE, 16, 11));
    const breastMat = feather(plumage(PAPER, PAPER, 58, 29));
    const headMat = feather(plumage(PAPER, PAPER, 5, 53));
    const wingMat = paper();
    const beakMat = paper();
    const inkMat = new THREE.MeshBasicMaterial({ color: TEAL });         // anything drawn as a line: legs, feather lines
    const legMat = inkMat;
    const dark = lambert(TEAL_DEEP, { emissive: 0x04191a });

    // ---- legs + feet: planted side by side along the edge it perches on ----
    const turned = new THREE.Group();       // everything above the legs, turned by BODY_YAW
    turned.rotation.y = BODY_YAW;
    hop.add(turned);
    const legs = new THREE.Group();         // tucked away in flight
    hop.add(legs);
    [-1, 1].forEach(s => {
      const foot = new THREE.Vector3(s * 0.013, 0.003, 0);
      const hipPt = new THREE.Vector3(s * 0.012, HIP + 0.004, -0.004).applyAxisAngle(UP, BODY_YAW);
      rod(foot, hipPt, 0.0026, legMat, legs);
      [-0.45, 0, 0.45].forEach(a => {       // three toes forward, curled over the edge
        rod(foot, new THREE.Vector3(foot.x + Math.sin(a) * 0.011, -0.004, 0.0105 * Math.cos(a)), 0.002, legMat, legs);
      });
      rod(foot, new THREE.Vector3(foot.x, -0.004, -0.009), 0.002, legMat, legs);   // and one back
    });

    // ---- torso: pivots at the hips ----
    const torso = new THREE.Group();
    torso.position.y = HIP;
    turned.add(torso);

    const body = mesh(new THREE.SphereGeometry(0.037, 28, 20), bodyMat, 0, 0.024, 0.004, torso);
    body.scale.set(1.0, 0.98, 1.38);
    body.rotation.x = -0.5;                 // chest up, tail down
    outline(body);
    const breast = mesh(new THREE.SphereGeometry(0.031, 24, 18), breastMat, 0, 0.022, 0.027, torso);
    breast.scale.set(1.02, 1.08, 0.9);
    breast.rotation.x = -0.35;
    outline(breast);

    // tail: short and square, carried in line with the back
    const tail = new THREE.Group();
    tail.position.set(0, 0.004, -0.04);
    tail.rotation.x = -0.5;
    torso.add(tail);
    const tailGeo = new THREE.CylinderGeometry(0.0155, 0.0095, 0.046, 12);
    tailGeo.scale(1, 1, 0.26);
    tailGeo.rotateX(-Math.PI / 2);
    tailGeo.translate(0, 0, -0.02);
    outline(mesh(tailGeo, wingMat, 0, 0, 0, tail));
    [-0.006, 0.006].forEach(x => {          // two drawn feather lines
      const l = mesh(new THREE.CapsuleGeometry(0.0009, 0.026, 2, 6), inkMat, x, 0.0046, -0.024, tail);
      l.rotation.x = Math.PI / 2;
      l.userData.noShadow = true;
    });

    // wings: folded along the body, each on a shoulder pivot so it can flutter
    const wings = [];
    [-1, 1].forEach(s => {
      const pivot = new THREE.Group();
      pivot.position.set(s * 0.03, 0.042, 0.016);
      torso.add(pivot);
      const fold = new THREE.Group();
      fold.rotation.set(-0.62, 0, s * 0.1);
      pivot.add(fold);
      const w = mesh(new THREE.SphereGeometry(0.03, 20, 14), wingMat, s * 0.002, -0.008, -0.036, fold);
      w.scale.set(0.2, 0.56, 1.5);
      outline(w);
      // the drawn feather lines along the wing, as in the logo
      [0, 1, 2].forEach(i => {
        const f = mesh(new THREE.SphereGeometry(0.03, 12, 8), inkMat,
          s * 0.0062, -0.017 + i * 0.0085, -0.041 - i * 0.004, fold);
        f.scale.set(0.04, 0.05, 1.12 - i * 0.17);
        f.userData.noShadow = true;
      });
      wings.push({ pivot, s });
    });

    // the same wings, open: flat and pointed, shown only in the air
    const LEVEL = 0.45;                     // how far the body tips forward to fly level
    const openMat = paper({ side: THREE.DoubleSide });
    const edgeMat = new THREE.MeshBasicMaterial({ color: TEAL, side: THREE.DoubleSide });
    const openWings = [];
    [-1, 1].forEach(s => {
      const level = new THREE.Group();      // undoes LEVEL so the wings lie flat
      level.position.set(s * 0.022, 0.046, 0.012);
      level.rotation.x = -LEVEL;
      torso.add(level);
      const flap = new THREE.Group();
      level.add(flap);
      mesh(openWingGeometry(s), openMat, 0, 0, 0, flap);
      const edge = mesh(openWingGeometry(s), edgeMat, -s * 0.002, -0.0009, 0.0006, flap);   // its drawn edge, just underneath
      edge.scale.set(1.05, 1, 1.12);
      edge.userData.noShadow = true;
      level.visible = false;
      openWings.push({ level, flap, s });
    });

    // ---- head ----
    const head = new THREE.Group();
    head.position.set(0, 0.066, 0.04);
    head.rotation.order = 'YXZ';            // turn first, then nod and tilt
    torso.add(head);
    const skull = mesh(new THREE.SphereGeometry(0.0265, 24, 18), headMat, 0, 0, 0, head);
    skull.scale.set(1, 0.96, 1.05);
    outline(skull);
    // beak: long and pointed; the lower half drops when it sings
    const upperGeo = new THREE.ConeGeometry(0.0078, 0.032, 14);
    upperGeo.rotateX(Math.PI / 2);
    upperGeo.scale(1, 0.62, 1);
    upperGeo.translate(0, 0.0016, 0.016);
    const beak = new THREE.Group();
    beak.position.set(0, -0.003, 0.022);
    beak.rotation.x = 0.1;
    head.add(beak);
    outline(mesh(upperGeo, beakMat, 0, 0, 0, beak), LINE * 0.8);
    const lowerGeo = new THREE.ConeGeometry(0.0062, 0.026, 12);
    lowerGeo.rotateX(Math.PI / 2);
    lowerGeo.scale(1, 0.45, 1);
    lowerGeo.translate(0, -0.0014, 0.013);
    const jaw = outline(mesh(lowerGeo, beakMat, 0, -0.001, 0, beak), LINE * 0.8);
    const eyes = [];
    [-1, 1].forEach(s => {
      const eye = mesh(new THREE.SphereGeometry(0.0047, 12, 10), dark, s * 0.0195, 0.0045, 0.0125, head);
      const glint = mesh(new THREE.SphereGeometry(0.0015, 8, 6), lambert(0xffffff, { emissive: 0x999999 }),
        s * 0.0022, 0.0018, 0.0034, eye);
      glint.userData.noShadow = true;
      eyes.push(eye);
    });

    // ---- the sparkles from the logo, drifting around it ----
    const sparkMat = new THREE.MeshBasicMaterial({
      color: opts.sparkle || TEAL, side: THREE.DoubleSide, transparent: true, opacity: 0.95, depthWrite: false,
    });
    const sparks = [
      { x: -0.062, y: 0.128, z: 0.004, r: 0.013, ph: 0.0, sp: 1.3 },
      { x: 0.07, y: 0.094, z: 0.012, r: 0.0095, ph: 2.1, sp: -1.7 },
      { x: 0.05, y: 0.156, z: -0.012, r: 0.0075, ph: 4.0, sp: 2.2 },
    ].map(d => {
      d.x *= SIZE; d.y *= SIZE; d.z *= SIZE; d.r *= SIZE;
      const m = mesh(sparkleGeometry(d.r), sparkMat, d.x, d.y, d.z, group);
      m.userData.noShadow = true;
      return Object.assign({ m }, d);
    });

    // something to stand on when there is no room around it
    if (opts.twig) {
      const twigMat = inkMat;
      const twig = mesh(new THREE.CapsuleGeometry(0.0034, 0.2, 4, 10), twigMat, 0.006, -0.0026, 0, group);
      twig.rotation.z = Math.PI / 2 - 0.06;
      const stub = mesh(new THREE.CapsuleGeometry(0.0024, 0.026, 3, 8), twigMat, -0.07, 0.006, 0.003, group);
      stub.rotation.z = 0.9;
    }

    // ---- invisible hit volume, with an upright ring for the hover outline ----
    const pickGeo = new THREE.BoxGeometry(0.12, 0.15, 0.08);
    pickGeo.translate(0, 0.075, 0.008);
    const pick = new THREE.Mesh(pickGeo, new THREE.MeshBasicMaterial({
      transparent: true, opacity: 0, depthWrite: false,
    }));
    const ring = new THREE.CircleGeometry(0.084, 44);
    ring.translate(0, 0.074, 0.01);
    pick.userData.hit = 'starling';
    pick.userData.label = 'Starling';
    pick.userData.glowGeo = ring;
    pick.userData.spotAt = new THREE.Vector3(0, 0.162, 0);   // the dot floats over its head, not on top of it
    root.add(pick);

    group.traverse(o => {
      if (o.isMesh) o.castShadow = !o.userData.noShadow && o !== pick;
    });

    // ---- where it can be ----
    const calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const perches = (opts.perches && opts.perches.length ? opts.perches : [{ x: 0, y: 0, z: 0, yaw: 0, home: true }])
      .map(q => ({ pos: new THREE.Vector3(q.x, q.y, q.z), yaw: q.yaw || 0, home: !!q.home }));
    const home = perches.find(q => q.home) || perches[0];
    const homeTarget = home.pos.clone().add(new THREE.Vector3(0, 0.072 * SIZE, 0));   // the middle of the bird, at home
    let perch = home;
    let flight = null;                      // { a, c1, c2, b, T, u, to } while in the air
    let held = false;                       // someone walked up to it: stay at home

    // ---- behaviour ----
    const PROFILE = 0.95;                   // head turned so you see it side-on, beak to the right, as in the logo
    const S = {
      t: Math.random() * 10,
      yaw: PROFILE, yawT: PROFILE, pitch: 0, pitchT: 0, tilt: 0, tiltT: 0,
      lookIn: rand(1.2, 2.4),
      blink: 0, blinkIn: rand(2, 4),
      tail: 0, tailV: 0, tailIn: rand(2.5, 5),
      shrug: 0, shrugIn: rand(6, 11),
      chirp: 0, chirpIn: 0,
      heading: home.yaw, roll: 0, climb: 0, air: 0, flap: 0,
      flyIn: rand(5, 9),
    };
    const CHIRP = 1.0;
    root.position.copy(home.pos);

    function lookSomewhere() {
      const r = Math.random();
      if (r < 0.45) S.yawT = PROFILE + rand(-0.15, 0.2);        // side-on
      else if (r < 0.75) S.yawT = -BODY_YAW + rand(-0.25, 0.25); // straight ahead: at the visitor
      else S.yawT = -rand(0.8, 1.15);                            // the other way
      S.pitchT = rand(-0.16, 0.2);
      S.tiltT = Math.random() < 0.4 ? rand(-0.38, 0.38) : rand(-0.08, 0.08);
      S.lookIn = rand(0.7, 2.8);
    }

    // ---- flying: one curved hop through the air, from where it is to a perch ----
    const _p = new THREE.Vector3(), _t = new THREE.Vector3();
    function bezier(f, s, out) {
      const k = 1 - s;
      return out.set(0, 0, 0)
        .addScaledVector(f.a, k * k * k).addScaledVector(f.c1, 3 * k * k * s)
        .addScaledVector(f.c2, 3 * k * s * s).addScaledVector(f.b, s * s * s);
    }
    function tangent(f, s, out) {
      const k = 1 - s;
      return out.set(0, 0, 0)
        .addScaledVector(f.a, -3 * k * k).addScaledVector(f.c1, 3 * k * k - 6 * k * s)
        .addScaledVector(f.c2, 6 * k * s - 3 * s * s).addScaledVector(f.b, 3 * s * s);
    }
    function flyTo(to) {
      const a = root.position.clone(), b = to.pos;
      const d = a.distanceTo(b);
      if (d < 0.02) { perch = to; flight = null; return; }
      const ahead = new THREE.Vector3(Math.sin(S.heading), 0, Math.cos(S.heading));
      const side = new THREE.Vector3(b.z - a.z, 0, a.x - b.x).normalize().multiplyScalar(rand(-0.22, 0.22) * d);
      const c1 = a.clone().addScaledVector(ahead, Math.min(0.5, d * 0.2))
        .add(new THREE.Vector3(0, clamp(d * 0.22, 0.25, 0.8), 0)).addScaledVector(side, 0.6);
      // come in from whichever side of the perch it is already on, a little above it
      const face = new THREE.Vector3(Math.sin(to.yaw), 0, Math.cos(to.yaw));
      const front = _p.subVectors(a, b).dot(face) >= 0 ? 1 : -1;
      const c2 = b.clone().addScaledVector(face, front * Math.min(0.6, d * 0.3))
        .add(new THREE.Vector3(0, clamp(d * 0.18, 0.15, 0.5), 0)).addScaledVector(side, 0.25);
      c1.y = Math.min(c1.y, 3.1); c2.y = Math.min(c2.y, 3.1);   // under the ceiling
      const len = (a.distanceTo(c1) + c1.distanceTo(c2) + c2.distanceTo(b)) * 0.78;
      flight = { a, c1, c2, b: b.clone(), T: clamp(len / 2.3, 1.15, 3), u: 0, to };
      perch = null;
      S.chirp = 0;
    }
    function land() {
      perch = flight.to;
      root.position.copy(perch.pos);
      flight = null;
      S.tailV += 7;                          // settle: a tail flick and a shrug
      S.shrug = 0.34;
      S.flyIn = perch === home ? rand(10, 20) : rand(7, 14);
      S.lookIn = 0.2;
      if (held && perch === home) S.chirpIn = 0.35;
    }
    function nextPerch() {
      if (perch !== home && Math.random() < 0.45) return home;
      const others = perches.filter(q => q !== perch && q !== home);
      return others.length ? others[Math.floor(Math.random() * others.length)] : home;
    }
    function startChirp() {
      if (S.chirp > 0 || flight) return;
      S.chirp = CHIRP;
      S.yawT = -BODY_YAW;                    // sings straight ahead
      S.pitchT = 0;
      S.tiltT = 0;
      S.lookIn = CHIRP + rand(0.4, 1);
    }

    function update(dt) {
      S.t += dt;

      // ---- where it is ----
      if (flight) {
        const f = flight;
        f.u = Math.min(1, f.u + dt / f.T);
        const s = f.u < 0.5 ? 2 * f.u * f.u : 1 - 2 * (1 - f.u) * (1 - f.u);
        bezier(f, s, root.position);
        tangent(f, clamp(s, 0.02, 0.98), _t);
        S.air = Math.min(smooth(f.u / 0.12), 1 - smooth((f.u - 0.84) / 0.16));
        const want = f.u < 0.94 ? Math.atan2(_t.x, _t.z) : f.to.yaw;
        const turn = shortAngle(want - S.heading) * damp(dt, f.u < 0.94 ? 9 : 14);
        S.heading += turn;
        const bank = dt > 0 ? clamp(-turn / dt * 0.2, -0.65, 0.65) : 0;
        S.roll += (bank * S.air - S.roll) * damp(dt, 6);
        const climb = Math.atan2(_t.y, Math.hypot(_t.x, _t.z));
        S.climb += (-climb * 0.6 * S.air - S.climb) * damp(dt, 8);
        S.flap += dt * 42;
        if (f.u >= 1) land();
      } else {
        S.air += (0 - S.air) * damp(dt, 14);
        S.heading += shortAngle(perch.yaw - S.heading) * damp(dt, 8);
        S.roll += (0 - S.roll) * damp(dt, 10);
        S.climb += (0 - S.climb) * damp(dt, 10);
        if (!calm && !held && perches.length > 1 && S.chirp <= 0) {
          S.flyIn -= dt;
          if (S.flyIn <= 0) flyTo(nextPerch());
        }
        if (S.chirpIn > 0) { S.chirpIn -= dt; if (S.chirpIn <= 0) startChirp(); }
      }
      const air = S.air;
      root.rotation.set(S.climb, S.heading, S.roll);

      // a chirp in progress: 0 → 1
      let u = -1, env = 0;
      if (S.chirp > 0) {
        S.chirp = Math.max(0, S.chirp - dt);
        u = 1 - S.chirp / CHIRP;
        env = Math.sin(Math.PI * clamp(u / 0.85, 0, 1));
      }

      // head: quick, bird-like changes of mind on a perch; eyes front in the air
      S.lookIn -= dt;
      if (S.lookIn <= 0 && u < 0 && !flight) lookSomewhere();
      const k = damp(dt, 15);
      S.yaw += ((flight ? 0 : S.yawT) - S.yaw) * k;
      S.pitch += ((flight ? 0 : S.pitchT) - S.pitch) * k;
      S.tilt += ((flight ? 0 : S.tiltT) - S.tilt) * k;
      head.rotation.set(S.pitch - env * 0.42 - air * 0.36, S.yaw, S.tilt);
      jaw.rotation.x = env * (0.3 + 0.22 * Math.sin(S.t * 26));

      // blink
      S.blinkIn -= dt;
      if (S.blinkIn <= 0) { S.blink = 0.11; S.blinkIn = rand(2, 5.5); }
      if (S.blink > 0) S.blink -= dt;
      const lid = S.blink > 0 ? 0.12 : 1;
      eyes.forEach(e => { e.scale.y = lid; });

      // breathing on a perch; tipped forward and level in the air
      turned.rotation.y = BODY_YAW * (1 - air);
      torso.position.y = HIP + Math.sin(S.t * 2.6) * 0.0008 * (1 - air);
      torso.rotation.x = Math.sin(S.t * 0.6) * 0.025 * (1 - air) - env * 0.12 + air * LEVEL;
      breast.scale.z = 0.9 + Math.sin(S.t * 2.6) * 0.012 + env * 0.05;
      legs.visible = air < 0.6;
      legs.scale.y = 1 - air * 0.5;

      // tail: a flick, on a spring
      S.tailIn -= dt;
      if (S.tailIn <= 0 && !flight) { S.tailV += rand(5, 9); S.tailIn = rand(2.5, 6); }
      if (u >= 0 && u < 0.1) S.tailV += dt * 60;
      S.tailV += (-S.tail * 160 - S.tailV * 9) * dt;
      S.tail += S.tailV * dt;
      tail.rotation.x = -0.5 + clamp(S.tail, -0.5, 0.7);
      tail.scale.x = 1 + air * 0.55;

      // folded wings: a shrug sometimes, a proper flutter when it chirps
      S.shrugIn -= dt;
      if (S.shrugIn <= 0 && !flight) { S.shrug = 0.34; S.shrugIn = rand(6, 12); }
      let open = 0;
      if (S.shrug > 0) { S.shrug -= dt; open = Math.sin(Math.PI * clamp(1 - S.shrug / 0.34, 0, 1)) * 0.2; }
      if (u >= 0) open = env * (0.62 + 0.38 * Math.sin(S.t * 62));
      open = Math.max(open, Math.min(1, air * 2));        // they lift away as it takes off
      const folded = air < 0.5;
      wings.forEach(({ pivot, s }) => {
        pivot.visible = folded;
        pivot.rotation.y = -s * open * 0.85;
        pivot.rotation.z = s * open * 0.7;
      });
      // open wings: beating
      const beat = Math.sin(S.flap);
      const span = smooth((air - 0.5) * 2.4);
      openWings.forEach(({ level, flap, s }) => {
        level.visible = !folded;
        flap.rotation.z = s * (0.12 + beat * 0.82);
        flap.scale.set(Math.max(0.05, span), 1, 0.7 + 0.3 * span);
      });

      // the hop when it chirps; in the air the body rides each wingbeat
      hop.position.y = (u >= 0 ? Math.sin(Math.PI * clamp(u / 0.5, 0, 1)) * 0.02 : 0) - beat * 0.005 * air;

      // sparkles: turn, bob, twinkle — and trail behind when it flies
      const ch = Math.cos(S.heading), sh = Math.sin(S.heading);
      const follow = damp(dt, flight ? 4.2 : 9);
      sparks.forEach(p => {
        _p.set(p.x * ch + p.z * sh, p.y + Math.sin(S.t * 1.3 + p.ph) * 0.004 + env * 0.008, -p.x * sh + p.z * ch)
          .add(root.position);
        if (p.placed) p.m.position.lerp(_p, follow); else { p.m.position.copy(_p); p.placed = true; }
        p.m.rotation.y += dt * p.sp * (calm ? 0 : 1);
        p.m.scale.setScalar((0.78 + 0.22 * Math.sin(S.t * 2.3 + p.ph)) * (1 + env * 0.55));
      });
    }
    update(0);

    let lastT = null;
    return {
      group,
      interactive: [pick],
      pick,
      homeTarget,
      update(tNow, dt) {
        if (!(dt >= 0)) dt = (lastT != null && tNow > lastT) ? (tNow - lastT) / 1000 : 0;
        lastT = tNow;
        update(clamp(dt, 0, 0.1));       // a long pause (hidden tab) must not fling anything
      },
      // someone walked up to it (true): come home and stay. Released (false): free to roam again.
      hold(on) {
        on = !!on;
        if (on && !held) {
          if (perch === home) startChirp();
          else if (!flight || flight.to !== home) flyTo(home);
        }
        if (!on && held) S.flyIn = rand(4, 8);
        held = on;
      },
      chirp() { startChirp(); },
      flyHome() { if (perch !== home && (!flight || flight.to !== home)) flyTo(home); },
      // for testing and for pages that want to pose it
      get flying() { return !!flight; },
      flyToIndex(i) { if (perches[i]) flyTo(perches[i]); },
    };
  }

  return { build };
})();
