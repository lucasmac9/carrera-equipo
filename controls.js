(function () {
  var lanes = Array.prototype.slice.call(document.querySelectorAll(".lane"));
  if (!lanes.length) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var base = lanes.map(function (el) {
    return { el: el, lvl: +el.dataset.lvl, p: parseFloat(el.style.getPropertyValue("--p")) || 0, css: el.style.getPropertyValue("--p") };
  });
  var btn = function (sel) { return document.querySelector(sel); };
  var bRace = btn('[data-act="race"]'), bPause = btn('[data-act="pause"]'), bRot = btn('[data-act="rotate"]');
  var bStates = Array.prototype.slice.call(document.querySelectorAll('[data-act="state"]'));
  var rotTimer = null, rotK = 0, paused = false, raf = 0, preview = 0;

  function setPressed(b, v) { b.setAttribute("aria-pressed", v ? "true" : "false"); }
  function applyLevels() {
    base.forEach(function (b) {
      var l = b.lvl;
      if (preview) l = preview;
      else if (rotTimer) l = ((b.lvl - 1 + rotK) % 5) + 1;
      b.el.dataset.lvl = l;
    });
  }
  function showState(n) {
    bStates.forEach(function (x) { setPressed(x, +x.dataset.l === n); });
  }
  function stopRotate() { if (rotTimer) { clearInterval(rotTimer); rotTimer = null; } setPressed(bRot, false); }
  function setPreview(n) {
    stopRotate(); preview = n; showState(n); applyLevels();
  }
  function toggleRotate() {
    if (rotTimer) { stopRotate(); applyLevels(); return; }
    preview = 0; showState(0); rotK = 0; setPressed(bRot, true);
    rotTimer = setInterval(function () { rotK++; applyLevels(); }, 2400);
    rotK = 1; applyLevels();
  }
  function togglePause() {
    paused = !paused;
    document.body.classList.toggle("paused", paused);
    setPressed(bPause, paused);
    bPause.textContent = paused ? "Seguir" : "Pausa";
  }

  function ease(t) { return 0.5 - 0.5 * Math.cos(Math.PI * t); }
  function setP(b, p) { b.el.style.setProperty("--p", (p).toFixed(3)); }
  function restore() { base.forEach(function (b) { if (b.css) b.el.style.setProperty("--p", b.css); else b.el.style.removeProperty("--p"); }); }

  function race() {
    cancelAnimationFrame(raf);
    var HOLD = 1300, BACK = 1400;
    var T = base.map(function (b) { return reduce ? 1 : 5200 + (+b.el.dataset.lvl - 1) * 1100; });
    var run = Math.max.apply(null, T);
    var total = run + HOLD + BACK, elapsed = 0, last = performance.now();
    bRace.textContent = "Corriendo";
    function frame(now) {
      var dt = now - last; last = now;
      if (!paused) elapsed += dt;
      base.forEach(function (b, i) {
        var p;
        if (elapsed < T[i]) p = b.p + (100 - b.p) * (reduce ? 1 : ease(elapsed / T[i]));
        else if (elapsed < run + HOLD) p = 100;
        else { var u = ease(Math.min(1, (elapsed - run - HOLD) / BACK)); p = 100 + (b.p - 100) * u; }
        setP(b, reduce && elapsed < run + HOLD ? 100 : p);
      });
      if (elapsed < total) raf = requestAnimationFrame(frame);
      else { restore(); bRace.textContent = "Correr"; }
    }
    raf = requestAnimationFrame(frame);
  }

  bRace.addEventListener("click", race);
  bPause.addEventListener("click", togglePause);
  bRot.addEventListener("click", toggleRotate);
  bStates.forEach(function (x) { x.addEventListener("click", function () { setPreview(+x.dataset.l); }); });
})();
