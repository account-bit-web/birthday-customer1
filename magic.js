/* Magic layer: heart lanterns, fireflies that follow her finger, tap bursts, shooting stars */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cv = document.createElement("canvas"), x = cv.getContext("2d");
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:fixed;left:0;top:0;pointer-events:none;z-index:-1";
  const top = cv.cloneNode(), tx = top.getContext("2d");
  top.style.zIndex = 8;
  document.body.append(cv, top);
  const fix = document.createElement("style");
  fix.textContent = "#zoom{margin:auto;height:fit-content;width:fit-content}";        // keeps a tapped photo in the middle
  document.head.append(fix);
  const rand = (a, b) => a + Math.random() * (b - a);
  const colors = ["255,111,156", "255,170,90", "190,120,255"];
  const glow = colors.map(c => {
    const g = document.createElement("canvas"); g.width = g.height = 64;
    const y = g.getContext("2d"), r = y.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, `rgba(${c},1)`); r.addColorStop(.3, `rgba(${c},.45)`); r.addColorStop(1, `rgba(${c},0)`);
    y.fillStyle = r; y.fillRect(0, 0, 64, 64);
    return g;
  });
  let W, H, lastY = scrollY, last = 0, slow = 0, lite = false, rings = [], sparks = [];
  const touch = {x: -999, y: -999};
  const size = () => {
    if (innerWidth === W && innerHeight <= H) return;
    const d = Math.min(devicePixelRatio || 1, 1.5);
    W = innerWidth; H = Math.max(innerHeight, H || 0); cv.width = W * d; cv.height = H * d; cv.style.width = W + "px"; cv.style.height = H + "px";
    top.width = cv.width; top.height = cv.height; top.style.width = cv.style.width; top.style.height = cv.style.height; tx.setTransform(d, 0, 0, d, 0, 0); x.setTransform(d, 0, 0, d, 0, 0);
  };
  addEventListener("resize", size); size();
  const lanterns = Array.from({length: 5}, (_, i) => ({x: rand(0, W), y: rand(0, H), s: rand(12, 24), c: i % 3, p: rand(0, 7)}));
  const flies = Array.from({length: 28}, (_, i) => ({x: rand(0, W), y: rand(0, H), c: i % 3, p: rand(0, 7)}));
  const dot = (c, px, py, s, a) => { x.globalAlpha = a; x.drawImage(glow[c], px - s, py - s, s * 2, s * 2); };
  const heart = (px, py, s, c = x) => {
    c.beginPath(); c.moveTo(px, py + s);
    c.bezierCurveTo(px - s * 1.6, py - s * .1, px - s * .7, py - s * 1.3, px, py - s * .4);
    c.bezierCurveTo(px + s * .7, py - s * 1.3, px + s * 1.6, py - s * .1, px, py + s);
    c.fill();
  };
  function frame(now) {
    const dt = Math.min(3, (now - last) / 16.7 || 1), t = now / 1000; last = now;
    slow = dt > 1.6 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 90) lite = true;            // slow phone: draw less
    x.clearRect(0, 0, W, H);
    // how far the page moved since the last picture
    const moved = (scrollY - lastY) * Math.min(1, .16 * dt); lastY += moved;
    const around = (v, m) => ((v + m) % (H + 2 * m) + H + 2 * m) % (H + 2 * m) - m;
    for (const l of lanterns) l.y = around(l.y - moved * .7, 80);
    for (const f of flies) f.y = around(f.y - moved * .4, 10);
    for (const o of rings) o.y -= moved;
    for (const o of sparks) o.y -= moved;
    for (const l of lite ? lanterns.slice(0, 2) : lanterns) {
      const beat = Math.sin(t * 2 + l.p), s = l.s * (1 + beat * .08);
      l.y = around(l.y - (.45 + l.s * .012) * dt, 80); l.x += Math.sin(t * .6 + l.p) * .5;
      dot(l.c, l.x, l.y, s * 3, .35);
      x.globalAlpha = .6; x.fillStyle = `rgb(${colors[l.c]})`; heart(l.x, l.y, s);
      x.strokeStyle = x.fillStyle; x.lineWidth = 1.2; x.beginPath(); x.moveTo(l.x, l.y + s);
      const w = Math.sin(t * 3 + l.p) * 9;
      x.bezierCurveTo(l.x + w, l.y + s * 2, l.x - w, l.y + s * 3, l.x + w * .5, l.y + s * 3.8); x.stroke();
    }
    for (const f of lite ? flies.slice(0, 12) : flies) {
      const dx = touch.x - f.x, dy = touch.y - f.y, d = Math.hypot(dx, dy);
      if (d < 180) { f.x += dx * .025 * dt; f.y += dy * .025 * dt; }
      f.x = (f.x + Math.sin(t + f.p) * .7 + W) % W; f.y = around(f.y + Math.cos(t * .8 + f.p) * .6 - .2, 10);
      dot(f.c, f.x, f.y, 9, .5 + Math.sin(t * 3 + f.p) * .4);
    }
    tx.clearRect(0, 0, W, H);
    rings = rings.filter(r => (r.life -= .022 * dt) > 0);
    for (const r of rings) {
      tx.globalAlpha = r.life; tx.strokeStyle = `rgb(${colors[r.c]})`; tx.lineWidth = 2;
      tx.beginPath(); tx.arc(r.x, r.y, (1 - r.life) * 90, 0, 7); tx.stroke();
    }
    sparks = sparks.filter(s => (s.life -= .022 * dt) > 0);
    for (const s of sparks) {
      s.x += s.vx * dt; s.y += s.vy * dt; s.vy += .07 * dt;
      tx.globalAlpha = s.life; tx.fillStyle = `rgb(${colors[s.c]})`; heart(s.x, s.y, 6 * s.life + 2, tx);
    }
    requestAnimationFrame(frame);
  }
  addEventListener("pointerdown", e => {
    touch.x = e.clientX; touch.y = e.clientY;
    const c = rand(0, 3) | 0;
    rings.push({x: touch.x, y: touch.y, c, life: 1});
    for (let i = 0; i < 10 && sparks.length < 60; i++) sparks.push({x: touch.x, y: touch.y, c, life: 1, vx: rand(-3.5, 3.5), vy: rand(-4.5, 1)});
    // keep the layer above the letter popup
    const box = e.target.closest("dialog:not(#lock):not(#zoom)");
    (box || document.body).append(top);
  }, {passive: true});
  addEventListener("pointermove", e => { touch.x = e.clientX; touch.y = e.clientY; }, {passive: true});
  addEventListener("pointerup", () => setTimeout(() => { touch.x = touch.y = -999; }, 900), {passive: true});
  document.querySelectorAll("dialog").forEach(d => d.addEventListener("close", () => document.body.append(top)));
  requestAnimationFrame(frame);
})();

/* Night sky at the top: twinkling stars, a moon and shooting stars */
(function () {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cv = document.createElement("canvas"), x = cv.getContext("2d");
  const still = document.createElement("canvas"), y = still.getContext("2d");
  cv.setAttribute("aria-hidden", "true");
  cv.style.cssText = "position:absolute;left:0;top:0;width:100%;z-index:-1;pointer-events:none";
  document.body.prepend(cv);
  const css = document.createElement("style");
  css.textContent = ".hero h1,.hero p{color:#fff3ea;text-shadow:0 2px 14px #12071f}.hero .heart{color:#ff8fab}.hero>.main{border-color:#f7b6c2}";
  document.head.append(css);
  const rand = (a, b) => a + Math.random() * (b - a);
  let W = 0, H, d, twinkle = [], shots = [], wait = 1, last = 0, seen = true;

  function build() {
    if (innerWidth === W) return;                 // ignore the address bar moving
    W = innerWidth; d = Math.min(devicePixelRatio || 1, 1.5);
    const hero = document.querySelector(".hero");
    H = Math.round((hero ? hero.offsetHeight : innerHeight) * 1.28);
    cv.width = still.width = W * d; cv.height = still.height = H * d; cv.style.height = H + "px";
    x.setTransform(d, 0, 0, d, 0, 0); y.setTransform(d, 0, 0, d, 0, 0);
    const sky = y.createLinearGradient(0, 0, 0, H);
    [[0, "#07041a"], [.4, "#1d0d36"], [.66, "#4a1740"], [.77, "#7a2c52"], [1, "rgba(242,205,205,0)"]].forEach(k => sky.addColorStop(k[0], k[1]));
    y.fillStyle = sky; y.fillRect(0, 0, W, H);
    for (let i = 0; i < 170; i++) {
      y.globalAlpha = rand(.25, .85); y.fillStyle = i % 7 ? "#fff" : "#ffd9a8";
      y.beginPath(); y.arc(rand(0, W), Math.pow(Math.random(), 1.4) * H * .68, rand(.4, 1.2), 0, 7); y.fill();
    }
    y.globalAlpha = 1;
    const mx = W * .8, my = H * .09, halo = y.createRadialGradient(mx, my, 8, mx, my, 70);
    halo.addColorStop(0, "rgba(255,236,200,.45)"); halo.addColorStop(1, "rgba(255,236,200,0)");
    y.fillStyle = halo; y.fillRect(mx - 70, my - 70, 140, 140);
    y.fillStyle = "#fff1d0"; y.beginPath(); y.arc(mx, my, 20, 0, 7); y.fill();
    y.fillStyle = "#170a2e"; y.beginPath(); y.arc(mx - 9, my - 5, 18, 0, 7); y.fill();
    twinkle = Array.from({length: 28}, () => ({x: rand(0, W), y: rand(0, H * .6), r: rand(.9, 2), p: rand(0, 7), v: rand(1, 3)}));
  }

  function draw(now) {
    const dt = Math.min(.05, (now - last) / 1000 || .016), t = now / 1000; last = now;
    if (!seen) return requestAnimationFrame(draw);   // scrolled away: no work
    x.clearRect(0, 0, W, H); x.drawImage(still, 0, 0, W, H);
    x.fillStyle = x.strokeStyle = "#fff";
    for (const s of twinkle) {
      const a = .5 + Math.sin(t * s.v + s.p) * .5;
      x.globalAlpha = a; x.beginPath(); x.arc(s.x, s.y, s.r, 0, 7); x.fill();
      x.globalAlpha = a * .5; x.fillRect(s.x - s.r * 3.5, s.y - .4, s.r * 7, .8); x.fillRect(s.x - .4, s.y - s.r * 3.5, .8, s.r * 7);
    }
    x.globalAlpha = 1;
    if ((wait -= dt) < 0) {
      wait = rand(1.2, 3.5);
      shots.push({x: rand(-.1, .7) * W, y: rand(0, .3) * H, vx: rand(420, 620), vy: rand(150, 280), age: 0, life: rand(.8, 1.2)});
    }
    shots = shots.filter(s => (s.age += dt) < s.life);
    for (const s of shots) {
      s.x += s.vx * dt; s.y += s.vy * dt;
      const a = Math.sin(Math.PI * s.age / s.life), tx = s.x - s.vx * .22, ty = s.y - s.vy * .22;
      const tail = x.createLinearGradient(s.x, s.y, tx, ty);
      tail.addColorStop(0, `rgba(255,255,255,${a})`); tail.addColorStop(1, "rgba(160,190,255,0)");
      x.strokeStyle = tail; x.lineWidth = 2; x.lineCap = "round";
      x.beginPath(); x.moveTo(s.x, s.y); x.lineTo(tx, ty); x.stroke();
      x.globalAlpha = a; x.beginPath(); x.arc(s.x, s.y, 1.8, 0, 7); x.fill(); x.globalAlpha = 1;
    }
    if (!calm) requestAnimationFrame(draw);
  }

  new IntersectionObserver(e => seen = e[0].isIntersecting).observe(cv);
  addEventListener("resize", build);
  document.fonts?.ready.then(() => { W = 0; build(); if (calm) draw(0); });
  build();
  requestAnimationFrame(draw);
})();
