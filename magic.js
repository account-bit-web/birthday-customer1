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
  let W, H, lastY = scrollY, last = 0, slow = 0, lite = false, star = null, rings = [], sparks = [];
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
    if (!star && Math.random() < .004) star = {x: rand(0, W * .6), y: rand(0, H * .4), life: 1};
    if (star) {
      star.x += 9 * dt; star.y += 4 * dt; star.life -= .018 * dt;
      for (let i = 0; i < 10; i++) dot(1, star.x - i * 9, star.y - i * 4, 8 - i * .6, Math.max(0, star.life) * (1 - i / 10));
      if (star.life <= 0) star = null;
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
