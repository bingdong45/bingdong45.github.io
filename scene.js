// The classroom scene. Primitives only, baked-feel materials, one warm key light.
// All hit-testable objects are tagged via .userData.hit = 'keyname'.

window.Classroom = (function () {
  const THREE = window.THREE;

  function makeCanvasTexture(w, h, draw) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    draw(ctx, w, h);
    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }

  // ---- textures ----

  function woodTexture(tone = 0) {
    return makeCanvasTexture(512, 512, (ctx, w, h) => {
      const base = tone === 1 ? '#a57a4a' : '#8b5a2b';
      const dark = tone === 1 ? '#6b4420' : '#4a2e14';
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      // grain lines
      for (let i = 0; i < 60; i++) {
        ctx.strokeStyle = `rgba(60, 35, 15, ${0.05 + Math.random() * 0.12})`;
        ctx.lineWidth = 0.5 + Math.random() * 1.5;
        ctx.beginPath();
        const y = Math.random() * h;
        ctx.moveTo(0, y);
        for (let x = 0; x < w; x += 16) {
          ctx.lineTo(x, y + (Math.random() - 0.5) * 4);
        }
        ctx.stroke();
      }
      // knots
      for (let i = 0; i < 4; i++) {
        const x = Math.random() * w, y = Math.random() * h;
        const g = ctx.createRadialGradient(x, y, 2, x, y, 16);
        g.addColorStop(0, dark);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - 20, y - 20, 40, 40);
      }
    });
  }

  function wallTexture() {
    return makeCanvasTexture(256, 256, (ctx, w, h) => {
      // classroom sage-cream — cheerful, slightly green-yellow, feels like a real elementary room
      ctx.fillStyle = '#e7e4c8';
      ctx.fillRect(0, 0, w, h);
      // subtle noise
      for (let i = 0; i < 800; i++) {
        ctx.fillStyle = `rgba(${Math.random() < 0.5 ? '70,80,40' : '255,250,220'}, ${Math.random() * 0.08})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 1, 1);
      }
      // very faint horizontal banding (wall panels)
      for (let y = 0; y < h; y += 64) {
        ctx.fillStyle = 'rgba(0,0,0,0.025)';
        ctx.fillRect(0, y, w, 1);
      }
    });
  }

  function floorTexture() {
    return makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#a8764a';
      ctx.fillRect(0, 0, w, h);
      // plank lines
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = `rgba(${100 + Math.random() * 50}, ${60 + Math.random() * 20}, 35, 1)`;
        ctx.fillRect(i * 64, 0, 62, h);
        ctx.strokeStyle = 'rgba(40,20,10,0.6)';
        ctx.lineWidth = 1;
        ctx.strokeRect(i * 64, 0, 62, h);
      }
      // grain
      for (let i = 0; i < 120; i++) {
        ctx.strokeStyle = `rgba(40, 20, 10, ${0.06 + Math.random() * 0.1})`;
        ctx.beginPath();
        const y = Math.random() * h;
        ctx.moveTo(0, y);
        for (let x = 0; x < w; x += 20) ctx.lineTo(x, y + (Math.random() - 0.5) * 3);
        ctx.stroke();
      }
    });
  }

  // helper: wrap text to a max width, return array of lines
  function wrapText(ctx, text, maxWidth) {
    const words = text.split(' ');
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (ctx.measureText(test).width > maxWidth && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  // main chalkboard — a plain list of the research projects: number, title, and where/when. No descriptions.
  // Clicking it walks you up to read it; clicking again opens the Research panel (wired up in app.js).
  function whiteboardTexture(accentColor) {
    const C = (window.CONTENT && window.CONTENT.whiteboard) || {};
    const items = (C.items || []).slice(0, 10);
    return makeCanvasTexture(2048, 1024, (ctx, W, H) => {
      // chalkboard green base
      ctx.fillStyle = '#2d5a27';
      ctx.fillRect(0, 0, W, H);
      // chalk smear ghosts
      for (let i = 0; i < 30; i++) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${0.03 + Math.random() * 0.06})`;
        ctx.lineWidth = 3 + Math.random() * 12;
        ctx.beginPath();
        const sx = Math.random() * W, sy = Math.random() * H;
        ctx.moveTo(sx, sy);
        ctx.bezierCurveTo(sx + 120, sy + 20, sx + 220, sy - 30, sx + 320 * Math.random(), sy + 60 * Math.random());
        ctx.stroke();
      }

      // Header — kicker + title on separate lines, no overlap
      ctx.textBaseline = 'top';

      // small kicker label, and where the details live
      ctx.fillStyle = 'rgba(245,224,144,0.60)';
      ctx.font = '42px "JetBrains Mono", monospace';
      ctx.fillText('RESEARCH', 80, 26);

      // big title
      ctx.fillStyle = '#f0ebe0';
      ctx.font = '88px "Patrick Hand", cursive';
      ctx.fillText(C.title || 'What I\'ve been working on', 80, 80);

      // sub — one line below title
      ctx.fillStyle = 'rgba(240,235,224,0.62)';
      ctx.font = '40px "Caveat", cursive';
      const headerSub = C.sub || '';
      const headerSubLines = wrapText(ctx, headerSub, W - 200);
      headerSubLines.slice(0, 1).forEach(l => ctx.fillText(l, 80, 180));

      // divider — chalk line
      ctx.strokeStyle = 'rgba(240,235,224,0.55)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(80, 232);
      ctx.lineTo(W - 80, 236);
      ctx.stroke();

      // the list — two columns, read down the left one first
      const perCol = Math.max(1, Math.ceil(items.length / 2));
      const colX = [80, 1076];
      const colW = 892, indent = 78;
      const top = 264;
      const rowH = Math.min(132, (H - top - 26) / perCol);

      items.forEach((it, i) => {
        const col = i < perCol ? 0 : 1;
        const x = colX[col];
        const y = top + (i - col * perCol) * rowH;

        // number, with a little marker underline
        ctx.fillStyle = '#f5e090';
        ctx.font = '38px "JetBrains Mono", monospace';
        ctx.fillText(it.num || String(i + 1).padStart(2, '0'), x, y + 10);
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, y + 58);
        ctx.lineTo(x + 44 + Math.random() * 6, y + 60);
        ctx.stroke();

        // title (one line; shortened with an ellipsis if it would run into the next column)
        ctx.fillStyle = '#f0ebe0';
        ctx.font = '50px "Patrick Hand", cursive';
        let title = it.title || '';
        const maxTitle = colW - indent - (it.now ? 110 : 0);
        while (title.length > 4 && ctx.measureText(title).width > maxTitle) title = title.slice(0, -2).trimEnd() + '…';
        ctx.fillText(title, x + indent, y);
        if (it.now) {
          const tw = ctx.measureText(title).width;
          ctx.fillStyle = '#f5e090';
          ctx.font = '26px "JetBrains Mono", monospace';
          ctx.fillText('· now', x + indent + tw + 16, y + 20);
        }

        // where and when — small, under the title
        ctx.fillStyle = 'rgba(245,224,144,0.72)';
        ctx.font = '26px "JetBrains Mono", monospace';
        let meta = [it.lab, it.when].filter(Boolean).join(' · ').toLowerCase();
        while (meta.length > 4 && ctx.measureText(meta).width > colW - indent) meta = meta.slice(0, -2).trimEnd() + '…';
        ctx.fillText(meta, x + indent, y + 66);
      });
    });
  }

  // small side board — name/intro
  function nameBoardTexture(accentColor) {
    const C = (window.CONTENT && window.CONTENT.leftboard) || {};
    const P = (window.CONTENT && window.CONTENT.profile) || {};
    return makeCanvasTexture(1280, 1600, (ctx, W, H) => {
      // background
      ctx.fillStyle = '#1d3d18';
      ctx.fillRect(0, 0, W, H);

      // subtle chalk dust
      for (let i = 0; i < 10; i++) {
        ctx.strokeStyle = `rgba(255,255,255,${0.015 + Math.random() * 0.035})`;
        ctx.lineWidth = 12 + Math.random() * 24;
        ctx.beginPath();
        const sx = Math.random() * W, sy = Math.random() * H;
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 220 * (Math.random() - 0.5), sy + 90 * (Math.random() - 0.5));
        ctx.stroke();
      }

      // kicker
      ctx.fillStyle = 'rgba(245,224,144,0.55)';
      ctx.font = '46px "JetBrains Mono", monospace';
      ctx.fillText('· ABOUT ME ·', 68, 90);

      // greeting — big chalk yellow
      ctx.fillStyle = '#f5e090';
      ctx.font = '185px "Patrick Hand", cursive';
      ctx.fillText("Hi, I'm", 60, 300);

      // name — very large
      ctx.fillStyle = '#f0ebe0';
      ctx.font = '210px "Fraunces", serif';
      ctx.fillText('Mason.', 52, 538);

      // underline
      ctx.strokeStyle = '#f5e090';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(52, 576);
      ctx.lineTo(W - 52, 576);
      ctx.stroke();

      // role lines — large enough to read
      ctx.fillStyle = 'rgba(240,235,224,0.92)';
      ctx.font = '84px "Caveat", cursive';
      const B = C.board || {};
      ctx.fillText(B.line1 || 'Computer Science', 64, 692);
      ctx.font = '74px "Caveat", cursive';
      ctx.fillStyle = 'rgba(240,235,224,0.72)';
      ctx.fillText(B.line2 || '', 64, 784);

      // tag chips
      const tags = B.tags || [];
      ctx.font = '52px "JetBrains Mono", monospace';
      let tx = 64;
      const tagY = 900;
      tags.forEach(tag => {
        const tw = ctx.measureText(tag).width;
        const pad = 22;
        ctx.fillStyle = 'rgba(245,224,144,0.13)';
        ctx.strokeStyle = 'rgba(245,224,144,0.36)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(tx - pad / 2, tagY - 46, tw + pad, 66, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f5e090';
        ctx.fillText(tag, tx, tagY);
        tx += tw + pad + 22;
      });

      // CTA
      ctx.fillStyle = 'rgba(240,235,224,0.82)';
      ctx.font = '86px "Patrick Hand", cursive';
      ctx.fillText('click for more →', 64, H - 88);

      // dashed border
      ctx.strokeStyle = 'rgba(240,235,224,0.2)';
      ctx.setLineDash([18, 12]);
      ctx.lineWidth = 4;
      ctx.strokeRect(36, 36, W - 72, H - 72);
      ctx.setLineDash([]);
    });
  }


  // contact ribbon card (horizontal banner with icon + text)
  function contactRibbonTexture(label, value, iconType, bgColor) {
    return makeCanvasTexture(720, 200, (ctx, W, H) => {
      // card background
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, W, H);
      // left icon zone (slightly darker)
      const iconW = 200;
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(0, 0, iconW, H);
      // divider
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(iconW, 14); ctx.lineTo(iconW, H - 14); ctx.stroke();
      // icon
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.strokeStyle = 'rgba(255,255,255,0.88)';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const cx = iconW / 2, cy = H / 2, r = 44;
      if (iconType === 'email') {
        ctx.strokeRect(cx - r, cy - r * 0.64, r * 2, r * 1.28);
        ctx.beginPath(); ctx.moveTo(cx - r, cy - r * 0.64); ctx.lineTo(cx, cy + r * 0.06); ctx.lineTo(cx + r, cy - r * 0.64); ctx.stroke();
      } else if (iconType === 'github') {
        ctx.beginPath(); ctx.arc(cx, cy - 4, r, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx - r * 0.38, cy + r * 0.32, r * 0.17, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + r * 0.38, cy + r * 0.32, r * 0.17, 0, Math.PI * 2); ctx.fill();
      } else if (iconType === 'linkedin') {
        ctx.font = `bold 88px "Patrick Hand", cursive`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('in', cx, cy);
      } else if (iconType === 'website') {
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(cx, cy, r * 0.48, r, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.stroke();
      } else { // cv / document
        ctx.strokeRect(cx - r * 0.62, cy - r, r * 1.24, r * 2);
        for (let i = 0; i < 3; i++) {
          ctx.beginPath(); ctx.moveTo(cx - r * 0.38, cy - r * 0.42 + i * r * 0.52); ctx.lineTo(cx + r * 0.38, cy - r * 0.42 + i * r * 0.52); ctx.stroke();
        }
      }
      ctx.restore();
      // label
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.font = '24px "JetBrains Mono", monospace';
      ctx.textBaseline = 'top';
      ctx.textAlign = 'left';
      ctx.fillText(label.toUpperCase(), iconW + 22, 18);
      // value
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 40px "Patrick Hand", cursive';
      const lines = wrapText(ctx, value, W - iconW - 44);
      lines.slice(0, 2).forEach((l, i) => ctx.fillText(l, iconW + 22, 60 + i * 46));
      ctx.textBaseline = 'alphabetic';
    });
  }

  // paper — today's assignment
  function paperTexture(accentColor) {
    return makeCanvasTexture(768, 1024, (ctx, W, H) => {
      // cream paper
      ctx.fillStyle = '#fffdf4';
      ctx.fillRect(0, 0, W, H);
      // blue rule lines
      ctx.strokeStyle = 'rgba(90, 130, 200, 0.25)';
      ctx.lineWidth = 1.5;
      for (let y = 120; y < H - 40; y += 48) {
        ctx.beginPath(); ctx.moveTo(50, y); ctx.lineTo(W - 50, y); ctx.stroke();
      }
      // red margin line
      ctx.strokeStyle = 'rgba(200, 60, 40, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(100, 20); ctx.lineTo(100, H - 20); ctx.stroke();

      // heading
      ctx.fillStyle = accentColor;
      ctx.font = '54px "Patrick Hand", cursive';
      ctx.fillText('Turned in ✓', 120, 90);

      ctx.fillStyle = '#1a1510';
      ctx.font = '40px "Caveat", cursive';
      const A = (window.CONTENT && window.CONTENT.assignment) || {};
      const body = A.paper || ['Honors thesis'];
      body.forEach((l, i) => ctx.fillText(l, 120, 168 + i * 48));

      // corner fold
      ctx.fillStyle = 'rgba(0,0,0,0.08)';
      ctx.beginPath();
      ctx.moveTo(W - 60, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 60); ctx.closePath(); ctx.fill();
    });
  }

  // notebook open-page texture

  // textbook cover
  function textbookTexture(accentColor) {
    return makeCanvasTexture(512, 768, (ctx, W, H) => {
      ctx.fillStyle = '#3a5a7a';
      ctx.fillRect(0, 0, W, H);
      // worn edges
      ctx.fillStyle = 'rgba(0,0,0,0.15)';
      ctx.fillRect(0, 0, W, 20);
      ctx.fillRect(0, H - 20, W, 20);

      ctx.fillStyle = '#f0e8d0';
      ctx.font = '60px "Fraunces", serif';
      ctx.fillText('Publications', 40, 200);
      ctx.fillText('& talks', 40, 270);

      ctx.strokeStyle = '#f0e8d0';
      ctx.lineWidth = 2;
      ctx.strokeRect(40, 320, W - 80, 3);

      ctx.font = 'italic 30px "Fraunces", serif';
      ctx.fillStyle = 'rgba(240,232,208,0.7)';
      ctx.fillText('B. Dong', 40, 370);
      ctx.fillText('2024 — present', 40, 410);

      // sticky notes drawn separately as child meshes
    });
  }

  // bulletin board
  function bulletinTexture(accentColor) {
    return makeCanvasTexture(1536, 1024, (ctx, W, H) => {
      // cork
      ctx.fillStyle = '#b8956a';
      ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 5000; i++) {
        ctx.fillStyle = `rgba(${60 + Math.random()*40}, ${40 + Math.random()*30}, 20, ${Math.random()*0.3})`;
        ctx.fillRect(Math.random() * W, Math.random() * H, 2, 2);
      }

      // title card
      const BC = (window.CONTENT && window.CONTENT.bulletin) || {};
      ctx.fillStyle = '#f8f4e8';
      ctx.save();
      ctx.translate(100, 80);
      ctx.rotate(-0.03);
      ctx.fillRect(0, 0, 400, 90);
      ctx.restore();
      ctx.fillStyle = '#1a1510';
      ctx.font = '50px "Patrick Hand", cursive';
      ctx.fillText(BC.title || 'Honors & teaching', 120, 140);

      // pinned cards — generated from the real content
      const slots = [
        { x: 560,  y: 60,  w: 440, h: 270, r: -0.035, c: '#fffdf4' },
        { x: 1060, y: 85,  w: 420, h: 260, r: 0.03,   c: '#fef5db' },
        { x: 120,  y: 400, w: 430, h: 270, r: 0.02,   c: '#f2e0d0' },
        { x: 620,  y: 420, w: 440, h: 270, r: -0.04,  c: '#fffdf4' },
        { x: 1110, y: 410, w: 400, h: 270, r: 0.035,  c: '#e8f0dc' },
        { x: 380,  y: 730, w: 470, h: 250, r: -0.02,  c: '#fef5db' },
      ];
      (BC.items || []).slice(0, 6).forEach((it, idx) => {
        const c = slots[idx]; if (!c) return;
        ctx.save();
        ctx.translate(c.x + c.w / 2, c.y + c.h / 2);
        ctx.rotate(c.r);
        ctx.shadowColor = 'rgba(0,0,0,0.25)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        ctx.fillStyle = c.c;
        ctx.fillRect(-c.w/2, -c.h/2, c.w, c.h);
        ctx.shadowColor = 'transparent';
        // pin
        const pg = ctx.createRadialGradient(0, -c.h/2 + 14, 2, 0, -c.h/2 + 14, 10);
        pg.addColorStop(0, '#ff6a4d'); pg.addColorStop(1, accentColor);
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.arc(0, -c.h/2 + 14, 10, 0, Math.PI*2); ctx.fill();

        ctx.fillStyle = accentColor;
        ctx.font = '22px "JetBrains Mono", monospace';
        ctx.fillText((it.kind || '').toUpperCase(), -c.w/2 + 22, -c.h/2 + 54);
        ctx.fillStyle = '#1a1510';
        ctx.font = '34px "Fraunces", serif';
        const lines = wrapText(ctx, it.title || '', c.w - 44);
        lines.slice(0, 4).forEach((line, i) => ctx.fillText(line, -c.w/2 + 22, -c.h/2 + 96 + i*40));
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        ctx.font = '20px "JetBrains Mono", monospace';
        ctx.fillText(it.meta || '', -c.w/2 + 22, c.h/2 - 26);
        ctx.restore();
      });
    });
  }

  // laptop screen — a tiny fake demo rendered to texture
  function laptopScreenTexture(accentColor) {
    return makeCanvasTexture(1024, 640, (ctx, W, H) => {
      // editor-like
      ctx.fillStyle = '#1a1715';
      ctx.fillRect(0, 0, W, H);
      // title bar
      ctx.fillStyle = '#2a2522';
      ctx.fillRect(0, 0, W, 40);
      ['#ff5f56', '#ffbd2e', '#27c93f'].forEach((c, i) => {
        ctx.fillStyle = c; ctx.beginPath(); ctx.arc(24 + i*22, 20, 7, 0, Math.PI*2); ctx.fill();
      });
      ctx.fillStyle = '#999';
      ctx.font = '16px "JetBrains Mono", monospace';
      ctx.fillText('course-audit — learning-objective coverage', 140, 25);

      // left: lecture transcript being ingested
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.font = '13px "JetBrains Mono", monospace';
      ctx.fillText('LECTURE 14 · TRANSCRIPT', 40, 78);
      ctx.fillStyle = '#f0e8d0';
      ctx.font = '17px "Fraunces", serif';
      const transcript = [
        '"...so a hash collision happens when',
        'two keys land in the same bucket.',
        'There are two classic fixes — chaining',
        'and open addressing. Let\'s work',
        'through chaining first, because it\'s',
        'the one you\'ll implement in P4..."',
      ];
      transcript.forEach((l, i) => ctx.fillText(l, 40, 112 + i * 28));

      // highlight — the span the agent matched to an objective
      ctx.fillStyle = 'rgba(255, 220, 100, 0.22)';
      ctx.fillRect(38, 96, 420, 26);

      // right panel: coverage audit
      ctx.strokeStyle = 'rgba(255,255,255,0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(540, 60); ctx.lineTo(540, H - 40); ctx.stroke();

      ctx.fillStyle = accentColor;
      ctx.font = '13px "JetBrains Mono", monospace';
      ctx.fillText('OBJECTIVE COVERAGE', 570, 82);

      const objectives = [
        { name: 'hash tables',      pct: 0.92, col: '#5aa86a' },
        { name: 'collision fixes',  pct: 0.78, col: '#5aa86a' },
        { name: 'big-O analysis',   pct: 0.55, col: '#d8b24a' },
        { name: 'amortized cost',   pct: 0.30, col: '#d8b24a' },
        { name: 'bloom filters',    pct: 0.06, col: '#c05a4a' },
      ];
      objectives.forEach((o, i) => {
        const oy = 112 + i * 62;
        ctx.fillStyle = 'rgba(240,232,208,0.85)';
        ctx.font = '15px "JetBrains Mono", monospace';
        ctx.fillText(o.name, 570, oy);
        // track
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.fillRect(570, oy + 12, 380, 12);
        // fill
        ctx.fillStyle = o.col;
        ctx.fillRect(570, oy + 12, 380 * o.pct, 12);
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.font = '12px "JetBrains Mono", monospace';
        ctx.fillText(Math.round(o.pct * 100) + '%', 958, oy + 22);
      });

      // flag line
      ctx.fillStyle = '#c05a4a';
      ctx.font = '13px "JetBrains Mono", monospace';
      ctx.fillText('⚠ bloom filters: not covered in any lecture', 570, 448);

      // blinking cursor indicator
      ctx.fillStyle = accentColor;
      ctx.fillRect(40, 300, 2, 18);

      // footer
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.font = '12px "JetBrains Mono", monospace';
      ctx.fillText('→ click the laptop for more about this project', 40, H - 24);
    });
  }

  // ---- scene setup ----

  function init(canvas, opts) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.32;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#2a2d1d');
    scene.fog = new THREE.Fog('#2a2d1d', 10, 22);

    const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 40);
    // seated at back of room so all three front-wall boards fill the view when centered
    camera.position.set(0, 1.65, 0.8);
    camera.rotation.order = 'YXZ';

    // ---- lighting ----
    const ambient = new THREE.AmbientLight(0xfff6e0, 0.45);
    scene.add(ambient);

    // warm key from window (left) — slightly cooler than before for a schoolroom feel
    const key = new THREE.DirectionalLight(0xffd8a0, 1.2);
    key.position.set(-4, 3.5, 1.5);
    key.castShadow = true;
    key.shadow.mapSize.width = 2048;
    key.shadow.mapSize.height = 2048;
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 22;
    key.shadow.camera.left = -8;
    key.shadow.camera.right = 8;
    key.shadow.camera.top = 6;
    key.shadow.camera.bottom = -5;
    key.shadow.bias = -0.0001;
    key.shadow.normalBias = 0.02;
    scene.add(key);

    // cool fill from right
    const fill = new THREE.DirectionalLight(0xaec9e0, 0.3);
    fill.position.set(3, 2, 2);
    scene.add(fill);

    // soft warm hemisphere
    const hemi = new THREE.HemisphereLight(0xfdecc0, 0x3a3a20, 0.4);
    scene.add(hemi);

    // bounce off the bright front wall: a level light travelling toward the back of the room, so the
    // back wall and the door are not left in the dark when you turn around. Being level and aimed
    // at +z it adds nothing to the floor, the desk tops, or anything that faces the boards.
    const backFill = new THREE.DirectionalLight(0xffeccc, 0.34);
    backFill.position.set(0, 1.5, -6);
    backFill.target.position.set(0, 1.5, 0);
    scene.add(backFill);
    scene.add(backFill.target);

    // gallery-style wash on the front boards — keeps the room's focal point bright
    const boardSpot = new THREE.SpotLight(0xfff2d8, 0.55, 12, 0.95, 0.9, 1.2);
    boardSpot.position.set(0, 3.3, -1.4);
    boardSpot.target.position.set(0, 1.8, -4);
    scene.add(boardSpot);
    scene.add(boardSpot.target);

    // Soft window "god rays" — one volume per window, additive planes
    const rayMats = [];
    function addRay(z) {
      const rayGeo = new THREE.PlaneGeometry(2.2, 4.5);
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffcf88, transparent: true, opacity: 0.08,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      });
      const ray = new THREE.Mesh(rayGeo, mat);
      ray.position.set(-2.5, 1.0, z);
      ray.rotation.y = Math.PI / 2.6;
      ray.rotation.z = -0.15;
      scene.add(ray);
      rayMats.push(mat);
      return mat;
    }
    const rayMat = addRay(0);
    addRay(2.6);

    // ---- room shell ----
    const roomW = 9, roomH = 3.5, roomD = 8;
    const wallMat = new THREE.MeshLambertMaterial({ map: wallTexture(), color: 0xeee9c8 });
    const floorMat = new THREE.MeshLambertMaterial({ map: floorTexture() });
    floorMat.map.wrapS = floorMat.map.wrapT = THREE.RepeatWrapping;
    floorMat.map.repeat.set(3, 3);
    const ceilTileTex = makeCanvasTexture(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#f2eedf';
      ctx.fillRect(0, 0, w, h);
      const cols = 4, rows = 4, tw = w / cols, th = h / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const tx = c * tw, ty = r * th;
          // subtle stipple within each tile
          for (let i = 0; i < 60; i++) {
            const v = Math.random();
            if (v > 0.85) {
              ctx.fillStyle = `rgba(160,148,120,${0.04 + Math.random()*0.06})`;
              ctx.fillRect(tx + Math.random()*tw, ty + Math.random()*th, 3, 3);
            }
          }
        }
      }
      // T-bar grid
      ctx.strokeStyle = 'rgba(140,128,105,0.55)';
      ctx.lineWidth = 4;
      for (let i = 0; i <= cols; i++) { ctx.beginPath(); ctx.moveTo(i*tw, 0); ctx.lineTo(i*tw, h); ctx.stroke(); }
      for (let i = 0; i <= rows; i++) { ctx.beginPath(); ctx.moveTo(0, i*th); ctx.lineTo(w, i*th); ctx.stroke(); }
      // thin highlight inside each bar
      ctx.strokeStyle = 'rgba(255,252,240,0.4)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i <= cols; i++) { ctx.beginPath(); ctx.moveTo(i*tw+2, 0); ctx.lineTo(i*tw+2, h); ctx.stroke(); }
      for (let i = 0; i <= rows; i++) { ctx.beginPath(); ctx.moveTo(0, i*th+2); ctx.lineTo(w, i*th+2); ctx.stroke(); }
    });
    ceilTileTex.wrapS = ceilTileTex.wrapT = THREE.RepeatWrapping;
    ceilTileTex.repeat.set(3, 2.5);
    const ceilMat = new THREE.MeshLambertMaterial({ map: ceilTileTex });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    scene.add(floor);

    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomD), ceilMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = roomH;
    scene.add(ceiling);

    // floor mat in front of whiteboard
    const matTex = makeCanvasTexture(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#7a3e28';
      ctx.fillRect(0, 0, w, h);
      // woven pattern
      for (let y = 0; y < h; y += 8) {
        for (let x = 0; x < w; x += 8) {
          if ((Math.floor(x/8) + Math.floor(y/8)) % 2 === 0) {
            ctx.fillStyle = 'rgba(0,0,0,0.12)';
            ctx.fillRect(x, y, 8, 8);
          }
        }
      }
      // border stripe
      ctx.strokeStyle = '#c8784a';
      ctx.lineWidth = 10;
      ctx.strokeRect(10, 10, w-20, h-20);
      ctx.strokeStyle = '#4a1e0e';
      ctx.lineWidth = 4;
      ctx.strokeRect(18, 18, w-36, h-36);
    });
    const floorMat3d = new THREE.Mesh(
      new THREE.PlaneGeometry(4.4, 1.2),
      new THREE.MeshLambertMaterial({ map: matTex })
    );
    floorMat3d.rotation.x = -Math.PI / 2;
    floorMat3d.position.set(0, 0.002, -roomD/2 + 1.0);
    scene.add(floorMat3d);

    const frontWall = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomH), wallMat);
    frontWall.position.set(0, roomH / 2, -roomD / 2);
    scene.add(frontWall);

    // back wall — three pieces around the doorway (the door itself is built further down,
    // see "classroom door"). DOOR = the opening: centre x, width, height.
    const DOOR = { x: 1.8, w: 0.94, h: 2.08, jamb: 0.09 };
    [[-roomW / 2, DOOR.x - DOOR.w / 2, 0, roomH],
     [DOOR.x + DOOR.w / 2, roomW / 2, 0, roomH],
     [DOOR.x - DOOR.w / 2, DOOR.x + DOOR.w / 2, DOOR.h, roomH]].forEach(([x0, x1, y0, y1]) => {
      const geo = new THREE.PlaneGeometry(x1 - x0, y1 - y0);
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      // same texture scale as the other walls, continuous across the pieces
      const pos = geo.attributes.position, uv = geo.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, (roomW / 2 - cx + pos.getX(i)) / roomW, (cy + pos.getY(i)) / roomH);
      }
      const piece = new THREE.Mesh(geo, wallMat);
      piece.position.set(cx, cy, roomD / 2);
      piece.rotation.y = Math.PI;
      scene.add(piece);
    });

    const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(roomD, roomH), wallMat);
    leftWall.position.set(-roomW / 2, roomH / 2, 0);
    leftWall.rotation.y = Math.PI / 2;
    scene.add(leftWall);

    const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(roomD, roomH), wallMat);
    rightWall.position.set(roomW / 2, roomH / 2, 0);
    rightWall.rotation.y = -Math.PI / 2;
    scene.add(rightWall);

    // baseboard (the back run stops either side of the door frame)
    const baseMat = new THREE.MeshLambertMaterial({ color: 0x6b4a2a });
    const doorL = DOOR.x - DOOR.w / 2 - DOOR.jamb, doorR = DOOR.x + DOOR.w / 2 + DOOR.jamb;
    [[-0, 0.08, -roomD/2 + 0.01, roomW, 0.16, 0.02],
     [(-roomW/2 + doorL) / 2, 0.08, roomD/2 - 0.01, doorL + roomW/2, 0.16, 0.02],
     [(doorR + roomW/2) / 2, 0.08, roomD/2 - 0.01, roomW/2 - doorR, 0.16, 0.02],
     [-roomW/2 + 0.01, 0.08, 0, 0.02, 0.16, roomD],
     [roomW/2 - 0.01, 0.08, 0, 0.02, 0.16, roomD]].forEach(p => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(p[3], p[4], p[5]), baseMat);
      b.position.set(p[0], p[1], p[2]);
      scene.add(b);
    });

    // Interactive objects registry
    const interactive = [];

    // ---- main whiteboard (enlarged) ----
    const whiteboardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 3.1, 0.1),
      new THREE.MeshLambertMaterial({ map: woodTexture(0) })
    );
    whiteboardFrame.position.set(0, 1.85, -roomD / 2 + 0.06);
    whiteboardFrame.castShadow = true;
    whiteboardFrame.receiveShadow = true;
    scene.add(whiteboardFrame);

    const wbTex = whiteboardTexture(opts.accentHex);
    const whiteboard = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 2.9),
      new THREE.MeshLambertMaterial({ map: wbTex })
    );
    whiteboard.position.set(0, 1.85, -roomD / 2 + 0.12);
    scene.add(whiteboard);
    // app.js adds the board to `interactive` (via state.anchors) so a click walks you up to it.

    // marker tray
    const tray = new THREE.Mesh(
      new THREE.BoxGeometry(4.8, 0.05, 0.15),
      new THREE.MeshLambertMaterial({ map: woodTexture(1) })
    );
    tray.position.set(0, 0.35, -roomD / 2 + 0.2);
    scene.add(tray);
    // markers on tray
    ['#c0392b', '#2c3e50', '#27ae60'].forEach((col, i) => {
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 0.18, 12),
        new THREE.MeshLambertMaterial({ color: col })
      );
      m.rotation.z = Math.PI/2;
      m.position.set(-0.4 + i*0.4, 0.39, -roomD/2 + 0.2);
      scene.add(m);
    });
    // felt board eraser on tray
    const eraserWood = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.04, 0.07),
      new THREE.MeshLambertMaterial({ color: 0x7a5830 })
    );
    eraserWood.position.set(1.6, 0.375, -roomD/2 + 0.19);
    scene.add(eraserWood);
    const eraserFelt = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.016, 0.07),
      new THREE.MeshLambertMaterial({ color: 0xd8d0c8 })
    );
    eraserFelt.position.set(1.6, 0.395, -roomD/2 + 0.19);
    scene.add(eraserFelt);

    // ---- left small board (name) ----
    const leftBoardFrame = new THREE.Mesh(
      new THREE.BoxGeometry(1.7, 2.2, 0.1),
      new THREE.MeshLambertMaterial({ map: woodTexture(0) })
    );
    leftBoardFrame.position.set(-3.5, 2.2, -roomD/2 + 0.06);
    leftBoardFrame.castShadow = true;
    leftBoardFrame.receiveShadow = true;
    scene.add(leftBoardFrame);

    const leftBoardTex = nameBoardTexture(opts.accentHex);
    const leftBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(1.6, 2.1),
      new THREE.MeshLambertMaterial({ map: leftBoardTex })
    );
    leftBoard.position.set(-3.5, 2.2, -roomD/2 + 0.12);
    leftBoard.rotation.y = 0;
    leftBoard.userData.hit = 'leftboard';
    leftBoard.userData.label = 'About me';
    scene.add(leftBoard);
    interactive.push(leftBoard);

    // ---- right wall: stacked ribbon cards with vertical connecting line ----
    const C_contact = (window.CONTENT && window.CONTENT.rightboard) || {};
    const contactEntries = (C_contact.contacts || []).slice(0, 5);
    const ribbonCX = 3.45;        // center x — well right of whiteboard (ends at 2.4)
    const ribbonZ  = -roomD / 2 + 0.14;
    const ribbonW3 = 1.72, ribbonH3 = 0.30;
    const ribbonTopY = 2.35;
    const ribbonStep = 0.48;
    const ribbonColors = ['#c0392b', '#1c2e4a', '#2471a3', '#1e8449', '#6c3483'];
    const ribbonIcons  = ['email', 'github', 'linkedin', 'website', 'cv'];
    const ribbonTilts  = [-0.028, 0.024, -0.02, 0.03, -0.022];

    // vertical center line — spans top-edge of first card to bottom-edge of last card
    const lineH = ribbonStep * (contactEntries.length - 1) + ribbonH3;
    const lineCY = ribbonTopY - (ribbonStep * (contactEntries.length - 1)) / 2;
    const lineMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, lineH, 8),
      new THREE.MeshStandardMaterial({ color: 0x1a1510, roughness: 0.5, metalness: 0.2 })
    );
    lineMesh.position.set(ribbonCX, lineCY, ribbonZ - 0.002);
    scene.add(lineMesh);

    // ribbon cards — each one individually hoverable and clickable
    contactEntries.forEach((c, i) => {
      const cy = ribbonTopY - i * ribbonStep;
      const tex = contactRibbonTexture(c.label, c.val, c.icon || ribbonIcons[i] || 'email', ribbonColors[i % ribbonColors.length]);
      const card = new THREE.Mesh(
        new THREE.PlaneGeometry(ribbonW3, ribbonH3),
        new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, metalness: 0.0 })
      );
      card.position.set(ribbonCX, cy, ribbonZ + 0.004);
      card.rotation.z = ribbonTilts[i] || 0;
      card.castShadow = true;
      card.userData.hit = 'rightboard';
      card.userData.contactIndex = i;
      card.userData.label = c.label || 'Get in touch';
      scene.add(card);
      interactive.push(card);
    });

    // ---- teacher's desk — solid credenza style, close to viewer but against front-left wall ----
    const teacherDesk = new THREE.Group();
    teacherDesk.position.set(-3.5, 0, -roomD/2 + 0.6);
    scene.add(teacherDesk);

    const tdWoodMat = new THREE.MeshStandardMaterial({ map: woodTexture(0), roughness: 0.7, metalness: 0.0 });
    const tdDarkMat = new THREE.MeshLambertMaterial({ color: 0x2e1d10 });

    // wide desktop surface
    const tdTop = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.055, 0.85),
      tdWoodMat
    );
    tdTop.position.y = 0.90;
    tdTop.castShadow = true;
    tdTop.receiveShadow = true;
    teacherDesk.add(tdTop);
    // front lip/modesty panel
    const tdFront = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 0.86, 0.04),
      tdWoodMat
    );
    tdFront.position.set(0, 0.43, -0.405);
    teacherDesk.add(tdFront);
    // two solid side panels (no legs — solid cabinet base)
    [-0.95, 0.95].forEach(x => {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.88, 0.82),
        tdWoodMat
      );
      panel.position.set(x, 0.44, 0);
      panel.castShadow = true;
      panel.receiveShadow = true;
      teacherDesk.add(panel);
    });
    // back panel (closes the cabinet)
    const tdBack = new THREE.Mesh(
      new THREE.BoxGeometry(1.88, 0.86, 0.04),
      new THREE.MeshLambertMaterial({ map: woodTexture(0) })
    );
    tdBack.position.set(0, 0.43, 0.4);
    teacherDesk.add(tdBack);
    // toe kick at the bottom
    const tdKick = new THREE.Mesh(
      new THREE.BoxGeometry(1.92, 0.08, 0.72),
      tdDarkMat
    );
    tdKick.position.set(0, 0.04, 0.05);
    teacherDesk.add(tdKick);
    // three drawer fronts on the lower section
    [-0.55, 0, 0.55].forEach((x, i) => {
      const drawer = new THREE.Mesh(
        new THREE.BoxGeometry(0.56, 0.26, 0.02),
        tdWoodMat
      );
      drawer.position.set(x, 0.50, -0.408);
      teacherDesk.add(drawer);
      // drawer pull (small bar handle)
      const pull = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.012, 0.012),
        new THREE.MeshStandardMaterial({ color: 0x8a7a60, roughness: 0.3, metalness: 0.7 })
      );
      pull.position.set(x, 0.50, -0.425);
      teacherDesk.add(pull);
    });
    // divider lines between drawers (thin strips)
    [-0.275, 0.275].forEach(x => {
      const div = new THREE.Mesh(
        new THREE.BoxGeometry(0.008, 0.30, 0.02),
        tdDarkMat
      );
      div.position.set(x, 0.50, -0.408);
      teacherDesk.add(div);
    });
    // items on desk top
    // paper stack, with today's assignment (the honors thesis) on top — clickable
    [0, 0.003].forEach(dy => {
      const sheet = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.002, 0.24),
        new THREE.MeshLambertMaterial({ color: 0xf0ecdf })
      );
      sheet.position.set(-0.6, 0.930 + dy, 0.1);
      sheet.rotation.y = -0.06;
      teacherDesk.add(sheet);
    });
    const paperMatTop = new THREE.MeshLambertMaterial({ map: paperTexture(opts.accentHex) });
    const assignSheet = new THREE.Mesh(
      new THREE.BoxGeometry(0.30, 0.004, 0.40),
      [
        new THREE.MeshLambertMaterial({ color: 0xfdfbf0 }),
        new THREE.MeshLambertMaterial({ color: 0xfdfbf0 }),
        paperMatTop,  // +y = visible top face
        new THREE.MeshLambertMaterial({ color: 0xfdfbf0 }),
        new THREE.MeshLambertMaterial({ color: 0xfdfbf0 }),
        new THREE.MeshLambertMaterial({ color: 0xfdfbf0 }),
      ]
    );
    assignSheet.position.set(-0.55, 0.937, 0.08);
    assignSheet.rotation.y = 0.10;
    assignSheet.userData.hit = 'assignment';
    assignSheet.userData.label = 'Honors thesis';
    teacherDesk.add(assignSheet);
    interactive.push(assignSheet);
    // open textbook
    const tdBook = new THREE.Mesh(
      new THREE.BoxGeometry(0.38, 0.025, 0.28),
      new THREE.MeshLambertMaterial({ color: 0x3a5a7a })
    );
    tdBook.position.set(0.5, 0.927, 0.0);
    tdBook.rotation.y = 0.1;
    teacherDesk.add(tdBook);
    // pen holder
    const tdPenHolder = new THREE.Mesh(
      new THREE.CylinderGeometry(0.038, 0.035, 0.11, 16),
      new THREE.MeshLambertMaterial({ color: 0x6a3a1a })
    );
    tdPenHolder.position.set(-0.82, 0.955, -0.25);
    teacherDesk.add(tdPenHolder);
    ['#c0392b', '#2c3e50', '#27ae60'].forEach((col, i) => {
      const pen = new THREE.Mesh(
        new THREE.CylinderGeometry(0.006, 0.006, 0.18, 8),
        new THREE.MeshLambertMaterial({ color: col })
      );
      pen.position.set(-0.82 + (i - 1) * 0.012, 1.04, -0.25);
      pen.rotation.z = (i - 1) * 0.1;
      teacherDesk.add(pen);
    });
    // the classic apple for the teacher
    const apple = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 18, 14),
      new THREE.MeshStandardMaterial({ color: 0xc23b2a, roughness: 0.35, metalness: 0.0 })
    );
    apple.scale.y = 0.92;
    apple.position.set(0.05, 0.975, -0.22);
    apple.castShadow = true;
    teacherDesk.add(apple);
    const appleStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.004, 0.005, 0.035, 6),
      new THREE.MeshLambertMaterial({ color: 0x4a3018 })
    );
    appleStem.position.set(0.05, 1.025, -0.22);
    appleStem.rotation.z = 0.2;
    teacherDesk.add(appleStem);
    const appleLeaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.016, 8, 6),
      new THREE.MeshLambertMaterial({ color: 0x5a8a3a })
    );
    appleLeaf.scale.set(1.4, 0.35, 0.7);
    appleLeaf.position.set(0.075, 1.035, -0.22);
    appleLeaf.rotation.z = -0.4;
    teacherDesk.add(appleLeaf);

    // ---- the class goldfish, circling its bowl on the teacher's desk ----
    const bowlGroup = new THREE.Group();
    bowlGroup.position.set(0.82, 0.9275, -0.2);
    bowlGroup.scale.setScalar(1.55); // big enough to catch the eye from the seat
    teacherDesk.add(bowlGroup);
    const bowlGlass = new THREE.Mesh(
      new THREE.SphereGeometry(0.085, 20, 16),
      new THREE.MeshLambertMaterial({ color: 0xcfe8f0, transparent: true, opacity: 0.20, side: THREE.DoubleSide })
    );
    bowlGlass.scale.y = 0.92;
    bowlGlass.position.y = 0.078;
    bowlGroup.add(bowlGlass);
    const bowlWater = new THREE.Mesh(
      new THREE.SphereGeometry(0.078, 18, 14),
      new THREE.MeshLambertMaterial({ color: 0x7ab8d8, transparent: true, opacity: 0.30 })
    );
    bowlWater.scale.y = 0.85;
    bowlWater.position.y = 0.072;
    bowlGroup.add(bowlWater);
    const bowlGravel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.062, 0.018, 14),
      new THREE.MeshLambertMaterial({ color: 0xd8b878 })
    );
    bowlGravel.position.y = 0.02;
    bowlGroup.add(bowlGravel);
    const fishPivot = new THREE.Group();
    fishPivot.position.y = 0.085;
    bowlGroup.add(fishPivot);
    const fish = new THREE.Group();
    fish.position.x = 0.040;
    fish.scale.setScalar(1.5);
    fishPivot.add(fish);
    const fishBody = new THREE.Mesh(
      new THREE.SphereGeometry(0.016, 10, 8),
      new THREE.MeshLambertMaterial({ color: 0xe8792e })
    );
    fishBody.scale.set(0.6, 0.8, 1.4);
    fish.add(fishBody);
    const fishTail = new THREE.Mesh(
      new THREE.ConeGeometry(0.010, 0.018, 6),
      new THREE.MeshLambertMaterial({ color: 0xd8641e })
    );
    fishTail.rotation.x = Math.PI / 2;
    fishTail.position.z = 0.026;
    fish.add(fishTail);

    // ---- trash can on the floor at the open end of the teacher's desk (the desk fills the
    // corner itself, so the can stands just past it, below the corner of the big board) ----
    const trashGroup = new THREE.Group();
    trashGroup.position.set(-2.28, 0, -3.45);
    scene.add(trashGroup);

    const trashProfile = [
      new THREE.Vector2(0.0,  0.0),
      new THREE.Vector2(0.14, 0.0),
      new THREE.Vector2(0.16, 0.02),
      new THREE.Vector2(0.17, 0.18),
      new THREE.Vector2(0.19, 0.36),
      new THREE.Vector2(0.2,  0.40),
      new THREE.Vector2(0.19, 0.41),
    ];
    const trashCan = new THREE.Mesh(
      new THREE.LatheGeometry(trashProfile, 20),
      new THREE.MeshLambertMaterial({ color: 0x4a5568, side: THREE.DoubleSide })
    );
    trashGroup.add(trashCan);
    // rim ring
    const trashRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.195, 0.008, 6, 24),
      new THREE.MeshLambertMaterial({ color: 0x2d3748 })
    );
    trashRim.rotation.x = Math.PI / 2;
    trashRim.position.y = 0.41;
    trashGroup.add(trashRim);
    // crumpled paper ball inside
    const crumple = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 6, 5),
      new THREE.MeshLambertMaterial({ color: 0xf0ebe0 })
    );
    crumple.position.set(0.02, 0.28, 0.03);
    trashGroup.add(crumple);
    // a couple of missed shots on the floor next to the can
    [[0.42, 0.28, 0.55], [0.65, -0.1, 0.5]].forEach(([cx, cz, cs], i) => {
      const miss = new THREE.Mesh(
        new THREE.SphereGeometry(0.06 * cs, 6, 5),
        new THREE.MeshLambertMaterial({ color: i ? 0xe8e2d2 : 0xf0ebe0 })
      );
      miss.scale.y = 0.8;
      miss.position.set(cx, 0.06 * cs * 0.8, cz);
      miss.rotation.y = i * 1.7;
      trashGroup.add(miss);
    });

    // ---- my desk group (so we can scale uniformly) ----
    const myDesk = new THREE.Group();
    scene.add(myDesk);
    myDesk.scale.set(1.35, 1.35, 1.35);
    myDesk.position.set(0, -0.1, 0.2);

    // ---- student desk (YOUR desk — just in front of camera, look down) ----
    const desk = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.06, 0.7),
      new THREE.MeshStandardMaterial({ map: woodTexture(1), roughness: 0.65, metalness: 0.0 })
    );
    desk.position.set(0, 0.85, 0.0);
    desk.castShadow = true;
    desk.receiveShadow = true;
    myDesk.add(desk);

    // lip
    const deskLip = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.02, 0.04),
      new THREE.MeshLambertMaterial({ color: 0x5c3a1c }));
    deskLip.position.set(0, 0.84, -0.34);
    myDesk.add(deskLip);

    // legs — sized so their feet land exactly on the floor after the group transform
    [[-0.65, -0.28], [0.65, -0.28], [-0.65, 0.28], [0.65, 0.28]].forEach(([lx, lz]) => {
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.746, 0.05), new THREE.MeshLambertMaterial({ color: 0x4a2e14 }));
      l.position.set(lx, 0.447, lz);
      myDesk.add(l);
    });

    // ---- desk items ----

    // Closed diary — single hardcover book, design on top
    const diaryTex = makeCanvasTexture(512, 720, (ctx, W, H) => {
      // leather base
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#7a3b2a');
      grad.addColorStop(0.5, '#8a4532');
      grad.addColorStop(1, '#6a2f22');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      // leather grain noise
      ctx.fillStyle = 'rgba(0,0,0,0.06)';
      for (let i = 0; i < 1400; i++) {
        ctx.fillRect(Math.random() * W, Math.random() * H, 2, 1);
      }
      // embossed inner border
      ctx.strokeStyle = 'rgba(255, 220, 170, 0.55)';
      ctx.lineWidth = 3;
      ctx.strokeRect(38, 48, W - 76, H - 96);
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(46, 56, W - 92, H - 112);
      // little corner ornaments
      const corner = (cx, cy, flipX, flipY) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(flipX, flipY);
        ctx.strokeStyle = 'rgba(255, 220, 170, 0.7)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, 28);
        ctx.quadraticCurveTo(0, 0, 28, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(8, 8, 3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 220, 170, 0.7)';
        ctx.fill();
        ctx.restore();
      };
      corner(60, 70, 1, 1);
      corner(W - 60, 70, -1, 1);
      corner(60, H - 70, 1, -1);
      corner(W - 60, H - 70, -1, -1);
      // title
      ctx.fillStyle = '#f6d8a8';
      ctx.font = 'bold 68px "Fraunces", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Diary', W / 2, H * 0.4);
      ctx.font = 'italic 34px "Caveat", cursive';
      ctx.fillText('— field notes —', W / 2, H * 0.5);
      // year at bottom
      ctx.font = '28px "JetBrains Mono", monospace';
      ctx.fillText('MMXXVI', W / 2, H * 0.86);
      // central ornament (compass / asterisk)
      ctx.save();
      ctx.translate(W / 2, H * 0.66);
      ctx.strokeStyle = 'rgba(255, 220, 170, 0.75)';
      ctx.lineWidth = 2.5;
      for (let i = 0; i < 8; i++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, -30);
        ctx.lineTo(4, 0);
        ctx.lineTo(0, 30);
        ctx.lineTo(-4, 0);
        ctx.closePath();
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 220, 170, 0.6)';
      ctx.fill();
      ctx.restore();
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    });
    // Diary — proper layered book: two covers + page block, no elastic band
    const diaryColor = 0x6a2f22;
    const diaryGroup = new THREE.Group();
    diaryGroup.position.set(-0.52, 0.900, -0.05);
    diaryGroup.scale.setScalar(0.72);
    diaryGroup.rotation.y = 0.2;
    myDesk.add(diaryGroup);
    // top cover (full size, with the canvas design)
    const notebook = new THREE.Mesh(
      new THREE.BoxGeometry(0.30, 0.010, 0.42),
      [
        new THREE.MeshLambertMaterial({ color: diaryColor }),
        new THREE.MeshLambertMaterial({ color: 0x4a1f14 }),
        new THREE.MeshLambertMaterial({ map: diaryTex }),  // +y = visible top face
        new THREE.MeshLambertMaterial({ color: diaryColor }),
        new THREE.MeshLambertMaterial({ color: diaryColor }),
        new THREE.MeshLambertMaterial({ color: diaryColor }),
      ]
    );
    notebook.position.set(0, 0.030, 0);
    notebook.castShadow = true;
    notebook.receiveShadow = true;
    notebook.userData.hit = 'notebook';
    notebook.userData.label = 'The diary';
    diaryGroup.add(notebook);
    interactive.push(notebook);
    // page block (slightly narrower = "shorter in the middle" = looks like a real book)
    const diaryPages = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.040, 0.40),
      [
        new THREE.MeshLambertMaterial({ color: 0xe8dfc0 }),
        new THREE.MeshLambertMaterial({ color: 0x4a1f14 }),  // spine
        new THREE.MeshLambertMaterial({ color: 0xe8dfc0 }),
        new THREE.MeshLambertMaterial({ color: 0xe8dfc0 }),
        new THREE.MeshLambertMaterial({ color: 0xf0e8cc }),
        new THREE.MeshLambertMaterial({ color: 0xf0e8cc }),
      ]
    );
    diaryPages.position.set(0, 0.005, 0);
    diaryGroup.add(diaryPages);
    // bottom cover (full size)
    const diaryBottom = new THREE.Mesh(
      new THREE.BoxGeometry(0.30, 0.010, 0.42),
      new THREE.MeshLambertMaterial({ color: 0x5a2618 })
    );
    diaryBottom.position.set(0, -0.020, 0);
    diaryGroup.add(diaryBottom);
    // spine strip
    const diarySpine = new THREE.Mesh(
      new THREE.BoxGeometry(0.010, 0.062, 0.42),
      new THREE.MeshLambertMaterial({ color: 0x3a1810 })
    );
    diarySpine.position.set(-0.155, 0.005, 0);
    diaryGroup.add(diarySpine);

    // ---- Textbook (hardcover, stacked pages, bookmark ribbon) ----
    const textbookGroup = new THREE.Group();
    textbookGroup.position.set(0.42, 0.885, 0.15);
    textbookGroup.rotation.y = -0.18;
    textbookGroup.scale.set(0.65, 0.62, 0.65);
    myDesk.add(textbookGroup);

    const textbookTex = textbookTexture(opts.accentHex);
    // hard cover (top, slightly larger than pages)
    const tbCover = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.02, 0.48),
      [
        new THREE.MeshLambertMaterial({ color: 0x1f3348 }),
        new THREE.MeshLambertMaterial({ color: 0x1f3348 }),
        new THREE.MeshLambertMaterial({ map: textbookTex }),
        new THREE.MeshLambertMaterial({ color: 0x16293d }),
        new THREE.MeshLambertMaterial({ color: 0x1f3348 }),
        new THREE.MeshLambertMaterial({ color: 0x1f3348 }),
      ]
    );
    tbCover.position.set(0, 0.055, 0);
    tbCover.userData.hit = 'textbook';
    tbCover.userData.label = 'Publications & talks';
    textbookGroup.add(tbCover);
    interactive.push(tbCover);

    // page block underneath — thicker, slightly inset so cover overhangs
    const pageBlock = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.06, 0.46),
      new THREE.MeshLambertMaterial({ color: 0xf3ebd6 })
    );
    pageBlock.position.set(0, 0.015, 0);
    textbookGroup.add(pageBlock);
    // page striations (horizontal lines suggesting stacked pages)
    for (let i = 0; i < 8; i++) {
      const line = new THREE.Mesh(
        new THREE.BoxGeometry(0.342, 0.001, 0.462),
        new THREE.MeshLambertMaterial({ color: i % 2 === 0 ? 0xddd3b8 : 0xe8dfc5 })
      );
      line.position.set(0, -0.015 + i * 0.007, 0);
      textbookGroup.add(line);
    }
    // spine (left edge, wrapping around)
    const spine = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.09, 0.48),
      new THREE.MeshLambertMaterial({ color: 0x16293d })
    );
    spine.position.set(-0.18, 0.025, 0);
    textbookGroup.add(spine);
    // bottom hard cover
    const tbBottom = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.015, 0.48),
      new THREE.MeshLambertMaterial({ color: 0x1f3348 })
    );
    tbBottom.position.set(0, -0.018, 0);
    textbookGroup.add(tbBottom);
    // bookmark ribbon (poking out top)
    const ribbon = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.002, 0.14),
      new THREE.MeshLambertMaterial({ color: 0xc0392b })
    );
    ribbon.position.set(0.08, 0.065, 0.3);
    textbookGroup.add(ribbon);
    // (removed: floating gold title strip — it was poking out the side of the book and reading as an anomaly)

    // Sticky notes poking out of the book's right page edge
    const stickyColors = [0xfff59d, 0xffab91, 0xb2dfdb];
    [-0.12, 0.05, 0.18].forEach((off, i) => {
      const sticky = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.005, 0.06),
        new THREE.MeshLambertMaterial({ color: stickyColors[i] })
      );
      sticky.position.set(0.185, 0.02, off);
      sticky.rotation.y = (Math.random() - 0.5) * 0.2;
      textbookGroup.add(sticky);
    });

    // ---- Laptop (proper clamshell: base w/ keyboard + trackpad, raised lid w/ bezel) ----
    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(-0.02, 0.88, -0.18);
    laptopGroup.rotation.y = 0.08;
    laptopGroup.scale.setScalar(0.85); // keep the whiteboard visible over the lid
    myDesk.add(laptopGroup);

    const laptopBodyColor = 0x8a8a90;
    const laptopBodyDark = 0x4a4a52;
    const laptopBodyMat = new THREE.MeshStandardMaterial({ color: laptopBodyColor, roughness: 0.12, metalness: 0.88 });
    const laptopBodyDarkMat = new THREE.MeshStandardMaterial({ color: laptopBodyDark, roughness: 0.15, metalness: 0.85 });

    // base (deck)
    const laptopBase = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.018, 0.3),
      laptopBodyMat
    );
    laptopBase.position.set(0, 0.009, 0);
    laptopBase.castShadow = true;
    laptopBase.receiveShadow = true;
    laptopGroup.add(laptopBase);
    // slight bottom chassis (so it looks like a unibody not a flat slab)
    const laptopBelly = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.008, 0.28),
      laptopBodyDarkMat
    );
    laptopBelly.position.set(0, -0.001, 0);
    laptopGroup.add(laptopBelly);

    // keyboard recess (dark inset panel)
    const kbRecess = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.002, 0.16),
      new THREE.MeshLambertMaterial({ color: 0x22242a })
    );
    kbRecess.position.set(0, 0.0195, -0.03);
    laptopGroup.add(kbRecess);

    // keyboard keys — a grid of tiny cubes
    const keyMat = new THREE.MeshLambertMaterial({ color: 0x2e3038 });
    const keyCols = 14, keyRows = 5;
    const keyW = 0.022, keyH = 0.004, keyD = 0.022;
    const kbW = 0.34, kbD = 0.13;
    const keyXStep = kbW / keyCols;
    const keyZStep = kbD / keyRows;
    for (let r = 0; r < keyRows; r++) {
      // offset rows slightly for staggering
      const rowOff = (r === 4) ? 0 : 0;
      for (let c = 0; c < keyCols; c++) {
        // skip some to look like function row / space bar area
        const isSpace = (r === keyRows - 1 && c >= 4 && c <= 8);
        if (isSpace && c !== 4) continue; // draw space once
        const w = isSpace ? keyXStep * 5 - 0.002 : keyW;
        const key = new THREE.Mesh(
          new THREE.BoxGeometry(w, keyH, keyD),
          keyMat
        );
        const x = -kbW / 2 + keyXStep / 2 + c * keyXStep + (isSpace ? (keyXStep * 2) : 0) + rowOff;
        const z = -0.03 - kbD / 2 + keyZStep / 2 + r * keyZStep;
        key.position.set(x, 0.022, z);
        laptopGroup.add(key);
      }
    }

    // trackpad
    const trackpad = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.001, 0.085),
      new THREE.MeshLambertMaterial({ color: 0x6a6a72 })
    );
    trackpad.position.set(0, 0.0195, 0.09);
    laptopGroup.add(trackpad);
    // trackpad subtle border
    const trackpadBorder = new THREE.Mesh(
      new THREE.BoxGeometry(0.164, 0.0008, 0.089),
      new THREE.MeshLambertMaterial({ color: 0x4a4a52 })
    );
    trackpadBorder.position.set(0, 0.0192, 0.09);
    laptopGroup.add(trackpadBorder);

    // hinge (small cylinder across the back)
    const hinge = new THREE.Mesh(
      new THREE.CylinderGeometry(0.006, 0.006, 0.36, 8),
      laptopBodyDarkMat
    );
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(0, 0.02, -0.148);
    laptopGroup.add(hinge);

    // screen lid assembly (rotates around hinge)
    const laptopScreenGroup = new THREE.Group();
    laptopScreenGroup.position.set(0, 0.02, -0.148);
    laptopScreenGroup.rotation.x = -0.22; // slightly tilted back from vertical

    const lidHeight = 0.27;
    // lid back (what you'd see if looking from behind; also the outer shell)
    const laptopLid = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, lidHeight, 0.012),
      laptopBodyMat
    );
    laptopLid.position.set(0, lidHeight / 2, -0.006);
    laptopScreenGroup.add(laptopLid);
    // bezel (front, dark)
    const bezel = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, lidHeight - 0.01, 0.002),
      new THREE.MeshLambertMaterial({ color: 0x15161a })
    );
    bezel.position.set(0, lidHeight / 2, 0.001);
    laptopScreenGroup.add(bezel);
    // screen (emissive-looking)
    const laptopScreen = new THREE.Mesh(
      new THREE.PlaneGeometry(0.38, 0.22),
      new THREE.MeshBasicMaterial({ map: laptopScreenTexture(opts.accentHex) })
    );
    laptopScreen.position.set(0, lidHeight / 2, 0.003);
    laptopScreenGroup.add(laptopScreen);
    // tiny camera dot
    const camDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.003, 12),
      new THREE.MeshBasicMaterial({ color: 0x555 })
    );
    camDot.position.set(0, lidHeight - 0.012, 0.0035);
    laptopScreenGroup.add(camDot);
    // small logo circle on back of lid
    const logo = new THREE.Mesh(
      new THREE.CircleGeometry(0.025, 24),
      new THREE.MeshLambertMaterial({ color: 0xc5c5cc })
    );
    logo.position.set(0, lidHeight / 2, -0.0065);
    logo.rotation.y = Math.PI;
    laptopScreenGroup.add(logo);

    laptopGroup.add(laptopScreenGroup);
    laptopScreen.userData.hit = 'laptop';
    laptopScreen.userData.label = 'Live demos';
    interactive.push(laptopScreen);

    // Pencil — built as one group so every part stays aligned, resting in the open
    // space in front of the laptop where it's actually visible (it's clickable).
    const pencilGroup = new THREE.Group();
    pencilGroup.position.set(-0.32, 0.889, 0.02);
    pencilGroup.rotation.y = 1.25;
    myDesk.add(pencilGroup);
    const pencil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.16, 6),
      new THREE.MeshLambertMaterial({ color: 0xf5c542 })
    );
    pencil.rotation.z = Math.PI / 2;
    pencil.userData.hit = 'pencil';
    pencil.userData.label = 'A fun fact';
    pencilGroup.add(pencil);
    interactive.push(pencil);
    // sharpened wood tip (cone apex pointing -x)
    const pencilTip = new THREE.Mesh(
      new THREE.ConeGeometry(0.008, 0.026, 6),
      new THREE.MeshLambertMaterial({ color: 0xf0d8a0 })
    );
    pencilTip.rotation.z = Math.PI / 2;
    pencilTip.position.set(-0.093, 0, 0);
    pencilGroup.add(pencilTip);
    // graphite point
    const pencilLead = new THREE.Mesh(
      new THREE.ConeGeometry(0.0035, 0.012, 6),
      new THREE.MeshLambertMaterial({ color: 0x2a2a2a })
    );
    pencilLead.rotation.z = Math.PI / 2;
    pencilLead.position.set(-0.108, 0, 0);
    pencilGroup.add(pencilLead);
    // metal ferrule + pink eraser at the other end
    const ferrule = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0085, 0.0085, 0.014, 8),
      new THREE.MeshStandardMaterial({ color: 0xb8c4cc, roughness: 0.35, metalness: 0.8 })
    );
    ferrule.rotation.z = Math.PI / 2;
    ferrule.position.set(0.087, 0, 0);
    pencilGroup.add(ferrule);
    const pencilEraser = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, 0.014, 8),
      new THREE.MeshLambertMaterial({ color: 0xe89aa4 })
    );
    pencilEraser.rotation.z = Math.PI / 2;
    pencilEraser.position.set(0.1, 0, 0);
    pencilGroup.add(pencilEraser);

    // Coffee mug — LatheGeometry for a proper curved silhouette
    const mugProfile = [
      new THREE.Vector2(0.000, 0.000),
      new THREE.Vector2(0.044, 0.000),
      new THREE.Vector2(0.048, 0.006),
      new THREE.Vector2(0.048, 0.012),
      new THREE.Vector2(0.045, 0.018),
      new THREE.Vector2(0.048, 0.030),
      new THREE.Vector2(0.052, 0.050),
      new THREE.Vector2(0.055, 0.080),
      new THREE.Vector2(0.056, 0.104),
      new THREE.Vector2(0.056, 0.112),
      new THREE.Vector2(0.052, 0.112),
      new THREE.Vector2(0.052, 0.104),
      new THREE.Vector2(0.050, 0.080),
      new THREE.Vector2(0.047, 0.050),
      new THREE.Vector2(0.043, 0.018),
    ];
    const mugBody = new THREE.Mesh(
      new THREE.LatheGeometry(mugProfile, 32),
      new THREE.MeshStandardMaterial({ color: 0xe8dcc2, roughness: 0.55, metalness: 0.0, side: THREE.DoubleSide })
    );
    mugBody.position.set(0.58, 0.885, -0.24);
    mugBody.userData.hit = 'mug';
    mugBody.userData.label = 'Currently';
    myDesk.add(mugBody);
    interactive.push(mugBody);
    const mugHandle = new THREE.Mesh(
      new THREE.TorusGeometry(0.035, 0.008, 8, 16, Math.PI),
      new THREE.MeshLambertMaterial({ color: 0xe8dcc2 })
    );
    mugHandle.position.set(0.64, 0.945, -0.24);
    mugHandle.rotation.y = Math.PI/2;
    mugHandle.rotation.z = Math.PI/2;
    myDesk.add(mugHandle);
    const coffee = new THREE.Mesh(
      new THREE.CircleGeometry(0.05, 24),
      new THREE.MeshLambertMaterial({ color: 0x3a2010 })
    );
    coffee.rotation.x = -Math.PI/2;
    coffee.position.set(0.58, 0.996, -0.24);
    myDesk.add(coffee);

    // Eraser
    const eraser = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.025, 0.04),
      new THREE.MeshLambertMaterial({ color: 0xf5a5a0 })
    );
    eraser.position.set(-0.35, 0.89, -0.28);
    eraser.rotation.y = -0.2;
    eraser.userData.hit = 'eraser';
    eraser.userData.label = 'Things I changed my mind about';
    myDesk.add(eraser);
    interactive.push(eraser);

    // (paper / today's assignment removed from the desk — lives as the whiteboard's kicker now)

    // ---- chairs: one builder for every seat in the room. Four legs down to the floor, the
    // back posts carry a slightly reclined backrest, side stretchers tie the legs together.
    // Origin = the floor under the seat centre; the sitter faces -z. Seat top at 0.45 × scale. ----
    const chairWoodMat = new THREE.MeshStandardMaterial({ color: 0x8b6640, roughness: 0.8, metalness: 0.0 });
    const chairLegMat = new THREE.MeshLambertMaterial({ color: 0x4a2e14 });
    const chairGeo = {
      seat: new THREE.BoxGeometry(0.42, 0.035, 0.42),
      leg: new THREE.BoxGeometry(0.035, 0.44, 0.035),
      post: new THREE.BoxGeometry(0.035, 0.44, 0.03).translate(0, 0.22, 0),
      rail: new THREE.BoxGeometry(0.35, 0.12, 0.022),
      slat: new THREE.BoxGeometry(0.35, 0.055, 0.018),
      stretcher: new THREE.BoxGeometry(0.02, 0.025, 0.36),
    };
    function makeChair(scale = 1) {
      const g = new THREE.Group();
      const seat = new THREE.Mesh(chairGeo.seat, chairWoodMat);
      seat.position.y = 0.4325;
      seat.castShadow = true;
      seat.receiveShadow = true;
      g.add(seat);
      [[-0.185, -0.185], [0.185, -0.185], [-0.185, 0.185], [0.185, 0.185]].forEach(([lx, lz]) => {
        const leg = new THREE.Mesh(chairGeo.leg, chairLegMat);
        leg.position.set(lx, 0.22, lz);
        g.add(leg);
      });
      [-0.185, 0.185].forEach(lx => {
        const st = new THREE.Mesh(chairGeo.stretcher, chairLegMat);
        st.position.set(lx, 0.15, 0);
        g.add(st);
      });
      // backrest: the two back posts carry on above the seat, leaning back a little
      const back = new THREE.Group();
      back.position.set(0, 0.43, 0.185);
      back.rotation.x = 0.11;
      [-0.185, 0.185].forEach(lx => {
        const post = new THREE.Mesh(chairGeo.post, chairLegMat);
        post.position.x = lx;
        back.add(post);
      });
      const rail = new THREE.Mesh(chairGeo.rail, chairWoodMat);
      rail.position.set(0, 0.375, 0);
      rail.castShadow = true;
      back.add(rail);
      const slat = new THREE.Mesh(chairGeo.slat, chairWoodMat);
      slat.position.set(0, 0.2, 0);
      back.add(slat);
      g.add(back);
      g.scale.setScalar(scale);
      return g;
    }

    // ---- my chair — sized to go with my (larger) desk, centred under the camera so the
    // backrest is behind the visitor's head and the seat front is tucked under the desk ----
    const myChair = makeChair(1.33);
    myChair.position.set(0, 0, 0.8);
    scene.add(myChair);

    // ======================================================================
    // Classroom decorations
    // ======================================================================

    // ---- Bookshelf against the right wall, back corner ----
    const bookshelfGroup = new THREE.Group();
    bookshelfGroup.position.set(roomW/2 - 0.25, 0, -1.8);
    bookshelfGroup.rotation.y = -Math.PI / 2;
    bookshelfGroup.scale.set(1.3, 1.0, 1.0);
    scene.add(bookshelfGroup);
    const shelfMat = new THREE.MeshLambertMaterial({ map: woodTexture(0) });
    // side panels
    [-0.6, 0.6].forEach(x => {
      const side = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.0, 0.3), shelfMat);
      side.position.set(x, 1.0, 0);
      bookshelfGroup.add(side);
    });
    // back panel
    const shelfBack = new THREE.Mesh(new THREE.BoxGeometry(1.22, 2.0, 0.02), shelfMat);
    shelfBack.position.set(0, 1.0, -0.14);
    bookshelfGroup.add(shelfBack);
    // shelves
    const shelfYs = [0.02, 0.55, 1.05, 1.55, 1.98];
    shelfYs.forEach(y => {
      const s = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.03, 0.3), shelfMat);
      s.position.set(0, y, 0);
      bookshelfGroup.add(s);
    });
    // books on the shelves
    const bookColors = [0xb85450, 0x355070, 0x6d597a, 0xb56576, 0xe56b6f, 0xe8a87c, 0xc38d9e, 0x41b3a3, 0xd9bf77, 0x8d5524, 0x485696, 0xe7b10a];
    for (let sh = 0; sh < 4; sh++) {
      let x = -0.56;
      while (x < 0.55) {
        const w = 0.035 + Math.random() * 0.035;
        const h = 0.28 + Math.random() * 0.15;
        const tilt = Math.random() < 0.08 ? (Math.random() - 0.5) * 0.4 : 0;
        const b = new THREE.Mesh(
          new THREE.BoxGeometry(w, h, 0.22),
          new THREE.MeshLambertMaterial({ color: bookColors[Math.floor(Math.random() * bookColors.length)] })
        );
        b.position.set(x + w/2, shelfYs[sh] + 0.015 + h/2, 0);
        b.rotation.z = tilt;
        bookshelfGroup.add(b);
        x += w + 0.005;
      }
    }
    // a leaning stack on the top shelf
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.04, 0.16),
        new THREE.MeshLambertMaterial({ color: bookColors[(i * 3) % bookColors.length] })
      );
      b.position.set(0.3, 1.6 + 0.015 + 0.02 + i * 0.045, 0.02);
      b.rotation.y = 0.1 + i * 0.05;
      bookshelfGroup.add(b);
    }
    // one invisible pick volume over the shelves of books — the "favorite books" section.
    // It stops at the top board, so the globe standing on the bookcase stays its own target.
    const shelfPick = new THREE.Mesh(
      new THREE.BoxGeometry(1.24, 1.96, 0.32),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    shelfPick.position.set(0, 1.0, 0.01);
    shelfPick.userData.hit = 'bookshelf';
    shelfPick.userData.label = 'Favorite books';
    bookshelfGroup.add(shelfPick);
    interactive.push(shelfPick);

    // ---- Globe on top of the bookshelf ----
    const globeGroup = new THREE.Group();
    globeGroup.position.set(roomW/2 - 0.25, 2.02, -1.5);
    scene.add(globeGroup);
    // base
    const globeBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.15, 0.05, 20),
      new THREE.MeshLambertMaterial({ color: 0x3a2818 })
    );
    globeBase.position.set(0, 0.025, 0);
    globeGroup.add(globeBase);
    // arc
    const globeArc = new THREE.Mesh(
      new THREE.TorusGeometry(0.20, 0.010, 8, 24, Math.PI),
      new THREE.MeshLambertMaterial({ color: 0xd4a04a })
    );
    globeArc.position.set(0, 0.24, 0);
    globeArc.rotation.y = Math.PI / 2;
    globeGroup.add(globeArc);
    // sphere
    const globeTex = makeCanvasTexture(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#3b7ea8';
      ctx.fillRect(0, 0, w, h);
      // blob continents
      ctx.fillStyle = '#7aa35c';
      const blob = (cx, cy, rx, ry) => {
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      };
      blob(90, 110, 40, 55);   // africa/europe
      blob(130, 160, 30, 40);
      blob(240, 130, 60, 40);  // asia
      blob(290, 170, 25, 30);
      blob(380, 120, 40, 45);  // americas
      blob(390, 180, 20, 25);
      blob(430, 90, 25, 15);   // greenland
      blob(260, 210, 35, 18);  // australia
      // subtle lat/long lines
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 1;
      for (let y = 30; y < h; y += 40) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      for (let x = 40; x < w; x += 60) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
    });
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(0.19, 24, 18),
      new THREE.MeshLambertMaterial({ map: globeTex })
    );
    globe.position.set(0, 0.24, 0);
    globe.rotation.z = 0.24; // earth's tilt
    globeGroup.add(globe);
    globe.userData.hit = 'globe';
    globe.userData.label = 'Where I\'ve been';
    interactive.push(globe);

    // ---- Potted plant on the floor near the window ----
    function makePlant(x, z, scaleFactor = 1) {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.scale.setScalar(scaleFactor);
      // pot (lathe for a nicer silhouette)
      const potProfile = [
        new THREE.Vector2(0.0, 0.0),
        new THREE.Vector2(0.15, 0.0),
        new THREE.Vector2(0.17, 0.02),
        new THREE.Vector2(0.18, 0.08),
        new THREE.Vector2(0.2, 0.22),
        new THREE.Vector2(0.21, 0.26),
        new THREE.Vector2(0.19, 0.27),
      ];
      const pot = new THREE.Mesh(
        new THREE.LatheGeometry(potProfile, 20),
        new THREE.MeshLambertMaterial({ color: 0xa85b3d, side: THREE.DoubleSide })
      );
      g.add(pot);
      // soil
      const soil = new THREE.Mesh(
        new THREE.CircleGeometry(0.18, 20),
        new THREE.MeshLambertMaterial({ color: 0x3a2818 })
      );
      soil.rotation.x = -Math.PI / 2;
      soil.position.y = 0.26;
      g.add(soil);
      // leaves — a handful of green cones/ellipsoids
      const leafMat = new THREE.MeshLambertMaterial({ color: 0x5a8a3a });
      const leafMat2 = new THREE.MeshLambertMaterial({ color: 0x6ea050 });
      for (let i = 0; i < 11; i++) {
        const ang = (i / 11) * Math.PI * 2;
        const leaf = new THREE.Mesh(
          new THREE.ConeGeometry(0.05, 0.4 + Math.random() * 0.2, 6),
          i % 2 ? leafMat : leafMat2
        );
        leaf.position.set(Math.cos(ang) * 0.06, 0.5, Math.sin(ang) * 0.06);
        leaf.rotation.z = Math.cos(ang) * 0.6 + (Math.random() - 0.5) * 0.3;
        leaf.rotation.x = Math.sin(ang) * 0.6 + (Math.random() - 0.5) * 0.3;
        g.add(leaf);
      }
      // a few taller stalks
      for (let i = 0; i < 4; i++) {
        const ang = Math.random() * Math.PI * 2;
        const r = Math.random() * 0.08;
        const stalk = new THREE.Mesh(
          new THREE.ConeGeometry(0.03, 0.55 + Math.random() * 0.15, 6),
          leafMat
        );
        stalk.position.set(Math.cos(ang) * r, 0.6, Math.sin(ang) * r);
        stalk.rotation.z = (Math.random() - 0.5) * 0.2;
        stalk.rotation.x = (Math.random() - 0.5) * 0.2;
        g.add(stalk);
      }
      return g;
    }
    // Plants: window side (tall floor plants) + shelves + a small one on my desk
    scene.add(makePlant(-roomW/2 + 0.4, -2.6, 1.0));  // near window, front
    scene.add(makePlant(-roomW/2 + 0.4, 2.8, 0.85));  // near window, back
    scene.add(makePlant(-roomW/2 + 0.45, 0.3, 0.7));  // near window, middle (smaller)
    // Back-right corner floor plant (tucked into the corner, clear of the cubbies by the door)
    scene.add(makePlant(roomW/2 - 0.38, roomD/2 - 0.42, 0.9));
    // Tiny succulent on the bookshelf top (next to the globe)
    const shelfPlant = makePlant(0, 0, 0.55);
    shelfPlant.position.set(roomW/2 - 0.25, 2.02, -2.1);
    scene.add(shelfPlant);
    // Small hanging-ish plant on top of the left nameboard frame — removed (was floating mid-air)

    // ---- Backpack on the floor, slumped against my desk's chair ----
    const backpackGroup = new THREE.Group();
    backpackGroup.position.set(-0.8, 0, 0.3);
    backpackGroup.rotation.y = 0.4;
    scene.add(backpackGroup);
    const bagMat = new THREE.MeshLambertMaterial({ color: 0x355070 });
    const bagAccent = new THREE.MeshLambertMaterial({ color: 0x1f3348 });
    // main body (rounded-ish via multiple boxes)
    const bagBody = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.48, 0.22), bagMat);
    bagBody.position.set(0, 0.26, 0);
    bagBody.rotation.z = 0.06;
    backpackGroup.add(bagBody);
    // front pocket
    const bagPocket = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.05), bagAccent);
    bagPocket.position.set(0, 0.2, 0.135);
    bagPocket.rotation.z = 0.06;
    backpackGroup.add(bagPocket);
    // top handle
    const bagHandle = new THREE.Mesh(
      new THREE.TorusGeometry(0.05, 0.012, 6, 12, Math.PI),
      bagAccent
    );
    bagHandle.position.set(0, 0.52, 0);
    bagHandle.rotation.x = Math.PI / 2;
    backpackGroup.add(bagHandle);
    // straps
    [-0.12, 0.12].forEach(x => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.02), bagAccent);
      strap.position.set(x, 0.3, -0.12);
      strap.rotation.z = 0.06;
      backpackGroup.add(strap);
    });

    // helper to shade a hex color
    function shade(hex, amt) {
      const c = new THREE.Color(hex);
      c.offsetHSL(0, 0, amt);
      return `#${c.getHexString()}`;
    }

    // ---- School pennants on the front wall, left corner — pointing downward, clearly visible ----
    function makePennant(x, y, z, color, text, textColor, rotY = 0) {
      const g = new THREE.Group();
      g.position.set(x, y, z);
      g.rotation.y = rotY;
      // Canvas: full rectangle, text in upper half, tip implied by geometry
      const pennantTex = makeCanvasTexture(560, 320, (ctx, w, h) => {
        const grad = ctx.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, color);
        grad.addColorStop(1, shade(color, -0.18));
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        // felt noise
        ctx.fillStyle = 'rgba(0,0,0,0.05)';
        for (let i = 0; i < 900; i++) ctx.fillRect(Math.random()*w, Math.random()*h, 2, 1);
        // text — centered, readable
        ctx.fillStyle = textColor || '#fff8ea';
        ctx.font = 'bold 112px "Patrick Hand", cursive';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';
        ctx.fillText(text, w / 2, h * 0.38);
        // stitched border
        ctx.strokeStyle = (textColor === '#1a1510' ? 'rgba(0,0,0,0.25)' : 'rgba(255,248,234,0.45)');
        ctx.setLineDash([10, 7]);
        ctx.lineWidth = 3;
        ctx.strokeRect(14, 14, w - 28, h - 28);
        ctx.setLineDash([]);
      });
      // Downward-pointing triangle in X-Y plane, faces +Z toward viewer
      const flagShape = new THREE.Shape();
      flagShape.moveTo(-0.26, 0.0);   // top-left
      flagShape.lineTo( 0.26, 0.0);   // top-right
      flagShape.lineTo( 0.0, -0.62);  // tip pointing down
      flagShape.closePath();
      const pennantGeo = new THREE.ShapeGeometry(flagShape);
      // UV: u = (x+0.26)/0.52, v = 1 + y/0.62  (top edge = top of the canvas, tip = bottom)
      const uv = pennantGeo.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        const px = pennantGeo.attributes.position.getX(i);
        const py = pennantGeo.attributes.position.getY(i);
        uv.setXY(i, (px + 0.26) / 0.52, 1 + py / 0.62);
      }
      uv.needsUpdate = true;
      const pennant = new THREE.Mesh(
        pennantGeo,
        new THREE.MeshLambertMaterial({ map: pennantTex, side: THREE.DoubleSide })
      );
      g.add(pennant);
      // mounting strip at the top edge
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.54, 0.032, 0.025),
        new THREE.MeshLambertMaterial({ color: 0x3a2818 })
      );
      strip.position.set(0, 0.016, 0.0);
      g.add(strip);
      return g;
    }
    // Two pennants on the LEFT WALL, facing into the room (+X direction)
    // rotation.y = -π/2 makes the ShapeGeometry face +X (into room)
    scene.add(makePennant(-roomW/2 + 0.04, 2.85, 2.25, '#c41e3a', 'WISC', null, Math.PI/2));
    scene.add(makePennant(-roomW/2 + 0.04, 2.85, 2.95, '#1e3a6e', 'UW',   null, Math.PI/2));

    // ---- Poster on the right wall ----
    function makePoster(x, y, z, rotY, title, bgColor) {
      // cream paper with a colored heading — stays readable under every lighting preset
      const accentCss = `#${new THREE.Color(bgColor).getHexString()}`;
      const posterTex = makeCanvasTexture(512, 700, (ctx, w, h) => {
        ctx.fillStyle = '#f8f2df';
        ctx.fillRect(0, 0, w, h);
        // paper grain
        ctx.fillStyle = 'rgba(120,100,70,0.05)';
        for (let i = 0; i < 500; i++) ctx.fillRect(Math.random() * w, Math.random() * h, 2, 1);
        // colored border
        ctx.strokeStyle = accentCss;
        ctx.lineWidth = 10;
        ctx.strokeRect(14, 14, w - 28, h - 28);
        // big title in the accent color
        ctx.fillStyle = accentCss;
        ctx.font = 'bold 84px "Patrick Hand", cursive';
        ctx.textBaseline = 'top';
        ctx.textAlign = 'center';
        const words = title.split(' ');
        let yy = 78;
        words.forEach(wd => { ctx.fillText(wd, w / 2, yy); yy += 92; });
        // divider
        ctx.strokeStyle = accentCss;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(88, yy + 18);
        ctx.lineTo(w - 88, yy + 22);
        ctx.stroke();
        // subtitle in ink
        ctx.fillStyle = 'rgba(26,21,16,0.65)';
        ctx.font = 'italic 44px "Caveat", cursive';
        ctx.fillText('— classroom rules —', w / 2, yy + 44);
        // little star doodles at the bottom
        ctx.fillStyle = accentCss;
        ctx.font = '52px "Patrick Hand", cursive';
        ctx.fillText('★  ★  ★', w / 2, h - 110);
        ctx.textAlign = 'left';
        // corner tape strips
        ctx.save();
        ctx.fillStyle = 'rgba(220,200,140,0.8)';
        ctx.translate(40, 30); ctx.rotate(-0.3);
        ctx.fillRect(-30, -10, 80, 22);
        ctx.restore();
        ctx.save();
        ctx.fillStyle = 'rgba(220,200,140,0.8)';
        ctx.translate(w - 40, 30); ctx.rotate(0.3);
        ctx.fillRect(-50, -10, 80, 22);
        ctx.restore();
      });
      const poster = new THREE.Mesh(
        new THREE.PlaneGeometry(0.7, 1.0),
        new THREE.MeshLambertMaterial({ map: posterTex })
      );
      poster.position.set(x, y, z);
      poster.rotation.y = rotY;
      scene.add(poster);
    }
    makePoster(roomW/2 - 0.02, 2.1, 0.2, -Math.PI/2, 'Be Curious Ask Often', 0x2f5d8f);
    makePoster(roomW/2 - 0.02, 2.1, 1.6, -Math.PI/2, 'Show Your Work', 0xc2583a);

    // ---- Calendar on right wall ----
    const _calNow = new Date();
    const _calYear = _calNow.getFullYear();
    const _calMonth = _calNow.getMonth(); // 0-indexed
    const _calToday = _calNow.getDate();
    const _calMonthName = ['January','February','March','April','May','June',
      'July','August','September','October','November','December'][_calMonth];
    const _calDaysInMonth = new Date(_calYear, _calMonth + 1, 0).getDate();
    const _calStartDow = new Date(_calYear, _calMonth, 1).getDay(); // 0=Sun
    const calTex = makeCanvasTexture(512, 640, (ctx, w, h) => {
      ctx.fillStyle = '#fffdf5';
      ctx.fillRect(0, 0, w, h);
      // header
      ctx.fillStyle = '#c0392b';
      ctx.fillRect(0, 0, w, 106);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 58px "Patrick Hand", cursive';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${_calMonthName} ${_calYear}`, w/2, 53);
      // day headers
      const days = ['S','M','T','W','T','F','S'];
      ctx.fillStyle = 'rgba(26,21,16,0.5)';
      ctx.font = '30px "JetBrains Mono", monospace';
      ctx.textBaseline = 'top';
      days.forEach((d, i) => ctx.fillText(d, 28 + i * 66, 116));
      // numbers
      let day = 1;
      for (let row = 0; row < 6; row++) {
        for (let col = 0; col < 7; col++) {
          const pos = row * 7 + col;
          if (pos < _calStartDow || day > _calDaysInMonth) continue;
          const cx = 28 + col * 66, cy = 160 + row * 76;
          if (day === _calToday) {
            ctx.fillStyle = '#c0392b';
            ctx.beginPath(); ctx.arc(cx + 14, cy + 18, 24, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#fff';
          } else { ctx.fillStyle = col === 0 || col === 6 ? 'rgba(192,57,43,0.55)' : '#1a1510'; }
          ctx.font = (day === _calToday ? 'bold ' : '') + '34px "Patrick Hand", cursive';
          ctx.textAlign = 'left';
          ctx.fillText(day, cx, cy);
          // x through past days
          if (day < _calToday && col !== 0 && col !== 6) {
            ctx.strokeStyle = 'rgba(192,57,43,0.35)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(cx+2, cy+2); ctx.lineTo(cx+26, cy+26);
            ctx.moveTo(cx+26, cy+2); ctx.lineTo(cx+2, cy+26);
            ctx.stroke();
          }
          day++;
        }
      }
      ctx.textAlign = 'left';
      // outer border
      ctx.strokeStyle = 'rgba(26,21,16,0.15)';
      ctx.lineWidth = 3;
      ctx.strokeRect(2, 2, w-4, h-4);
    });
    const calMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.52, 0.65),
      new THREE.MeshLambertMaterial({ map: calTex })
    );
    calMesh.position.set(roomW/2 - 0.02, 2.35, -0.5);
    calMesh.rotation.y = -Math.PI/2;
    scene.add(calMesh);
    // thin clip/frame at top
    const calClip = new THREE.Mesh(
      new THREE.BoxGeometry(0.03, 0.08, 0.54),
      new THREE.MeshLambertMaterial({ color: 0x888888 })
    );
    calClip.position.set(roomW/2 - 0.04, 2.695, -0.5);
    scene.add(calClip);

    // ---- Alphabet banner above the whiteboard (sized to fit the whiteboard, safely below ceiling) ----
    const bannerTex = makeCanvasTexture(2048, 180, (ctx, w, h) => {
      // string — a thin line across the top so the cards look like they hang
      ctx.fillStyle = 'rgba(0,0,0,0)';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(60, 35, 15, 0.7)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.lineTo(w, 14);
      ctx.stroke();
      const letters = 'A B C D E F G H I J K L M N O P Q R S T U V W X Y Z'.split(' ');
      const cellW = w / letters.length;
      const cardPad = 6;
      letters.forEach((L, i) => {
        const bgs = ['#e9a15f', '#6ba3a5', '#c26b5a', '#7b9b5a', '#b98cc2', '#e8c15a'];
        const cx = i * cellW + cellW / 2;
        const tilt = ((i % 2) ? 1 : -1) * 0.05;
        ctx.save();
        ctx.translate(cx, h / 2 + 6);
        ctx.rotate(tilt);
        // little triangle-tab at top connecting to string
        ctx.fillStyle = bgs[i % bgs.length];
        ctx.beginPath();
        ctx.moveTo(-cellW/2 + cardPad, -h/2 + 14);
        ctx.lineTo( cellW/2 - cardPad, -h/2 + 14);
        ctx.lineTo( cellW/2 - cardPad,  h/2 - 14);
        ctx.lineTo(-cellW/2 + cardPad,  h/2 - 14);
        ctx.closePath();
        ctx.fill();
        // letter
        ctx.fillStyle = '#fff8ea';
        ctx.font = 'bold 86px "Patrick Hand", cursive';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';
        ctx.fillText(L, 0, 0);
        ctx.restore();
      });
      ctx.textAlign = 'left';
    });
    // Whiteboard frame spans 4.8m; match its width exactly so the banner doesn't spill.
    // Ceiling is at y=3.5; keep entire banner (height 0.28) safely under it.
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(4.6, 0.28),
      new THREE.MeshLambertMaterial({ map: bannerTex, transparent: true, alphaTest: 0.02 })
    );
    // hang in FRONT of the whiteboard frame (frame face is at z≈-3.89) or it is hidden behind it
    banner.position.set(0, 3.34, -roomD/2 + 0.21);
    scene.add(banner);

    // ---- windows on the left wall — two views of ONE sky: only the first
    // window contains the sun/moon, the second shows the rest of the campus ----
    const windowTexes = [];
    const mullionMat = new THREE.MeshLambertMaterial({ map: woodTexture(0) });
    const slatMat = new THREE.MeshLambertMaterial({ color: 0xe8e2d0, side: THREE.DoubleSide });
    const cordMat = new THREE.MeshLambertMaterial({ color: 0xd0c4a8 });

    let windowGlass = null;
    function buildWindow(zc, variant) {
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 1.8, 2.2),
        new THREE.MeshLambertMaterial({ map: woodTexture(0) })
      );
      frame.position.set(-roomW/2 + 0.05, 1.9, zc);
      scene.add(frame);

      const tex = makeCanvasTexture(512, 512, (ctx, w, h) => {
        drawWindowScene(ctx, w, h, 'afternoon', variant);
      });
      windowTexes.push({ tex, variant });
      const glass = new THREE.Mesh(
        new THREE.PlaneGeometry(2.0, 1.6),
        new THREE.MeshBasicMaterial({ map: tex })
      );
      glass.position.set(-roomW/2 + 0.12, 1.9, zc);
      glass.rotation.y = Math.PI/2;
      glass.userData.hit = 'window';
      glass.userData.label = 'Out the window';
      glass.userData.isWindow = true;
      scene.add(glass);
      interactive.push(glass);
      if (!windowGlass) windowGlass = glass;

      // mullions (cross)
      const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.6, 0.04), mullionMat);
      mullionV.position.set(-roomW/2 + 0.1, 1.9, zc);
      scene.add(mullionV);
      const mullionH = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 2.0), mullionMat);
      mullionH.position.set(-roomW/2 + 0.1, 1.9, zc);
      scene.add(mullionH);

      // venetian blinds — pulled most of the way up so the view stays visible
      for (let i = 0; i < 6; i++) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.065, 2.0), slatMat);
        slat.position.set(-roomW/2 + 0.22, 2.62 - i * 0.052, zc);
        slat.rotation.z = 1.05;
        scene.add(slat);
      }
      // headrail box at the top
      const headrail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 2.06), mullionMat);
      headrail.position.set(-roomW/2 + 0.18, 2.74, zc);
      scene.add(headrail);
      // pull cords (short, since blinds are raised)
      [-0.82, 0.82].forEach(oz => {
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.55, 5), cordMat);
        cord.position.set(-roomW/2 + 0.22, 2.4, zc + oz);
        scene.add(cord);
      });
      // sill
      const sill = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 2.3), mullionMat);
      sill.position.set(-roomW/2 + 0.08, 0.98, zc);
      scene.add(sill);
    }
    buildWindow(-2.0, 0);
    buildWindow(0.6, 1);
    const windowTex = windowTexes[0].tex;

    // ---- ---- clock on front wall, visible when looking at the boards ----
    const clockGroup = new THREE.Group();
    clockGroup.position.set(3.8, 3.1, -roomD/2 + 0.05);
    clockGroup.rotation.y = 0;

    const clockFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.3, 32),
      new THREE.MeshLambertMaterial({ color: 0xf8f4e8 })
    );
    clockGroup.add(clockFace);
    const clockRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.3, 0.02, 8, 32),
      new THREE.MeshLambertMaterial({ color: 0x1a1510 })
    );
    clockGroup.add(clockRim);
    // tick marks
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const tick = new THREE.Mesh(
        new THREE.BoxGeometry(0.01, 0.03, 0.002),
        new THREE.MeshLambertMaterial({ color: 0x1a1510 })
      );
      tick.position.set(Math.sin(a) * 0.26, Math.cos(a) * 0.26, 0.001);
      tick.rotation.z = -a;
      clockGroup.add(tick);
    }
    // hands
    const hourHand = new THREE.Mesh(
      new THREE.BoxGeometry(0.012, 0.14, 0.004),
      new THREE.MeshLambertMaterial({ color: 0x1a1510 })
    );
    const minHand = new THREE.Mesh(
      new THREE.BoxGeometry(0.008, 0.2, 0.004),
      new THREE.MeshLambertMaterial({ color: 0x1a1510 })
    );
    const secHand = new THREE.Mesh(
      new THREE.BoxGeometry(0.004, 0.22, 0.004),
      new THREE.MeshLambertMaterial({ color: 0xc0392b })
    );
    // pivot at center — use groups so we can rotate
    const hourPivot = new THREE.Group(); hourPivot.add(hourHand); hourHand.position.y = 0.06;
    const minPivot = new THREE.Group(); minPivot.add(minHand); minHand.position.y = 0.09;
    const secPivot = new THREE.Group(); secPivot.add(secHand); secHand.position.y = 0.1;
    hourPivot.position.z = 0.005;
    minPivot.position.z = 0.007;
    secPivot.position.z = 0.009;
    clockGroup.add(hourPivot, minPivot, secPivot);
    clockFace.userData.hit = 'clock';
    clockFace.userData.label = 'The clock';
    interactive.push(clockFace);
    scene.add(clockGroup);

    // ---- ceiling fluorescent fixtures — symmetric 2×3 grid, warm panels in metal trims ----
    const fixtureTrimMat = new THREE.MeshLambertMaterial({ color: 0xc9c4b2 });
    const fixturePanelMat = new THREE.MeshBasicMaterial({ color: 0xfff6dc });
    const pointLights = [];
    const fixtureSpots = [[-2.5, -1.7], [0, -1.7], [2.5, -1.7], [-2.5, 1.3], [0, 1.3], [2.5, 1.3]];
    fixtureSpots.forEach(([fx, fz], i) => {
      const trim = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.05, 0.42), fixtureTrimMat);
      trim.position.set(fx, roomH - 0.035, fz);
      scene.add(trim);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.045, 0.3), fixturePanelMat);
      panel.position.set(fx, roomH - 0.04, fz);
      scene.add(panel);
      // soft additive halo just below each panel
      const halo = new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 0.6),
        new THREE.MeshBasicMaterial({
          color: 0xfff0c8, transparent: true, opacity: 0.10,
          blending: THREE.AdditiveBlending, depthWrite: false,
        })
      );
      halo.rotation.x = Math.PI / 2;
      halo.position.set(fx, roomH - 0.09, fz);
      scene.add(halo);
      // real lights only on front row + back-center (keeps light where the viewer looks)
      if (i < 3 || i === 4) {
        const pl = new THREE.PointLight(0xfff8e8, i < 3 ? 0.5 : 0.35, 7, 2);
        pl.position.set(fx, roomH - 0.15, fz);
        scene.add(pl);
        pointLights.push(pl);
      }
    });

    // ---- extra desks to either side to make it feel like a classroom ----
    const otherDeskTopMat = new THREE.MeshLambertMaterial({ map: woodTexture(1) });
    const otherDeskTopGeo = new THREE.BoxGeometry(1.2, 0.06, 0.6);
    const otherDeskLegGeo = new THREE.BoxGeometry(0.04, 0.75, 0.04);
    // chair = [dx, dz, turn] relative to the desk: dz 0.43 is tucked in (seat front under the top)
    function otherDesk(x, z, chair) {
      const g = new THREE.Group();
      const top = new THREE.Mesh(otherDeskTopGeo, otherDeskTopMat);
      top.position.y = 0.78;
      top.castShadow = true;
      top.receiveShadow = true;
      g.add(top);
      [[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.25], [0.55, 0.25]].forEach(([lx, lz]) => {
        const l = new THREE.Mesh(otherDeskLegGeo, chairLegMat);
        l.position.set(lx, 0.375, lz);
        g.add(l);
      });
      const c = makeChair();
      c.position.set(chair[0], 0, chair[1]);
      c.rotation.y = chair[2];
      g.add(c);
      g.position.set(x, 0, z);
      return g;
    }
    // small props for the other desks: a short pile of books, a cup of pencils
    function bookPile(colors) {
      const g = new THREE.Group();
      let y = 0;
      colors.forEach((col, i) => {
        const h = 0.03 + (i % 2) * 0.012;
        const b = new THREE.Mesh(
          new THREE.BoxGeometry(0.24 - i * 0.02, h, 0.17 - i * 0.012),
          new THREE.MeshLambertMaterial({ color: col })
        );
        b.position.y = y + h / 2;
        b.rotation.y = (i - 1) * 0.16;
        b.castShadow = true;
        g.add(b);
        y += h;
      });
      return g;
    }
    function pencilCup(cupColor) {
      const g = new THREE.Group();
      const cup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.036, 0.031, 0.095, 14),
        new THREE.MeshLambertMaterial({ color: cupColor })
      );
      cup.position.y = 0.0475;
      cup.castShadow = true;
      g.add(cup);
      [0xe7b10a, 0xc0392b, 0x355070, 0x41b3a3].forEach((col, i) => {
        const p = new THREE.Mesh(
          new THREE.CylinderGeometry(0.0055, 0.0055, 0.15, 6),
          new THREE.MeshLambertMaterial({ color: col })
        );
        const a = i * 1.7;
        p.position.set(Math.cos(a) * 0.012, 0.105, Math.sin(a) * 0.012);
        p.rotation.set(Math.sin(a) * 0.16, 0, -Math.cos(a) * 0.16);
        g.add(p);
      });
      return g;
    }
    // other student desks — one beside mine and one row behind, leaving the front clear.
    // (The spot to my left is the side-projects desk, so the back-left desk sits clear of it.)
    // Chairs: mostly tucked in, one left pulled out and turned as if someone just got up.
    [[2.4, 0.0, [0, 0.43, 0]],
     [-2.7, 1.9, [-0.04, 0.47, -0.2]],
     [2.4, 1.6, [0.12, 0.68, 0.55]],
     [0, 2.4, [0.03, 0.45, 0.07]]].forEach(([x, z, chair], i) => {
      const d = otherDesk(x, z, chair);
      // leave a sheet of loose paper on a few desks
      if (i !== 0 && i !== 3) {
        const sheet = new THREE.Mesh(
          new THREE.BoxGeometry(0.24, 0.002, 0.3),
          new THREE.MeshLambertMaterial({ color: 0xfaf6e8 })
        );
        sheet.position.set(0.15 - (i % 2) * 0.3, 0.812, 0.05);
        sheet.rotation.y = (i * 0.7) % 1 - 0.4;
        d.add(sheet);
      }
      // a pile of books and a pencil cup on the desk behind mine; a pencil cup back-left
      if (i === 3) {
        const pile = bookPile([0x355070, 0xb85450, 0xd9bf77]);
        pile.position.set(-0.3, 0.81, -0.06);
        pile.rotation.y = 0.25;
        d.add(pile);
        const cup = pencilCup(0x6d597a);
        cup.position.set(0.38, 0.81, -0.14);
        d.add(cup);
      }
      if (i === 1) {
        const cup = pencilCup(0x41b3a3);
        cup.position.set(-0.4, 0.81, -0.12);
        d.add(cup);
      }
      scene.add(d);
    });

    // ---- side-projects desk right beside my seat, on the left: the AI rabbit + the RPS robot ----
    // Built in sidedesk.js. Turned a quarter-turn so its front edge faces the seat; a small gap
    // separates it from my desk (whose left edge is at x ≈ -0.95). If this placement changes,
    // update VISITOR in sidedesk.js (the seat in the desk's local frame).
    let sideDesk = null;
    if (window.SideDesk) {
      sideDesk = window.SideDesk.build({ woodMap: woodTexture(1), accentHex: opts.accentHex });
      sideDesk.group.position.set(-1.4, 0, 0.55);
      sideDesk.group.rotation.y = Math.PI / 2;
      scene.add(sideDesk.group);
      sideDesk.interactive.forEach(o => interactive.push(o));
    }

    // ---- Starling, the bird from the Tutor Moves Library logo (starling.js) ----
    // It stays perched on the top edge of the laptop lid, looking around. A perch is where its
    // feet go; yaw is the way it faces. (Give it more perches and it flies between them — see
    // starling.js — but it is kept at home on purpose.)
    let starling = null;
    if (window.Starling) {
      laptopScreenGroup.updateWorldMatrix(true, false);
      const lidTop = new THREE.Vector3(0.155, lidHeight, -0.006).applyMatrix4(laptopScreenGroup.matrixWorld);
      starling = window.Starling.build({
        sparkle: '#fff3c9',                 // pale sparkles: teal ones are lost against the chalkboard
        perches: [
          { x: lidTop.x, y: lidTop.y, z: lidTop.z, yaw: 0.08, home: true },       // the laptop lid, facing my seat
        ],
      });
      scene.add(starling.group);
      starling.interactive.forEach(o => interactive.push(o));
    }

    // ---- paper airplane resting on the right neighbor's desk ----
    const planeMat = new THREE.MeshLambertMaterial({ color: 0xfbf8ec, side: THREE.DoubleSide });
    const paperPlane = new THREE.Group();
    [[1, 0], [-1, 0]].forEach(([sx]) => {
      const wingGeo = new THREE.BufferGeometry();
      wingGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
        0, 0.0, -0.13,
        sx * 0.085, 0.028, 0.11,
        0, 0.058, 0.11,
      ]), 3));
      wingGeo.computeVertexNormals();
      paperPlane.add(new THREE.Mesh(wingGeo, planeMat));
    });
    paperPlane.position.set(2.25, 0.812, -0.05);
    paperPlane.rotation.y = 2.4;
    scene.add(paperPlane);

    // every so often the plane takes off, glides across the room, and misses
    // the trash can — landing next to the other failed shots.
    // The route climbs off the neighbour's desk, crosses in front of the visitor (well ahead of
    // my desk, above head height), and comes down over the open floor in front of the boards —
    // clear of the teacher's desk (x < -2.5) — to stop on the floor just short of the can.
    const planeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(2.25, 0.85, -0.05),
      new THREE.Vector3(1.5, 1.55, -0.85),
      new THREE.Vector3(0.1, 2.05, -1.7),
      new THREE.Vector3(-1.1, 1.75, -2.35),
      new THREE.Vector3(-1.72, 0.9, -2.78),
      new THREE.Vector3(-1.98, 0.05, -2.98),
    ]);
    const planeHome = { pos: paperPlane.position.clone(), rotY: paperPlane.rotation.y };
    const planeFlight = { active: false, start: 0, next: 0, landed: false, landedAt: 0 };
    const _planeLook = new THREE.Vector3();

    // ---- solar-system mobile, spinning slowly over the desks ----
    const mobileGroup = new THREE.Group();
    mobileGroup.position.set(3.2, roomH, 0.4);
    scene.add(mobileGroup);
    const mobileCordMat = new THREE.MeshLambertMaterial({ color: 0xd0c4a8 });
    const mString = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.42, 5), mobileCordMat);
    mString.position.y = -0.21;
    mobileGroup.add(mString);
    const mSpin = new THREE.Group();
    mSpin.position.y = -0.42;
    mobileGroup.add(mSpin);
    const mHoop = new THREE.Mesh(
      new THREE.TorusGeometry(0.34, 0.008, 6, 28),
      new THREE.MeshLambertMaterial({ color: 0x8a6a3a })
    );
    mHoop.rotation.x = Math.PI / 2;
    mSpin.add(mHoop);
    // the sun hangs at the center
    const mSunString = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.1, 4), mobileCordMat);
    mSunString.position.y = -0.05;
    mSpin.add(mSunString);
    const mSun = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 12, 10),
      new THREE.MeshBasicMaterial({ color: 0xf0c040 })
    );
    mSun.position.y = -0.13;
    mSpin.add(mSun);
    const mPlanets = [
      { ang: 0.0, size: 0.016, color: 0x9a8a7a, drop: 0.10 },
      { ang: 1.05, size: 0.024, color: 0xd8a860, drop: 0.22 },
      { ang: 2.09, size: 0.026, color: 0x4a78b8, drop: 0.15 },
      { ang: 3.14, size: 0.020, color: 0xc05a3a, drop: 0.27 },
      { ang: 4.19, size: 0.042, color: 0xc89858, drop: 0.12 },
      { ang: 5.24, size: 0.036, color: 0xd8c088, drop: 0.24, ring: true },
    ];
    mPlanets.forEach(pl => {
      const px = Math.cos(pl.ang) * 0.34, pz = Math.sin(pl.ang) * 0.34;
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, pl.drop, 4), mobileCordMat);
      str.position.set(px, -pl.drop / 2, pz);
      mSpin.add(str);
      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(pl.size, 10, 8),
        new THREE.MeshLambertMaterial({ color: pl.color })
      );
      ball.position.set(px, -pl.drop - pl.size * 0.6, pz);
      mSpin.add(ball);
      if (pl.ring) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(pl.size * 1.6, 0.004, 4, 18),
          new THREE.MeshLambertMaterial({ color: 0xb8a070 })
        );
        ring.rotation.x = Math.PI / 2 - 0.3;
        ring.position.copy(ball.position);
        mSpin.add(ring);
      }
    });

    // ======================================================================
    // The back of the room: the door, and the things a classroom keeps around it.
    // All of it is scenery — none of it is added to `interactive`.
    // ======================================================================

    // ---- classroom door on the back wall, standing ajar (the entrance walk starts here) ----
    const doorGroup = new THREE.Group();
    doorGroup.position.set(DOOR.x, 0, roomD / 2);
    scene.add(doorGroup);
    const doorTrimMat = new THREE.MeshLambertMaterial({ color: 0x5c3a1c });
    const doorMetalMat = new THREE.MeshStandardMaterial({ color: 0xbdb39a, roughness: 0.45, metalness: 0.15 });
    // frame: two jambs and a head, as deep as the wall is thick, plus a metal threshold
    const doorFrameD = 0.16;
    [-1, 1].forEach(s => {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(DOOR.jamb, DOOR.h + DOOR.jamb, doorFrameD), doorTrimMat);
      jamb.position.set(s * (DOOR.w + DOOR.jamb) / 2, (DOOR.h + DOOR.jamb) / 2, 0);
      doorGroup.add(jamb);
    });
    const doorHead = new THREE.Mesh(new THREE.BoxGeometry(DOOR.w, DOOR.jamb, doorFrameD), doorTrimMat);
    doorHead.position.set(0, DOOR.h + DOOR.jamb / 2, 0);
    doorGroup.add(doorHead);
    const doorSill = new THREE.Mesh(new THREE.BoxGeometry(DOOR.w, 0.012, doorFrameD), doorMetalMat);
    doorSill.position.y = 0.006;
    doorGroup.add(doorSill);

    // the leaf hangs on the corner-side jamb and swings into the room; from the seat you see
    // the open gap on the near side. Leaf-local: hinge edge at x = 0, the leaf runs to -x,
    // -z is the face toward the room.
    const leafW = DOOR.w - 0.016, leafH = DOOR.h - 0.02, leafT = 0.045;
    const doorHinge = new THREE.Group();
    doorHinge.position.set(DOOR.w / 2 - 0.006, 0.01, -0.035);
    doorHinge.rotation.y = -0.45;
    doorGroup.add(doorHinge);
    // narrow window near the latch edge, cut out of the leaf
    const lite = { x0: -leafW + 0.12, x1: -leafW + 0.31, y0: 1.18, y1: 1.84 };
    const leafShape = new THREE.Shape();
    leafShape.moveTo(-leafW, 0);
    leafShape.lineTo(0, 0);
    leafShape.lineTo(0, leafH);
    leafShape.lineTo(-leafW, leafH);
    leafShape.closePath();
    const liteHole = new THREE.Path();
    liteHole.moveTo(lite.x0, lite.y0);
    liteHole.lineTo(lite.x0, lite.y1);
    liteHole.lineTo(lite.x1, lite.y1);
    liteHole.lineTo(lite.x1, lite.y0);
    liteHole.closePath();
    leafShape.holes.push(liteHole);
    const leafGeo = new THREE.ExtrudeGeometry(leafShape, { depth: leafT, bevelEnabled: false });
    leafGeo.translate(0, 0, -leafT / 2);
    {
      // lay the wood texture so its grain runs up the door
      const p = leafGeo.attributes.position, uv = leafGeo.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getY(i) / leafH, (p.getX(i) + leafW) / leafW);
    }
    const doorLeaf = new THREE.Mesh(leafGeo, new THREE.MeshLambertMaterial({ map: woodTexture(1) }));
    doorHinge.add(doorLeaf);
    const liteCX = (lite.x0 + lite.x1) / 2, liteCY = (lite.y0 + lite.y1) / 2;
    const liteW = lite.x1 - lite.x0, liteH = lite.y1 - lite.y0;
    const doorGlass = new THREE.Mesh(
      new THREE.BoxGeometry(liteW, liteH, 0.006),
      new THREE.MeshLambertMaterial({ color: 0xcfe8f0, transparent: true, opacity: 0.28, depthWrite: false })
    );
    doorGlass.position.set(liteCX, liteCY, 0);
    doorHinge.add(doorGlass);
    // bead around the glass (room face)
    [[liteCX, lite.y0, liteW + 0.036, 0.018], [liteCX, lite.y1, liteW + 0.036, 0.018],
     [lite.x0, liteCY, 0.018, liteH + 0.036], [lite.x1, liteCY, 0.018, liteH + 0.036]].forEach(([bx, by, bw, bh]) => {
      const bead = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.008), doorTrimMat);
      bead.position.set(bx, by, -leafT / 2 - 0.003);
      doorHinge.add(bead);
    });
    // kick plate along the bottom of the room face
    const kickPlate = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.06, 0.24, 0.004), doorMetalMat);
    kickPlate.position.set(-leafW / 2, 0.15, -leafT / 2 - 0.002);
    doorHinge.add(kickPlate);
    // lever handle on both faces
    [-1, 1].forEach(s => {
      const hx = -leafW + 0.065, hy = 1.0;
      const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.012, 14), doorMetalMat);
      rose.rotation.x = Math.PI / 2;
      rose.position.set(hx, hy, s * (leafT / 2 + 0.006));
      doorHinge.add(rose);
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.045, 8), doorMetalMat);
      neck.rotation.x = Math.PI / 2;
      neck.position.set(hx, hy, s * (leafT / 2 + 0.03));
      doorHinge.add(neck);
      const lever = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.02, 0.016), doorMetalMat);
      lever.position.set(hx + 0.05, hy, s * (leafT / 2 + 0.052));
      doorHinge.add(lever);
    });
    // three hinge knuckles
    [0.24, 1.03, 1.82].forEach(hy => {
      const knuckle = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.1, 8), doorMetalMat);
      knuckle.position.set(0.004, hy, -leafT / 2 - 0.004);
      doorHinge.add(knuckle);
    });

    // a glimpse of the hallway through the gap and the door's window: plain walls, a grey floor,
    // and a row of lockers along the far side
    const hallShell = new THREE.Mesh(
      new THREE.BoxGeometry(4.0, 2.9, 1.7),
      new THREE.MeshLambertMaterial({ color: 0xd6cfb2, side: THREE.BackSide })
    );
    hallShell.position.set(DOOR.x + 0.5, 1.45, roomD / 2 + 0.852);
    scene.add(hallShell);
    const hallFloor = new THREE.Mesh(
      new THREE.PlaneGeometry(4.0, 1.7),
      new THREE.MeshLambertMaterial({ color: 0x9c9a8a })
    );
    hallFloor.rotation.x = -Math.PI / 2;
    hallFloor.position.set(DOOR.x + 0.5, 0.003, roomD / 2 + 0.852);
    scene.add(hallFloor);
    const lockerTex = makeCanvasTexture(512, 256, (ctx, w, h) => {
      const n = 8, lw = w / n;
      for (let i = 0; i < n; i++) {
        ctx.fillStyle = i % 2 ? '#5d8791' : '#668f99';
        ctx.fillRect(i * lw, 0, lw, h);
        ctx.strokeStyle = 'rgba(20,40,48,0.55)';
        ctx.lineWidth = 3;
        ctx.strokeRect(i * lw + 1.5, 1.5, lw - 3, h - 3);
        ctx.fillStyle = 'rgba(20,40,48,0.45)';             // vent slots
        for (let v = 0; v < 4; v++) ctx.fillRect(i * lw + lw * 0.25, 22 + v * 10, lw * 0.5, 4);
        ctx.fillStyle = '#d8d2c0';                         // handle
        ctx.fillRect(i * lw + lw * 0.74, h * 0.5, lw * 0.1, 26);
      }
    });
    const lockerSideMat = new THREE.MeshLambertMaterial({ color: 0x4f7882 });
    const lockers = new THREE.Mesh(
      new THREE.BoxGeometry(2.8, 1.85, 0.3),
      [lockerSideMat, lockerSideMat, lockerSideMat, lockerSideMat, lockerSideMat,
       new THREE.MeshLambertMaterial({ map: lockerTex })]   // -z = the face toward the classroom
    );
    lockers.position.set(DOOR.x + 0.55, 0.925, roomD / 2 + 1.7 - 0.15);
    scene.add(lockers);

    // ---- EXIT sign over the door — self-lit, so it glows in every lighting preset ----
    const exitTex = makeCanvasTexture(256, 112, (ctx, w, h) => {
      ctx.fillStyle = '#b3261e';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#fff4e2';
      ctx.lineWidth = 5;
      ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#fff4e2';
      ctx.font = 'bold 76px Arial, Helvetica, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('EXIT', w / 2, h / 2 + 5);
      ctx.textAlign = 'left';
    });
    const exitCaseMat = new THREE.MeshLambertMaterial({ color: 0xd9d4c4 });
    const exitSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.19, 0.06),
      [exitCaseMat, exitCaseMat, exitCaseMat, exitCaseMat, exitCaseMat, new THREE.MeshBasicMaterial({ map: exitTex, toneMapped: false })]
    );
    exitSign.position.set(0, DOOR.h + DOOR.jamb + 0.17, -0.031);
    doorGroup.add(exitSign);

    // ---- light switch on the latch side of the door ----
    const switchPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.075, 0.115, 0.012),
      new THREE.MeshLambertMaterial({ color: 0xf2ecd8 })
    );
    switchPlate.position.set(-(DOOR.w / 2 + DOOR.jamb + 0.2), 1.22, -0.006);
    doorGroup.add(switchPlate);
    const switchToggle = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, 0.034, 0.02),
      new THREE.MeshLambertMaterial({ color: 0xd8d0b8 })
    );
    switchToggle.position.set(switchPlate.position.x, 1.228, -0.018);
    switchToggle.rotation.x = 0.5;
    doorGroup.add(switchToggle);

    // ---- coat pegs and a cubby bench beside the door ----
    // (wallZ = the back wall; everything on it faces -z, into the room)
    const wallZ = roomD / 2;
    const cubbyX = 3.02;
    const pegRail = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.09, 0.024), shelfMat);
    pegRail.position.set(cubbyX, 1.56, wallZ - 0.012);
    scene.add(pegRail);
    const pegGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.085, 8);
    pegGeo.rotateX(Math.PI / 2);
    const pegXs = [-0.4, -0.2, 0, 0.2, 0.4].map(o => cubbyX + o);
    pegXs.forEach(px => {
      const peg = new THREE.Mesh(pegGeo, chairLegMat);
      peg.position.set(px, 1.565, wallZ - 0.06);
      peg.rotation.x = -0.25;   // tip a little upward
      scene.add(peg);
    });
    // a jacket on one peg: tapered body, two sleeves, a hood
    const jacket = new THREE.Group();
    jacket.position.set(pegXs[1], 1.56, wallZ - 0.085);
    scene.add(jacket);
    const jacketMat = new THREE.MeshLambertMaterial({ color: 0xd9a441, flatShading: true });
    const jacketDarkMat = new THREE.MeshLambertMaterial({ color: 0xa87a2a, flatShading: true });
    const jacketBody = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.19, 0.56, 8), jacketMat);
    jacketBody.scale.z = 0.34;
    jacketBody.position.y = -0.33;
    jacket.add(jacketBody);
    const jacketHem = new THREE.Mesh(new THREE.CylinderGeometry(0.192, 0.192, 0.05, 8), jacketDarkMat);
    jacketHem.scale.z = 0.35;
    jacketHem.position.y = -0.6;
    jacket.add(jacketHem);
    [-1, 1].forEach(s => {
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.05, 0.5, 6), jacketMat);
      sleeve.scale.z = 0.75;
      sleeve.position.set(s * 0.19, -0.34, 0);
      sleeve.rotation.z = s * 0.1;
      jacket.add(sleeve);
    });
    const jacketHood = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), jacketDarkMat);
    jacketHood.scale.set(1.2, 0.8, 0.55);
    jacketHood.position.y = -0.03;
    jacket.add(jacketHood);
    // a backpack hanging by its loop on another peg
    const hungBag = new THREE.Group();
    hungBag.position.set(pegXs[3], 1.56, wallZ - 0.1);
    scene.add(hungBag);
    const hungBagMat = new THREE.MeshLambertMaterial({ color: 0xb85450 });
    const hungBagDark = new THREE.MeshLambertMaterial({ color: 0x7c3431 });
    const hungBody = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.13), hungBagMat);
    hungBody.position.y = -0.27;
    hungBag.add(hungBody);
    const hungPocket = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.15, 0.035), hungBagDark);
    hungPocket.position.set(0, -0.33, -0.08);
    hungBag.add(hungPocket);
    const hungLoop = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.009, 6, 12), hungBagDark);
    hungLoop.position.y = -0.045;
    hungBag.add(hungLoop);
    // cubby bench underneath: three open compartments with a ball, a lunchbox, a pair of boots
    const cubby = new THREE.Group();
    cubby.position.set(cubbyX, 0, wallZ - 0.17);
    scene.add(cubby);
    [[0, 0.455, 0, 1.04, 0.03, 0.34], [0, 0.035, 0, 1.04, 0.03, 0.34],
     [-0.505, 0.235, 0, 0.03, 0.47, 0.34], [0.505, 0.235, 0, 0.03, 0.47, 0.34],
     [-0.168, 0.245, 0, 0.022, 0.39, 0.32], [0.168, 0.245, 0, 0.022, 0.39, 0.32],
     [0, 0.245, 0.16, 1.0, 0.42, 0.012]].forEach(([bx, by, bz, bw, bh, bd], i) => {
      const board = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), shelfMat);
      board.position.set(bx, by, bz);
      if (i === 0) board.castShadow = true;
      cubby.add(board);
    });
    const cubbyBall = new THREE.Mesh(
      new THREE.SphereGeometry(0.115, 14, 10),
      new THREE.MeshLambertMaterial({ color: 0xc2583a })
    );
    cubbyBall.position.set(-0.335, 0.165, -0.01);
    cubby.add(cubbyBall);
    const lunchMat = new THREE.MeshLambertMaterial({ color: 0x41b3a3 });
    const lunchbox = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.15, 0.13), lunchMat);
    lunchbox.position.set(0, 0.125, -0.03);
    lunchbox.rotation.y = 0.15;
    cubby.add(lunchbox);
    const lunchHandle = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 6, 12, Math.PI), chairLegMat);
    lunchHandle.position.set(0, 0.2, -0.03);
    lunchHandle.rotation.y = 0.15;
    cubby.add(lunchHandle);
    const bootMat = new THREE.MeshLambertMaterial({ color: 0xe7b10a });
    [-0.05, 0.06].forEach((bx, i) => {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.2, 10), bootMat);
      shaft.position.set(0.335 + bx, 0.15, 0.03);
      cubby.add(shaft);
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.055, 0.15), bootMat);
      foot.position.set(0.335 + bx, 0.0775, -0.02);
      foot.rotation.y = i ? -0.12 : 0.05;
      cubby.add(foot);
    });

    // ---- cork board of student work, centred on the back wall (directly behind the seat) ----
    const corkTex = makeCanvasTexture(1024, 512, (ctx, w, h) => {
      ctx.fillStyle = '#c69c64';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) {
        ctx.fillStyle = `rgba(${Math.random() < 0.5 ? '120,80,40' : '235,200,150'},${0.1 + Math.random() * 0.2})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 2);
      }
      // header: one cut-out letter per coloured card
      const header = 'OUR BEST WORK';
      const cardCols = ['#e9a15f', '#6ba3a5', '#c26b5a', '#7b9b5a', '#b98cc2', '#e8c15a'];
      const cs = 50, gap = 6, startX = (w - header.length * (cs + gap)) / 2;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      header.split('').forEach((ch, i) => {
        if (ch === ' ') return;
        ctx.save();
        ctx.translate(startX + i * (cs + gap) + cs / 2, 52);
        ctx.rotate(((i % 2) ? 1 : -1) * 0.06);
        ctx.fillStyle = 'rgba(60,35,15,0.25)';
        ctx.fillRect(-cs / 2 + 3, -cs / 2 + 4, cs, cs);
        ctx.fillStyle = cardCols[i % cardCols.length];
        ctx.fillRect(-cs / 2, -cs / 2, cs, cs);
        ctx.fillStyle = '#fff8ea';
        ctx.font = 'bold 44px "Patrick Hand", cursive';
        ctx.fillText(ch, 0, 3);
        ctx.restore();
      });
      // a sheet of paper pinned up, a little crooked, with a drawing on it
      const pinCols = ['#c0392b', '#2471a3', '#e7b10a', '#1e8449'];
      let pinN = 0;
      const sheet = (cx, cy, sw, sh, tilt, color, draw) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(tilt);
        ctx.fillStyle = 'rgba(60,35,15,0.28)';
        ctx.fillRect(-sw / 2 + 4, -sh / 2 + 5, sw, sh);
        ctx.fillStyle = color;
        ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
        ctx.save();
        draw(sw, sh);
        ctx.restore();
        ctx.fillStyle = pinCols[pinN++ % pinCols.length];
        ctx.beginPath(); ctx.arc(0, -sh / 2 + 11, 7, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath(); ctx.arc(-2, -sh / 2 + 9, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      };
      const scribble = (x0, y, len) => {      // a line of pretend handwriting
        ctx.beginPath();
        ctx.moveTo(x0, y);
        for (let x = x0; x < x0 + len; x += 6) ctx.lineTo(x, y + (Math.random() - 0.5) * 4);
        ctx.stroke();
      };
      // row 1
      sheet(112, 205, 132, 172, -0.05, '#fdfbf0', (sw, sh) => {       // marked worksheet
        ctx.strokeStyle = 'rgba(40,50,90,0.55)'; ctx.lineWidth = 2;
        for (let i = 0; i < 7; i++) scribble(-sw / 2 + 14, -sh / 2 + 50 + i * 16, sw - 28 - (i % 3) * 18);
        ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(sw / 2 - 30, -sh / 2 + 28, 19, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#c0392b'; ctx.font = 'bold 24px "Patrick Hand", cursive';
        ctx.fillText('A+', sw / 2 - 30, -sh / 2 + 30);
      });
      sheet(305, 198, 196, 144, 0.04, '#fffdf5', (sw, sh) => {        // house and sun
        ctx.fillStyle = '#f2c230';
        ctx.beginPath(); ctx.arc(-sw / 2 + 38, -sh / 2 + 36, 17, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#f2c230'; ctx.lineWidth = 3;
        for (let a = 0; a < 8; a++) {
          const an = a * Math.PI / 4;
          ctx.beginPath();
          ctx.moveTo(-sw / 2 + 38 + Math.cos(an) * 22, -sh / 2 + 36 + Math.sin(an) * 22);
          ctx.lineTo(-sw / 2 + 38 + Math.cos(an) * 31, -sh / 2 + 36 + Math.sin(an) * 31);
          ctx.stroke();
        }
        ctx.fillStyle = '#7b9b5a'; ctx.fillRect(-sw / 2, sh / 2 - 24, sw, 24);
        ctx.fillStyle = '#c26b5a'; ctx.fillRect(4, sh / 2 - 76, 62, 54);
        ctx.fillStyle = '#7a4a2a';
        ctx.beginPath(); ctx.moveTo(-4, sh / 2 - 76); ctx.lineTo(35, sh / 2 - 112); ctx.lineTo(74, sh / 2 - 76); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#4a2e14'; ctx.fillRect(28, sh / 2 - 50, 15, 28);
        ctx.fillStyle = '#fff3c0'; ctx.fillRect(48, sh / 2 - 64, 12, 12);
      });
      sheet(520, 206, 168, 150, -0.03, '#fdf6dc', (sw, sh) => {       // star chart
        ctx.strokeStyle = 'rgba(60,40,20,0.35)'; ctx.lineWidth = 1.5;
        for (let r = 0; r <= 4; r++) { ctx.beginPath(); ctx.moveTo(-sw / 2 + 12, -sh / 2 + 32 + r * 26); ctx.lineTo(sw / 2 - 12, -sh / 2 + 32 + r * 26); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(-sw / 2 + 56, -sh / 2 + 32); ctx.lineTo(-sw / 2 + 56, -sh / 2 + 136); ctx.stroke();
        ctx.strokeStyle = 'rgba(40,50,90,0.5)'; ctx.lineWidth = 2;
        ctx.fillStyle = '#e7a80a'; ctx.font = '20px "Patrick Hand", cursive';
        [4, 2, 5, 3].forEach((n, r) => {
          scribble(-sw / 2 + 16, -sh / 2 + 46 + r * 26, 32);
          for (let s = 0; s < n; s++) ctx.fillText('★', -sw / 2 + 70 + s * 19, -sh / 2 + 46 + r * 26);
        });
      });
      sheet(733, 200, 196, 144, 0.05, '#cfe3ee', (sw, sh) => {        // rainbow
        ['#c0392b', '#e9a15f', '#e8c15a', '#7b9b5a', '#5a8fb8', '#8a6aa8'].forEach((col, i) => {
          ctx.strokeStyle = col; ctx.lineWidth = 9;
          ctx.beginPath(); ctx.arc(0, sh / 2 - 22, 78 - i * 9, Math.PI, 0); ctx.stroke();
        });
        ctx.fillStyle = '#ffffff';
        [[-76, sh / 2 - 26], [76, sh / 2 - 26]].forEach(([x, y]) => {
          ctx.beginPath(); ctx.arc(x - 12, y, 13, 0, Math.PI * 2); ctx.arc(x + 4, y - 7, 16, 0, Math.PI * 2); ctx.arc(x + 18, y, 12, 0, Math.PI * 2); ctx.fill();
        });
      });
      sheet(922, 208, 124, 164, -0.04, '#fdfbf0', (sw, sh) => {       // a page of writing, ticked
        ctx.strokeStyle = 'rgba(90,130,180,0.4)'; ctx.lineWidth = 1;
        for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(-sw / 2 + 8, -sh / 2 + 34 + i * 16); ctx.lineTo(sw / 2 - 8, -sh / 2 + 34 + i * 16); ctx.stroke(); }
        ctx.strokeStyle = 'rgba(30,30,40,0.6)'; ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) scribble(-sw / 2 + 12, -sh / 2 + 30 + i * 16, sw - 26 - (i % 2) * 22);
        ctx.strokeStyle = '#1e8449'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(14, sh / 2 - 30); ctx.lineTo(24, sh / 2 - 18); ctx.lineTo(46, sh / 2 - 46); ctx.stroke();
      });
      // row 2
      sheet(178, 400, 190, 138, 0.03, '#fffdf5', (sw, sh) => {        // bar chart
        ctx.strokeStyle = 'rgba(30,30,40,0.7)'; ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.moveTo(-sw / 2 + 26, -sh / 2 + 26); ctx.lineTo(-sw / 2 + 26, sh / 2 - 20); ctx.lineTo(sw / 2 - 16, sh / 2 - 20); ctx.stroke();
        [[46, '#c26b5a'], [74, '#6ba3a5'], [58, '#e8c15a'], [88, '#7b9b5a'], [36, '#b98cc2']].forEach(([bh, col], i) => {
          ctx.fillStyle = col;
          ctx.fillRect(-sw / 2 + 38 + i * 28, sh / 2 - 21 - bh, 20, bh);
        });
      });
      sheet(395, 404, 138, 150, -0.06, '#f6efd6', (sw, sh) => {       // a tree
        ctx.fillStyle = '#7a4a2a'; ctx.fillRect(-9, 0, 18, sh / 2 - 16);
        ctx.fillStyle = '#6ea050';
        ctx.beginPath(); ctx.arc(0, -14, 36, 0, Math.PI * 2); ctx.arc(-26, 6, 24, 0, Math.PI * 2); ctx.arc(26, 6, 24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#c0392b';
        [[-14, -22], [12, -8], [-26, 8], [24, 12], [2, -34]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); });
        ctx.fillStyle = '#7b9b5a'; ctx.fillRect(-sw / 2, sh / 2 - 16, sw, 16);
      });
      sheet(612, 398, 204, 140, 0.04, '#22304e', (sw, sh) => {        // the planets, on dark paper
        ctx.fillStyle = '#f0c040';
        ctx.beginPath(); ctx.arc(-sw / 2 + 30, 6, 22, 0, Math.PI * 2); ctx.fill();
        [[-34, 7, '#9a8a7a'], [-10, 10, '#d8a860'], [18, 11, '#5a8fd0'], [44, 8, '#c05a3a'], [76, 16, '#c89858']].forEach(([x, r, col]) => {
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(x, 6, r, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        for (let i = 0; i < 16; i++) ctx.fillRect(-sw / 2 + 10 + Math.random() * (sw - 20), -sh / 2 + 22 + Math.random() * (sh - 34), 2, 2);
      });
      sheet(838, 402, 118, 118, -0.08, '#f4e27a', (sw, sh) => {       // a sticky note with a smiley
        ctx.strokeStyle = 'rgba(40,30,20,0.75)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(0, 8, 30, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 10, 17, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
        ctx.fillStyle = 'rgba(40,30,20,0.8)';
        ctx.beginPath(); ctx.arc(-10, -1, 3.5, 0, Math.PI * 2); ctx.arc(10, -1, 3.5, 0, Math.PI * 2); ctx.fill();
      });
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
    });
    const corkX = -0.55, corkY = 1.82;
    const corkFrame = new THREE.Mesh(new THREE.BoxGeometry(2.44, 1.26, 0.05), mullionMat);
    corkFrame.position.set(corkX, corkY, wallZ - 0.025);
    scene.add(corkFrame);
    const corkBoard = new THREE.Mesh(
      new THREE.PlaneGeometry(2.32, 1.14),
      new THREE.MeshLambertMaterial({ map: corkTex })
    );
    corkBoard.position.set(corkX, corkY, wallZ - 0.052);
    corkBoard.rotation.y = Math.PI;
    scene.add(corkBoard);

    // ---- pull-down world map on the back wall, window side ----
    const mapTex = makeCanvasTexture(1024, 680, (ctx, w, h) => {
      ctx.fillStyle = '#f1e7c9';
      ctx.fillRect(0, 0, w, h);
      const mx = 34, my = 34, mw = w - 68, mh = h - 68;
      ctx.fillStyle = '#9cc7d4';
      ctx.fillRect(mx, my, mw, mh);
      const P = (lon, lat) => [mx + (lon + 180) / 360 * mw, my + (90 - lat) / 180 * mh];
      // graticule
      ctx.strokeStyle = 'rgba(255,255,255,0.4)';
      ctx.lineWidth = 1.5;
      for (let lon = -150; lon <= 150; lon += 30) {
        const [x] = P(lon, 0);
        ctx.beginPath(); ctx.moveTo(x, my); ctx.lineTo(x, my + mh); ctx.stroke();
      }
      for (let lat = -60; lat <= 60; lat += 30) {
        const [, y] = P(0, lat);
        ctx.beginPath(); ctx.moveTo(mx, y); ctx.lineTo(mx + mw, y); ctx.stroke();
      }
      // continents, schoolroom-map style: one flat colour each
      const land = (color, pts) => {
        ctx.beginPath();
        pts.forEach(([lon, lat], i) => {
          const [x, y] = P(lon, lat);
          if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        });
        ctx.closePath();
        ctx.fillStyle = color;
        ctx.fill();
        ctx.strokeStyle = 'rgba(70,50,30,0.45)';
        ctx.lineWidth = 2;
        ctx.lineJoin = 'round';
        ctx.stroke();
      };
      land('#e6c66e', [[-165, 65], [-140, 70], [-100, 72], [-80, 66], [-60, 55], [-66, 45], [-76, 35], [-81, 26], [-90, 29], [-97, 20], [-87, 15], [-80, 9], [-92, 15], [-105, 22], [-115, 32], [-125, 45], [-135, 57], [-160, 57]]);
      land('#f4f1e6', [[-52, 60], [-22, 70], [-25, 82], [-58, 80]]);
      land('#8fbf7a', [[-80, 10], [-62, 10], [-50, 0], [-36, -7], [-40, -20], [-55, -33], [-65, -45], [-72, -53], [-74, -40], [-70, -18], [-80, -5]]);
      land('#e39a5a', [[-17, 15], [-10, 30], [10, 36], [30, 31], [35, 25], [43, 11], [51, 11], [40, -5], [38, -18], [30, -32], [20, -35], [13, -20], [10, 0], [-5, 5], [-15, 10]]);
      land('#c79ac4', [[-10, 37], [-9, 43], [0, 48], [-4, 57], [8, 57], [12, 65], [25, 70], [40, 67], [40, 48], [28, 42], [22, 38], [12, 44], [3, 42]]);
      land('#d98372', [[40, 67], [70, 72], [105, 77], [140, 72], [170, 68], [178, 64], [160, 58], [142, 52], [135, 38], [122, 30], [120, 22], [108, 18], [105, 10], [100, 14], [95, 16], [90, 22], [80, 10], [73, 20], [60, 25], [50, 28], [45, 15], [35, 30], [28, 42], [40, 48]]);
      land('#e6c66e', [[114, -22], [130, -12], [142, -11], [153, -27], [147, -38], [135, -35], [117, -34]]);
      land('#f4f1e6', [[-180, -72], [-120, -74], [-60, -68], [0, -70], [60, -67], [120, -68], [180, -72], [180, -90], [-180, -90]]);
      // neat line + compass star
      ctx.strokeStyle = 'rgba(70,50,30,0.7)';
      ctx.lineWidth = 4;
      ctx.strokeRect(mx, my, mw, mh);
      const [sx, sy] = P(-150, -40);
      ctx.fillStyle = 'rgba(70,50,30,0.75)';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 ? 9 : 30, a = i * Math.PI / 4 - Math.PI / 2;
        ctx.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
    });
    const mapX = -3.05, mapW = 1.5, mapH = 1.0, mapTop = 2.5;
    const wallMap = new THREE.Mesh(
      new THREE.PlaneGeometry(mapW, mapH),
      new THREE.MeshLambertMaterial({ map: mapTex })
    );
    wallMap.position.set(mapX, mapTop - mapH / 2, wallZ - 0.035);
    wallMap.rotation.y = Math.PI;
    scene.add(wallMap);
    // the roller it pulls down from, its two brackets, the weighted slat and the pull ring
    const mapRoller = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, mapW + 0.1, 10), mullionMat);
    mapRoller.rotation.z = Math.PI / 2;
    mapRoller.position.set(mapX, mapTop + 0.02, wallZ - 0.05);
    scene.add(mapRoller);
    [-1, 1].forEach(s => {
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.1, 0.09), doorTrimMat);
      bracket.position.set(mapX + s * (mapW / 2 + 0.065), mapTop + 0.02, wallZ - 0.045);
      scene.add(bracket);
    });
    const mapSlat = new THREE.Mesh(new THREE.BoxGeometry(mapW + 0.02, 0.035, 0.02), mullionMat);
    mapSlat.position.set(mapX, mapTop - mapH, wallZ - 0.04);
    scene.add(mapSlat);
    const mapCord = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.1, 5), cordMat);
    mapCord.position.set(mapX, mapTop - mapH - 0.065, wallZ - 0.04);
    scene.add(mapCord);
    const mapRing = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.005, 6, 14), doorMetalMat);
    mapRing.position.set(mapX, mapTop - mapH - 0.135, wallZ - 0.04);
    scene.add(mapRing);

    // ---- wall-mounted pencil sharpener, between the map and the cork board ----
    const sharpener = new THREE.Group();
    sharpener.position.set(-2.0, 1.15, wallZ);
    scene.add(sharpener);
    const sharpBodyMat = new THREE.MeshLambertMaterial({ color: 0x5f7a72 });
    const sharpPlate = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.012), doorTrimMat);
    sharpPlate.position.z = -0.006;
    sharpener.add(sharpPlate);
    const sharpBody = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.085, 0.07), sharpBodyMat);
    sharpBody.position.z = -0.047;
    sharpener.add(sharpBody);
    const sharpBin = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.07, 12), doorMetalMat);
    sharpBin.rotation.x = Math.PI / 2;
    sharpBin.position.z = -0.115;
    sharpener.add(sharpBin);
    // crank on the side that faces the seat
    const sharpArm = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.075, 0.014), doorMetalMat);
    sharpArm.position.set(0.045, -0.02, -0.05);
    sharpArm.rotation.x = 0.5;
    sharpener.add(sharpArm);
    const sharpKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.035, 8), chairLegMat);
    sharpKnob.rotation.z = Math.PI / 2;
    sharpKnob.position.set(0.065, -0.05, -0.068);
    sharpener.add(sharpKnob);

    // ---- PA speaker box high on the back wall, above the cork board ----
    const paBox = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.3, 0.11), mullionMat);
    paBox.position.set(corkX, 2.98, wallZ - 0.055);
    scene.add(paBox);
    const paGrille = new THREE.Mesh(
      new THREE.CircleGeometry(0.11, 20),
      new THREE.MeshLambertMaterial({ color: 0x2e261c })
    );
    paGrille.position.set(corkX, 2.98, wallZ - 0.112);
    paGrille.rotation.y = Math.PI;
    scene.add(paGrille);
    [-0.04, 0, 0.04].forEach(oy => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.008, 0.006), mullionMat);
      bar.position.set(corkX, 2.98 + oy, wallZ - 0.115);
      scene.add(bar);
    });

    // ---- dust motes (cheap sprites) ----
    const dustGroup = new THREE.Group();
    const dustGeo = new THREE.BufferGeometry();
    const dustCount = 80;
    const dustPos = new Float32Array(dustCount * 3);
    const dustSeeds = [];
    for (let i = 0; i < dustCount; i++) {
      dustPos[i*3] = (Math.random() - 0.5) * 6;
      dustPos[i*3+1] = Math.random() * 2.5 + 0.5;
      dustPos[i*3+2] = (Math.random() - 0.5) * 6;
      dustSeeds.push(Math.random() * 10);
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xfff0c0, size: 0.014, transparent: true, opacity: 0.32,
      depthWrite: false, blending: THREE.AdditiveBlending,
    });
    const dust = new THREE.Points(dustGeo, dustMat);
    dustGroup.add(dust);
    scene.add(dustGroup);

    // ---- outline highlight: pulsing backside-glow on hover ----
    let hoverGlow = null;
    let hoverObj = null;
    let hoverPulseStart = 0;
    const _hp = new THREE.Vector3(), _hq = new THREE.Quaternion(), _hs = new THREE.Vector3();
    function setHover(obj) {
      hoverObj = obj || null;
      if (hoverGlow) {
        scene.remove(hoverGlow);
        hoverGlow.traverse(child => {
          if (child.geometry) child.geometry.dispose();
          if (child.material) child.material.dispose();
        });
        hoverGlow = null;
      }
      if (!obj) return;

      const glowGroup = new THREE.Group();

      // Draw the same edges 3× at slightly different scales — simulates a thick bright border
      // (objects can supply userData.glowGeo when their own mesh makes a poor outline)
      const edgeGeo = new THREE.EdgesGeometry(obj.userData.glowGeo || obj.geometry, 12);
      [1.0, 1.012, 1.024].forEach(s => {
        const lines = new THREE.LineSegments(edgeGeo,
          new THREE.LineBasicMaterial({
            color: opts.accentHex, transparent: true, opacity: 1.0,
            blending: THREE.AdditiveBlending, depthWrite: false,
          })
        );
        lines.scale.setScalar(s);
        glowGroup.add(lines);
      });

      // Resolve world transform — objects may live inside myDesk or other groups
      obj.updateWorldMatrix(true, false);
      const wp = new THREE.Vector3(), wq = new THREE.Quaternion(), ws = new THREE.Vector3();
      obj.matrixWorld.decompose(wp, wq, ws);
      glowGroup.position.copy(wp);
      glowGroup.quaternion.copy(wq);
      glowGroup.scale.copy(ws);
      glowGroup.renderOrder = 999;
      scene.add(glowGroup);
      hoverGlow = glowGroup;
      hoverPulseStart = performance.now();
    }

    // ---- animation loop state ----
    const state = {
      yaw: 0, pitch: 0, targetYaw: 0, targetPitch: 0,
      damping: 0.1,
      sensitivity: opts.sensitivity || 0.8,
      swayAmp: opts.sway || 0.35,
      dust: (opts.dust !== 'off'),
      clockHands: { hour: hourPivot, min: minPivot, sec: secPivot },
      windowTex, windowTexes, windowMat: windowGlass.material,
      wbTex, leftBoardTex,
      laptopScreenMat: laptopScreen.material,
      paperMat: null,
      textbookMats: tbCover.material,
      rayMat, rayMats, ambient, key, fill, hemi, backFill, boardSpot, pointLights, dustMat, scene,
      rayBase: 0.08, dustBase: 0.32,
      interactive,
      setHover,
      accentHex: opts.accentHex,
      introActive: false, introStart: 0,
      pointerEnv: { pointerNX: 0, pointerNY: 0 },
      sideDesk,
      starling,
      // things the camera can turn toward that are not clickable themselves
      anchors: { whiteboard },
      robotPlay: (move) => (sideDesk ? sideDesk.robotPlay(move) : null),
      rabbitHop: () => { if (sideDesk) sideDesk.rabbitHop(); },
    };

    // entrance: walk in through the classroom door, cross the room, take your seat
    const CAM_HOME = new THREE.Vector3(0, 1.65, 0.8);
    // (the door is on the back wall at x = DOOR.x, standing ajar; the walk starts just past its
    // open edge and goes down the aisle between the back-centre and back-right desks)
    const CAM_PATH = new THREE.CatmullRomCurve3([
      new THREE.Vector3(1.32, 1.74, 3.42), // just inside the door, standing
      new THREE.Vector3(1.2, 1.72, 2.65),  // walking past the back desks
      new THREE.Vector3(0.95, 1.70, 1.8),
      new THREE.Vector3(0.3, 1.67, 1.2),   // slowing beside your desk
      CAM_HOME.clone(),                    // seated
    ]);
    state.camHome = CAM_HOME;
    state.playIntro = function () {
      camera.position.copy(CAM_PATH.getPoint(0));
      state.introActive = true;
      state.introStart = performance.now();
    };

    // resize
    // The lens is 65° tall. On narrow or portrait screens that leaves only a sliver of
    // the room, so widen it until ~62° is visible side to side (capped so it never fish-eyes).
    function fitFov() {
      const aspect = window.innerWidth / window.innerHeight;
      const minH = THREE.MathUtils.degToRad(62);
      const need = 2 * Math.atan(Math.tan(minH / 2) / aspect);
      camera.fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(need), 65, 96);
    }
    fitFov();
    camera.updateProjectionMatrix();
    // The lens follows the window at once. The drawing buffer does too for a one-off change
    // (the preview box on the main page opening or closing); during a run of resizes
    // (dragging the window edge) it waits until the size settles, so it is not re-made every frame.
    let resizeTimer = 0, lastResize = 0;
    function onResize() {
      if (!window.innerWidth || !window.innerHeight) return;
      camera.aspect = window.innerWidth / window.innerHeight;
      fitFov();
      camera.updateProjectionMatrix();
      const fit = () => {
        renderer.setSize(window.innerWidth, window.innerHeight, false);
        renderer.render(scene, camera);     // redraw now, so no frame shows the old buffer stretched
      };
      const now = performance.now();
      clearTimeout(resizeTimer);
      if (now - lastResize > 250) fit();
      else resizeTimer = setTimeout(fit, 140);
      lastResize = now;
    }
    window.addEventListener('resize', onResize);

    let t0 = performance.now();
    function frame(tNow) {
      // paused: the preview box is off screen, so draw nothing until it comes back
      if (state.paused) { t0 = tNow; state._raf = requestAnimationFrame(frame); return; }
      const dt = Math.min(0.05, (tNow - t0) / 1000);
      t0 = tNow;
      // ease yaw/pitch toward target — frame-rate independent (same feel at 60Hz and 120Hz)
      const ease = state.damping >= 1 ? 1 : 1 - Math.pow(1 - state.damping, dt * 60);
      state.yaw += (state.targetYaw - state.yaw) * ease;
      state.pitch += (state.targetPitch - state.pitch) * ease;

      // subtle head sway
      const sway = Math.sin(tNow * 0.0008) * 0.008 * state.swayAmp;
      const swayX = Math.cos(tNow * 0.0011) * 0.006 * state.swayAmp;
      camera.rotation.y = state.yaw + sway;
      camera.rotation.x = state.pitch + swayX;

      // entrance walk: through the door, across the room, into the seat
      if (state.introActive) {
        const k = Math.min(1, (tNow - state.introStart) / 5600);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; // easeInOutQuad
        const walkPos = CAM_PATH.getPoint(e);
        // footstep bob that settles as you sit down
        const bob = Math.sin((tNow - state.introStart) * 0.008) * 0.014 * (1 - e);
        camera.position.set(walkPos.x, walkPos.y + bob, walkPos.z);
        // face the direction you're walking, easing into the seated view of the boards
        const walkTan = CAM_PATH.getTangent(Math.min(0.98, e));
        const walkYaw = Math.atan2(-walkTan.x, -walkTan.z);
        const settle = e * e * e;
        camera.rotation.y = walkYaw * (1 - settle) + (state.yaw + sway) * settle;
        camera.rotation.x = (state.pitch + swayX) * settle;
        if (k >= 1) { state.introActive = false; camera.position.copy(CAM_HOME); }
      }

      // dust motion
      if (state.dust) {
        const pos = dust.geometry.attributes.position.array;
        for (let i = 0; i < dustCount; i++) {
          pos[i*3+1] += Math.sin(tNow * 0.0005 + dustSeeds[i]) * 0.0005;
          pos[i*3] += Math.cos(tNow * 0.0003 + dustSeeds[i]) * 0.0004;
          if (pos[i*3+1] > 3) pos[i*3+1] = 0.5;
          if (pos[i*3+1] < 0.5) pos[i*3+1] = 3;
        }
        dust.geometry.attributes.position.needsUpdate = true;
      }
      dust.visible = state.dust;

      // the rabbit hops, the robot practises
      if (sideDesk) sideDesk.update(tNow, dt, state.pointerEnv);

      // the starling looks around from its perch
      if (starling) starling.update(tNow, dt);

      // the globe turns, slowly
      globe.rotation.y += dt * 0.12;

      // the goldfish does its laps
      fishPivot.rotation.y = tNow * 0.0007 + Math.sin(tNow * 0.0002) * 0.6;
      fish.position.y = Math.sin(tNow * 0.0012) * 0.008;

      // the mobile drifts round
      mSpin.rotation.y = tNow * 0.00012;
      mobileGroup.rotation.z = Math.sin(tNow * 0.0004) * 0.015;

      // paper-airplane sortie: launch, glide, miss the trash can, respawn on the desk
      if (!planeFlight.active) {
        if (!planeFlight.next) planeFlight.next = tNow + 18000;
        if (planeFlight.landed && tNow - planeFlight.landedAt > 6000) {
          planeFlight.landed = false;
          paperPlane.position.copy(planeHome.pos);
          paperPlane.rotation.set(0, planeHome.rotY, 0);
        }
        if (!planeFlight.landed && tNow > planeFlight.next) {
          planeFlight.active = true;
          planeFlight.start = tNow;
        }
      } else {
        const k = (tNow - planeFlight.start) / 6500;
        if (k >= 1) {
          planeFlight.active = false;
          planeFlight.landed = true;
          planeFlight.landedAt = tNow;
          planeFlight.next = tNow + 26000 + Math.random() * 20000;
          paperPlane.position.copy(planeCurve.getPoint(1));
          paperPlane.rotation.set(0.1, 1.2, 0.45); // crumpled askew beside the can
        } else {
          const ke = 1 - Math.pow(1 - k, 1.6); // launched fast, then gliding
          paperPlane.position.copy(planeCurve.getPoint(ke));
          _planeLook.copy(planeCurve.getPoint(Math.min(1, ke + 0.03)));
          paperPlane.lookAt(_planeLook);
          paperPlane.rotateY(Math.PI); // nose (local -z) into the direction of travel
          paperPlane.rotateZ(Math.sin(k * Math.PI * 3) * 0.25); // gentle banking
        }
      }

      // clock hands sync to real time
      const now = new Date();
      const s = now.getSeconds() + now.getMilliseconds() / 1000;
      const m = now.getMinutes() + s / 60;
      const h = (now.getHours() % 12) + m / 60;
      hourPivot.rotation.z = -(h / 12) * Math.PI * 2;
      minPivot.rotation.z = -(m / 60) * Math.PI * 2;
      secPivot.rotation.z = -(s / 60) * Math.PI * 2;

      // animate hover glow — quick fade-in, then a gentle pulse
      if (hoverGlow && hoverObj) {
        // keep the outline glued to things that move (the rabbit hops)
        hoverObj.updateWorldMatrix(true, false);
        hoverObj.matrixWorld.decompose(_hp, _hq, _hs);
        hoverGlow.position.copy(_hp); hoverGlow.quaternion.copy(_hq); hoverGlow.scale.copy(_hs);
      }
      if (hoverGlow) {
        const age = tNow - hoverPulseStart;
        const fadeIn = Math.min(1, age / 160);
        const pulse = (0.6 + Math.sin(age * 0.006) * 0.4) * fadeIn;
        hoverGlow.traverse(child => {
          if (child.material) child.material.opacity = pulse;
        });
      }

      // light shafts breathe very slowly — the room feels alive
      const breathe = 1 + Math.sin(tNow * 0.00035) * 0.25;
      rayMats.forEach(m => { m.opacity = state.rayBase * breathe; });

      renderer.render(scene, camera);
      state._raf = requestAnimationFrame(frame);
    }
    state._raf = requestAnimationFrame(frame);

    state.camera = camera;
    state.renderer = renderer;
    return state;
  }

  // ---- window scene ----
  // variant 0 = the pane with the sun/moon + building on the right;
  // variant 1 = the neighboring pane of the SAME sky (no second sun/moon).
  function drawWindowScene(ctx, W, H, mode, variant = 0) {
    // modes: morning, afternoon, dusk, night — a little campus view
    const P = {
      morning:   { skyTop: '#a8cfe8', skyBot: '#ffeccc', sun: '#fff0b8', sunY: H*0.55,
                   grass: '#7da85c', grassDark: '#5d8a44', canopy: '#5f9446', canopyHi: '#7bae5c',
                   trunk: '#6a4a2c', bldg: '#a8765a', bldgRoof: '#6e4a36', clouds: true, winGlow: false },
      afternoon: { skyTop: '#7cb8e0', skyBot: '#d8eef8', sun: '#fff6c8', sunY: H*0.32,
                   grass: '#82ad60', grassDark: '#628e48', canopy: '#5f9446', canopyHi: '#82b562',
                   trunk: '#6a4a2c', bldg: '#b07d5e', bldgRoof: '#74503a', clouds: true, winGlow: false },
      dusk:      { skyTop: '#4a3668', skyBot: '#f0915e', sun: '#ff8a4a', sunY: H*0.68,
                   grass: '#46506a', grassDark: '#3a4258', canopy: '#3c3450', canopyHi: '#4c4260',
                   trunk: '#2c2438', bldg: '#3e3450', bldgRoof: '#2e2640', clouds: false, winGlow: true },
      night:     { skyTop: '#0d1028', skyBot: '#1c2244', sun: null, sunY: -100,
                   grass: '#1c2230', grassDark: '#161b26', canopy: '#141a24', canopyHi: '#1c2430',
                   trunk: '#0e1218', bldg: '#202638', bldgRoof: '#181c2c', clouds: false, winGlow: true },
    };
    const p = P[mode] || P.afternoon;

    // sky
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, p.skyTop); g.addColorStop(1, p.skyBot);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    if (mode === 'night') {
      // stars in both panes — but only ONE moon in the sky (variant 0)
      for (let i = 0; i < 110; i++) {
        ctx.fillStyle = `rgba(255,255,230,${0.3 + Math.random()*0.6})`;
        ctx.fillRect(Math.random()*W, Math.random()*H*0.65, 1.5, 1.5);
      }
      if (variant === 0) {
        ctx.fillStyle = '#f8f0d0';
        ctx.beginPath(); ctx.arc(W*0.7, H*0.28, 28, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = p.skyTop;
        ctx.beginPath(); ctx.arc(W*0.7 + 11, H*0.28 - 5, 24, 0, Math.PI*2); ctx.fill();
      }
    } else if (variant === 0) {
      // sun with a soft glow — only in the first pane
      const rg = ctx.createRadialGradient(W*0.28, p.sunY, 10, W*0.28, p.sunY, 170);
      rg.addColorStop(0, p.sun); rg.addColorStop(0.35, 'rgba(255,235,170,0.35)');
      rg.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = p.sun;
      ctx.beginPath(); ctx.arc(W*0.28, p.sunY, 34, 0, Math.PI*2); ctx.fill();
    } else {
      // variant 1: just a hint of the sun's glow bleeding in from the side
      const rg = ctx.createRadialGradient(0, p.sunY, 10, 0, p.sunY, 150);
      rg.addColorStop(0, 'rgba(255,235,170,0.25)');
      rg.addColorStop(1, 'rgba(255,220,140,0)');
      ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    }

    // drifting clouds (day modes) — different clouds per pane
    if (p.clouds) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      const cloudSpots = variant === 0
        ? [[0.16, 0.18, 1.0], [0.58, 0.12, 1.3], [0.84, 0.3, 0.8]]
        : [[0.3, 0.22, 1.15], [0.72, 0.14, 0.9]];
      cloudSpots.forEach(([cx, cy, s]) => {
        const x = cx*W, y = cy*H;
        ctx.beginPath();
        ctx.ellipse(x, y, 44*s, 16*s, 0, 0, Math.PI*2);
        ctx.ellipse(x + 30*s, y + 4*s, 32*s, 13*s, 0, 0, Math.PI*2);
        ctx.ellipse(x - 32*s, y + 5*s, 28*s, 11*s, 0, 0, Math.PI*2);
        ctx.fill();
      });
    }

    // campus building — right edge of pane 0, continuing at the left edge of pane 1
    const bdx = variant === 0 ? 0 : -0.62;
    ctx.fillStyle = p.bldg;
    ctx.fillRect(W*(0.6 + bdx), H*0.5, W*0.36, H*0.28);
    ctx.fillStyle = p.bldgRoof;
    ctx.fillRect(W*(0.585 + bdx), H*0.48, W*0.39, H*0.035);
    // little clock-tower bump (pane 0 only — one tower on campus)
    if (variant === 0) {
      ctx.fillStyle = p.bldg;
      ctx.fillRect(W*0.74, H*0.38, W*0.07, H*0.12);
      ctx.fillStyle = p.bldgRoof;
      ctx.beginPath();
      ctx.moveTo(W*0.725, H*0.385); ctx.lineTo(W*0.775, H*0.32); ctx.lineTo(W*0.825, H*0.385);
      ctx.closePath(); ctx.fill();
    }
    // building windows
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 3; j++) {
        const wx = W*(0.625 + bdx) + i*36;
        if (wx < -16 || wx > W) continue;
        ctx.fillStyle = p.winGlow
          ? (Math.random() > 0.35 ? 'rgba(255,214,110,0.9)' : 'rgba(30,26,40,0.6)')
          : 'rgba(255,255,255,0.45)';
        ctx.fillRect(wx, H*0.54 + j*34, 15, 20);
      }
    }

    // rolling lawn
    ctx.fillStyle = p.grass;
    ctx.beginPath();
    ctx.moveTo(0, H*0.78);
    ctx.quadraticCurveTo(W*0.3, H*0.72, W*0.55, H*0.77);
    ctx.quadraticCurveTo(W*0.8, H*0.81, W, H*0.76);
    ctx.lineTo(W, H); ctx.lineTo(0, H);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = p.grassDark;
    ctx.beginPath();
    ctx.moveTo(0, H*0.9);
    ctx.quadraticCurveTo(W*0.5, H*0.84, W, H*0.92);
    ctx.lineTo(W, H); ctx.lineTo(0, H);
    ctx.closePath(); ctx.fill();
    // winding path
    ctx.strokeStyle = mode === 'night' ? 'rgba(90,95,115,0.5)' : 'rgba(232,220,190,0.85)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    if (variant === 0) {
      ctx.moveTo(W*0.45, H);
      ctx.quadraticCurveTo(W*0.5, H*0.85, W*0.68, H*0.78);
    } else {
      ctx.moveTo(W*0.6, H);
      ctx.quadraticCurveTo(W*0.55, H*0.86, W*0.3, H*0.79);
    }
    ctx.stroke();

    // trees — round canopies with trunks, different cluster per pane
    const treeSpots = variant === 0
      ? [[0.1, 0.78, 1.1], [0.34, 0.75, 0.85], [0.52, 0.78, 0.6], [0.95, 0.77, 0.95]]
      : [[0.5, 0.77, 1.0], [0.72, 0.75, 1.2], [0.92, 0.78, 0.7], [0.18, 0.79, 0.55]];
    treeSpots.forEach(([tx, ty, s]) => {
      const x = tx*W, y = ty*H;
      ctx.fillStyle = p.trunk;
      ctx.fillRect(x - 5*s, y - 30*s, 10*s, 34*s);
      ctx.fillStyle = p.canopy;
      ctx.beginPath(); ctx.ellipse(x, y - 52*s, 36*s, 32*s, 0, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x - 24*s, y - 38*s, 24*s, 20*s, 0, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 24*s, y - 40*s, 24*s, 20*s, 0, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = p.canopyHi;
      ctx.beginPath(); ctx.ellipse(x - 10*s, y - 58*s, 18*s, 13*s, 0, 0, Math.PI*2); ctx.fill();
    });

    // birds (day) — tiny accents
    if (mode === 'morning' || mode === 'afternoon') {
      ctx.strokeStyle = 'rgba(50,60,70,0.6)';
      ctx.lineWidth = 2.5;
      const birdSpots = variant === 0
        ? [[0.45, 0.2], [0.5, 0.24], [0.41, 0.26]]
        : [[0.6, 0.3], [0.66, 0.33]];
      birdSpots.forEach(([bx, by]) => {
        const x = bx*W, y = by*H;
        ctx.beginPath();
        ctx.moveTo(x - 8, y); ctx.quadraticCurveTo(x - 3, y - 5, x, y);
        ctx.quadraticCurveTo(x + 3, y - 5, x + 8, y);
        ctx.stroke();
      });
    }
  }

  // expose helper
  return {
    init,
    updateWindow(state, mode) {
      (state.windowTexes || [{ tex: state.windowTex, variant: 0 }]).forEach(({ tex, variant }) => {
        const c = tex.source.data;
        const ctx = c.getContext('2d');
        drawWindowScene(ctx, c.width, c.height, mode, variant);
        tex.needsUpdate = true;
      });

      // also adjust lighting
      const presets = {
        // back / back_i = the level bounce light that reaches the back wall and the door
        morning:   { amb: 0xfff4dc, amb_i: 0.42, key: 0xffc890, key_i: 1.05, fill: 0xaec9e0, fill_i: 0.30,
                     hemi_i: 0.40, pts: 0.30, spot: 0.45, ray: 0.08, dust: 0.32, bg: '#2b2d1f',
                     back: 0xffe8c4, back_i: 0.32 },
        afternoon: { amb: 0xfff6e0, amb_i: 0.45, key: 0xffd8a0, key_i: 1.2,  fill: 0xaec9e0, fill_i: 0.30,
                     hemi_i: 0.40, pts: 0.25, spot: 0.50, ray: 0.10, dust: 0.32, bg: '#2a2d1d',
                     back: 0xffeccc, back_i: 0.34 },
        dusk:      { amb: 0xf0c0a0, amb_i: 0.34, key: 0xff8a60, key_i: 0.85, fill: 0xc8a8d8, fill_i: 0.22,
                     hemi_i: 0.32, pts: 0.65, spot: 0.70, ray: 0.12, dust: 0.26, bg: '#231a22',
                     back: 0xffc8a0, back_i: 0.30 },
        // night = evening study session: lights ON, warm and cozy, moonlight through the window
        night:     { amb: 0xffe2b8, amb_i: 0.34, key: 0x96a8d8, key_i: 0.30, fill: 0xffd8a8, fill_i: 0.28,
                     hemi_i: 0.30, pts: 1.05, spot: 0.95, ray: 0.03, dust: 0.14, bg: '#16120c',
                     back: 0xffdcae, back_i: 0.30 },
      };
      const p = presets[mode] || presets.afternoon;
      state.ambient.color.set(p.amb); state.ambient.intensity = p.amb_i;
      state.key.color.set(p.key); state.key.intensity = p.key_i;
      state.fill.color.set(p.fill); state.fill.intensity = p.fill_i;
      state.hemi.intensity = p.hemi_i;
      if (state.backFill) { state.backFill.color.set(p.back); state.backFill.intensity = p.back_i; }
      if (state.boardSpot) state.boardSpot.intensity = p.spot;
      (state.pointLights || []).forEach((pl, i) => { pl.intensity = p.pts * (i < 3 ? 1 : 0.7); });
      state.rayBase = p.ray;
      if (state.dustMat) state.dustMat.opacity = Math.min(state.dustBase, p.dust);
      state.scene.background.set(p.bg);
      state.scene.fog.color.set(p.bg);
    },
    updateAccent(state, accentHex) {
      state.accentHex = accentHex;
      // rebuild textures that reference the accent
      const newWB = whiteboardTexture(accentHex);
      state.wbTex.image = newWB.image; state.wbTex.needsUpdate = true;
      const lb = state.interactive.find(o => o.userData.hit === 'leftboard');
      if (lb) lb.material.map = nameBoardTexture(accentHex);
      if (state.sideDesk && state.sideDesk.setAccent) state.sideDesk.setAccent(accentHex);
      // right contact display is baked cards — no accent-driven texture to update
      const bl = state.interactive.find(o => o.userData.hit === 'bulletin');
      if (bl) bl.material.map = bulletinTexture(accentHex);
      const lp = state.interactive.find(o => o.userData.hit === 'laptop');
      if (lp) lp.material.map = laptopScreenTexture(accentHex);
      const pp = state.interactive.find(o => o.userData.hit === 'assignment');
      if (pp) {
        const m = Array.isArray(pp.material) ? pp.material[2] : pp.material;
        m.map = paperTexture(accentHex);
        m.needsUpdate = true;
      }
    },
  };
})();
