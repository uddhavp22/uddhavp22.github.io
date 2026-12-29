/* Planner demo for the robot world models project page.
   A gripper pushes a block to a goal by imagining futures with the table's physics,
   scoring them, and playing the start of the best one. Same table rules as the course. */
(function () {
  "use strict";
  var root = document.getElementById("rwm-demo");
  if (!root) return;
  var q = function (name) { return root.querySelector('[data-rwm="' + name + '"]'); };
  var canvas = root.querySelector("canvas"), ctx = canvas.getContext("2d");
  var elN = q("futures"), elH = q("ahead"), outN = q("futures-out"), outH = q("ahead-out");
  var elStatus = q("status"), elCount = q("count"), btnNew = q("new"), btnPause = q("pause");

  var R_A = 0.06, R_B = 0.085, SPEED = 0.035, SKIP = 5, DONE = 0.025, STEP_MS = 1000 / 24;
  var COUNTS = [1, 2, 4, 8, 16, 32, 64, 128], MAX_DRAWN = 40;

  var s = [0.2, 0.75, 0.45, 0.5], goal = [0.75, 0.3];
  var warm = null, action = [0, 0], stepsLeft = 0, futures = [], best = null;
  var mode = "thinking", decisions = 0, imagined = 0, drag = null, visible = true;
  var running = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }
  function randn() { return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random()); }

  // contact: the gripper shoves the block out along the line between them,
  // walls stop the block, and a stuck block stops the gripper
  function contact(t) {
    var min = R_A + R_B, dx = t[2] - t[0], dy = t[3] - t[1], d = Math.hypot(dx, dy);
    if (d < min) { if (d < 1e-6) { dx = 1; dy = 0; d = 1; } t[2] += dx / d * (min - d); t[3] += dy / d * (min - d); }
    t[2] = clamp(t[2], R_B, 1 - R_B); t[3] = clamp(t[3], R_B, 1 - R_B);
    dx = t[0] - t[2]; dy = t[1] - t[3]; d = Math.hypot(dx, dy);
    if (d < min && d > 1e-6) { t[0] += dx / d * (min - d); t[1] += dy / d * (min - d); }
    t[0] = clamp(t[0], R_A, 1 - R_A); t[1] = clamp(t[1], R_A, 1 - R_A);
  }
  function step(t, ax, ay) {
    var mx = clamp(ax, -1, 1) * SPEED / 2, my = clamp(ay, -1, 1) * SPEED / 2;
    for (var k = 0; k < 2; k++) {
      t[0] = clamp(t[0] + mx, R_A, 1 - R_A); t[1] = clamp(t[1] + my, R_A, 1 - R_A);
      contact(t);
    }
  }

  // play a plan in imagination. the score is the block's distance to the goal, averaged over the future
  function imagine(plan, H, keepPath) {
    var t = s.slice(), total = 0, path = keepPath ? [t[0], t[1]] : null;
    for (var b = 0; b < H; b++) {
      for (var k = 0; k < SKIP; k++) { step(t, plan[2 * b], plan[2 * b + 1]); if (path) path.push(t[0], t[1]); }
      total += dist(t[2], t[3], goal[0], goal[1]);
    }
    return { cost: total / H, path: path, end: [t[2], t[3]], plan: plan };
  }

  function decide() {
    var N = COUNTS[+elN.value], H = +elH.value, D = 2 * H, i, j, r;
    var rounds = N >= 12 ? 3 : 1, base = Math.floor(N / rounds);              // N futures in all, over 1 or 3 rounds
    var mean = new Float64Array(D), sd = new Float64Array(D).fill(0.8);
    var here = dist(s[2], s[3], goal[0], goal[1]);
    best = { cost: here, path: null, end: [s[2], s[3]], plan: new Float64Array(D), still: true };
    if (warm) {                                              // last decision's plan, moved one block earlier
      for (i = 0; i < D; i++) mean[i] = i + 2 < warm.length ? warm[i + 2] : 0;
      var w = imagine(Float64Array.from(mean), H, true);
      if (w.cost < best.cost - 1e-6) best = w;
    }
    futures = [];
    for (r = 0; r < rounds; r++) {
      var tried = [], per = base + (r === 0 ? N - base * rounds : 0);
      for (j = 0; j < per; j++) {
        var plan = new Float64Array(D);
        for (i = 0; i < D; i++) plan[i] = clamp(mean[i] + sd[i] * randn(), -1, 1);
        tried.push(imagine(plan, H, true));
      }
      tried.sort(function (a, b) { return a.cost - b.cost; });
      if (tried[0].cost < best.cost - 1e-6) best = tried[0];
      if (r === rounds - 1) futures = tried.slice(0, MAX_DRAWN);
      var moved = tried.filter(function (f) { return f.cost < here - 1e-6; });
      if (per >= 4 && moved.length >= 2) {                   // move the guesses towards the best ones
        var elite = moved.slice(0, Math.max(2, Math.ceil(per / 5)));
        for (i = 0; i < D; i++) {
          var m = 0, v = 0;
          for (j = 0; j < elite.length; j++) m += elite[j].plan[i];
          m /= elite.length;
          for (j = 0; j < elite.length; j++) v += Math.pow(elite[j].plan[i] - m, 2);
          mean[i] = m; sd[i] = Math.max(Math.sqrt(v / elite.length), 0.15);
        }
      }
    }
    decisions += 1; imagined += N;
    warm = best.still ? null : best.plan;
    action = [best.plan[0], best.plan[1]]; stepsLeft = SKIP;
    mode = best.still ? "waiting" : "pushing";
    report(N);
  }

  function report(n) {
    var word = n === 1 ? " future" : " futures";
    if (mode === "done") elStatus.textContent = "The block is on the goal. Drag the block or the goal to go again.";
    else if (mode === "waiting") elStatus.textContent = n === 1
      ? "The one imagined future did not move the block closer, so the gripper waits."
      : "None of the " + n + word + " moved the block closer, so the gripper waits.";
    else if (mode === "pushing") elStatus.textContent = "The best of " + n + word + " leaves the block " +
      dist(best.end[0], best.end[1], goal[0], goal[1]).toFixed(2) + " table widths from the goal.";
    else elStatus.textContent = "Drag the block, the gripper or the goal.";
    elCount.textContent = decisions + (decisions === 1 ? " decision, " : " decisions, ") + imagined.toLocaleString() + " futures imagined";
  }

  function restart() { warm = null; stepsLeft = 0; futures = []; best = null; mode = "thinking"; }
  function newTable() {
    var r = function () { return 0.22 + 0.56 * Math.random(); };
    do { s = [r(), r(), r(), r()]; goal = [r(), r()]; }
    while (dist(s[0], s[1], s[2], s[3]) < 0.25 || dist(s[2], s[3], goal[0], goal[1]) < 0.3);
    decisions = 0; imagined = 0; restart(); report(0);
  }

  function tick() {
    if (drag) return;
    if (dist(s[2], s[3], goal[0], goal[1]) < DONE) {
      if (mode !== "done") { mode = "done"; futures = []; best = null; report(0); }
      return;
    }
    if (stepsLeft === 0) decide();
    step(s, action[0], action[1]); stepsLeft -= 1;
  }

  // ---------- drawing ----------
  var css = getComputedStyle(root);
  var INK = css.getPropertyValue("--text").trim() || "#3d2b1f", ACCENT = css.getPropertyValue("--accent").trim() || "#b5451b";
  var MUTED = css.getPropertyValue("--text-muted").trim() || "#8b7355";
  function line(path, W) {
    ctx.beginPath(); ctx.moveTo(path[0] * W, path[1] * W);
    for (var i = 2; i < path.length; i += 2) ctx.lineTo(path[i] * W, path[i + 1] * W);
    ctx.stroke();
  }
  function disc(x, y, r, W) { ctx.beginPath(); ctx.arc(x * W, y * W, r * W, 0, 2 * Math.PI); }
  function draw() {
    var W = canvas.width, px = W / canvas.clientWidth || 1, i;
    ctx.clearRect(0, 0, W, W);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.strokeStyle = INK; ctx.globalAlpha = 0.13; ctx.lineWidth = 1 * px;
    for (i = 0; i < futures.length; i++) if (futures[i] !== best) line(futures[i].path, W);
    ctx.globalAlpha = 1;
    ctx.setLineDash([6 * px, 5 * px]); ctx.strokeStyle = ACCENT; ctx.lineWidth = 1.5 * px;
    disc(goal[0], goal[1], R_B, W); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = MUTED; ctx.font = "italic " + 13 * px + "px Lora, Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("goal", goal[0] * W, (goal[1] + R_B) * W + 16 * px);
    if (best && best.path) {
      ctx.strokeStyle = INK; ctx.globalAlpha = 0.75; ctx.lineWidth = 2 * px; line(best.path, W);
      ctx.strokeStyle = ACCENT; ctx.globalAlpha = 0.55; ctx.lineWidth = 1.5 * px;
      disc(best.end[0], best.end[1], R_B, W); ctx.stroke(); ctx.globalAlpha = 1;
    }
    ctx.fillStyle = ACCENT; disc(s[2], s[3], R_B, W); ctx.fill();
    ctx.fillStyle = INK; disc(s[0], s[1], R_A, W); ctx.fill();
  }
  function fit() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr);
    if (w && canvas.width !== w) { canvas.width = w; canvas.height = w; }
    draw();
  }

  // ---------- dragging ----------
  function at(e) { var b = canvas.getBoundingClientRect(); return [(e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height]; }
  function hit(p, slop) {
    var c = [["block", s[2], s[3], R_B], ["gripper", s[0], s[1], R_A], ["goal", goal[0], goal[1], R_B]], found = null, d0 = 1e9;
    c.forEach(function (o) { var d = dist(p[0], p[1], o[1], o[2]); if (d < o[3] + slop && d < d0) { d0 = d; found = o[0]; } });
    return found;
  }
  function moveTo(what, p) {
    if (what === "goal") { goal = [clamp(p[0], R_B, 1 - R_B), clamp(p[1], R_B, 1 - R_B)]; return; }
    if (what === "block") {
      s[2] = clamp(p[0], R_B, 1 - R_B); s[3] = clamp(p[1], R_B, 1 - R_B);
      var dx = s[0] - s[2], dy = s[1] - s[3], d = Math.hypot(dx, dy) || 1, min = R_A + R_B;
      if (d < min) { s[0] = clamp(s[0] + dx / d * (min - d), R_A, 1 - R_A); s[1] = clamp(s[1] + dy / d * (min - d), R_A, 1 - R_A); }
      return;
    }
    var tx = clamp(p[0], R_A, 1 - R_A), ty = clamp(p[1], R_A, 1 - R_A);        // the gripper pushes the block as you drag it
    for (var k = 0; k < 12; k++) {
      var gx = tx - s[0], gy = ty - s[1], g = Math.hypot(gx, gy); if (g < 1e-4) break;
      var f = Math.min(1, 0.02 / g); s[0] += gx * f; s[1] += gy * f; contact(s);
    }
  }
  canvas.addEventListener("pointerdown", function (e) {
    var p = at(e), what = hit(p, e.pointerType === "touch" ? 0.05 : 0.015); if (!what) return;
    drag = { what: what, dx: 0, dy: 0 };
    var o = what === "goal" ? goal : what === "block" ? [s[2], s[3]] : [s[0], s[1]];
    drag.dx = o[0] - p[0]; drag.dy = o[1] - p[1];
    canvas.setPointerCapture(e.pointerId); canvas.classList.add("rwm-dragging"); restart(); draw();
  });
  canvas.addEventListener("pointermove", function (e) {
    var p = at(e);
    if (!drag) { canvas.style.cursor = hit(p, 0.015) ? "grab" : ""; return; }
    moveTo(drag.what, [p[0] + drag.dx, p[1] + drag.dy]); draw();
  });
  function drop() { if (!drag) return; drag = null; canvas.classList.remove("rwm-dragging"); restart(); report(0); }
  canvas.addEventListener("pointerup", drop); canvas.addEventListener("pointercancel", drop);
  canvas.addEventListener("touchstart", function (e) {            // only block page scrolling when a finger lands on something
    var t = e.touches[0]; if (t && hit(at(t), 0.05)) e.preventDefault();
  }, { passive: false });

  // ---------- controls ----------
  function labels() {
    outN.textContent = COUNTS[+elN.value];
    outH.textContent = (+elH.value * SKIP) + " steps";
  }
  elN.addEventListener("input", function () { labels(); restart(); });
  elH.addEventListener("input", function () { labels(); restart(); });
  btnNew.addEventListener("click", function () { newTable(); draw(); });
  btnPause.addEventListener("click", function () { running = !running; btnPause.textContent = running ? "pause" : "play"; });

  if (window.IntersectionObserver) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(canvas);
  if (window.ResizeObserver) new ResizeObserver(fit).observe(canvas); else window.addEventListener("resize", fit);

  var last = 0, owed = 0;
  function frame(now) {
    var dt = Math.min(now - last, 200); last = now;
    if (running && visible && !document.hidden) {
      owed += dt;
      while (owed >= STEP_MS) { tick(); owed -= STEP_MS; }
    }
    draw(); requestAnimationFrame(frame);
  }
  root.classList.add("rwm-ready");
  btnPause.textContent = running ? "pause" : "play";
  labels(); report(0); fit(); requestAnimationFrame(frame);
})();
