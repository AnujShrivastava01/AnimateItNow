/**
 * Live preview and keyframe timeline, shared by the homepage, the library and the studio.
 *
 * AINStage.mount(host, built)     renders a built component inside a shadow root
 * AINStage.timeline(host)         draws a scrubbable timeline for a mounted component
 * AINStage.sandbox(host, code)    renders untrusted code in a locked-down iframe
 */
(function (scope) {
  "use strict";

  function mount(host, built, themed) {
    var shadow = host.shadowRoot || host.attachShadow({ mode: "open" });
    var hostCss = ":host { " + (themed
      ? "--c: var(--primary); --on: var(--on-primary); --c2: var(--accent); --ink: var(--text); --paper: var(--surface);"
      : "color: " + built.values.ink + ";") + " display: grid; place-items: center; }";
    shadow.innerHTML = "<style>" + hostCss + "\n" + built.css.replace(/<\//g, "<\\/") + "</style>" + built.html;
    var root = shadow.lastElementChild;
    // Registry code only. Anything generated goes through sandbox() instead.
    if (built.js) new Function("root", built.js)(root);
    return root;
  }

  /** Generated code gets no same-origin access and no network. */
  function sandbox(host, code, dark) {
    var frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-scripts");
    frame.title = "Preview of generated component";
    frame.srcdoc = '<!DOCTYPE html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'; img-src data:">' +
      "<style>html{color-scheme:" + (dark ? "dark" : "light") + "}body{min-height:100vh;margin:0;display:grid;place-items:center;font-family:system-ui,sans-serif;background:" + (dark ? "#0e0e10" : "#f4f5f7") + "}</style><style>" +
      code.css.replace(/<\/style/gi, "<\\/style") + "</style>" + code.html + "<script>" + code.js.replace(/<\/script/gi, "<\\/script") + "</" + "script>";
    host.replaceChildren(frame);
    return frame;
  }

  var HINT = {
    "magnetic-button": "Move your pointer near it.", "ripple-button": "Press it.", "confirm-button": "Press it.", "like-button": "Press it.",
    "roll-button": "Hover or focus it.", "fill-button": "Hover or focus it.", "tilt-card": "Move your pointer across it.", "spotlight-card": "Move your pointer across it.",
    "flip-card": "Hover or focus it.", "fan-cards": "Hover or focus it.", "reveal-card": "Hover or focus it.", "scramble-text": "Hover it to play it again.",
    "typewriter": "It types on its own.", "counter": "Press play to count again.", "tooltip": "Hover or focus the button.", "menu-morph": "Press it.", "dock": "Run your pointer along it.",
    "line-menu": "Hover a link.", "slide-tabs": "Choose a tab.", "accordion": "Open a question.", "toggle": "Switch it.", "check-draw": "Tick it.",
    "float-field": "Click into the field.", "search-expand": "Hover or focus it.", "rating": "Choose a star.", "confetti-button": "Press it.", "odometer": "Press play to roll it again."
  };

  function timeline(host) {
    host.classList.add("tl");
    host.innerHTML =
      '<div class="tl__bar"><button type="button" class="tl__play" aria-label="Pause"><i class="fas fa-pause" aria-hidden="true"></i></button>' +
      '<output class="tl__time">0.00s</output>' +
      '<label class="tl__rate">Speed <select aria-label="Playback speed"><option value="0.1">0.1×</option><option value="0.25">0.25×</option><option value="0.5">0.5×</option><option value="1" selected>1×</option><option value="2">2×</option></select></label></div>' +
      '<div class="tl__body"><div class="tl__rows"></div><input class="tl__scrub" type="range" min="0" max="1000" value="0" step="1" aria-label="Scrub through the animation"><div class="tl__head" aria-hidden="true"></div></div>' +
      '<p class="tl__note" hidden></p>';
    var playBtn = host.querySelector(".tl__play"), time = host.querySelector(".tl__time"), rate = host.querySelector("select"),
      body = host.querySelector(".tl__body"), rows = host.querySelector(".tl__rows"), scrub = host.querySelector(".tl__scrub"),
      head = host.querySelector(".tl__head"), note = host.querySelector(".tl__note");
    var tracks = [], length = 0, cycle = 0, mixed = false, playing = true, raf = 0, replay = null;

    function setPlaying(on) {
      playing = on;
      playBtn.setAttribute("aria-label", on ? "Pause" : "Play");
      playBtn.firstElementChild.className = on ? "fas fa-pause" : "fas fa-play";
      tracks.forEach(function (t) { t.anim.playbackRate = parseFloat(rate.value); if (on) t.anim.play(); else t.anim.pause(); });
      cancelAnimationFrame(raf);
      if (on && tracks.length) raf = requestAnimationFrame(frame);
    }

    /** Diamonds for the part of a track that falls in the visible cycle. */
    function draw() {
      rows.innerHTML = tracks.slice(0, 8).map(function (t) {
        var from = cycle * length, marks = "", first = Math.max(0, Math.floor((from - t.delay) / t.duration));
        for (var n = first; t.delay + n * t.duration <= from + length && n < first + 60; n++) {
          if (n >= t.iterations) break;
          var flip = t.direction === "reverse" || (t.direction === "alternate" && n % 2) || (t.direction === "alternate-reverse" && !(n % 2));
          t.offsets.forEach(function (o) {
            var at = (t.delay + (n + (flip ? 1 - o : o)) * t.duration - from) / length;
            if (at >= -0.0001 && at <= 1.0001) marks += '<b style="left:' + (at * 100).toFixed(2) + '%"></b>';
          });
        }
        return '<div class="tl__row"><span>' + t.label + '</span><div class="tl__track">' + marks + "</div></div>";
      }).join("");
    }

    function place(ms) {
      var t = length ? (ms % length) / length : 0;
      // Only on the playhead: on the panel it would restyle every keyframe mark, every frame.
      head.style.setProperty("--at", t);
      scrub.value = Math.round(t * 1000);
      time.textContent = ((ms % length || 0) / 1000).toFixed(2) + "s";
    }

    function frame() {
      if (!tracks[0].anim.effect || !tracks[0].anim.effect.target.isConnected) return;
      var ms = Number(tracks[0].anim.currentTime) || 0, now = Math.floor(ms / length);
      if (now !== cycle) { cycle = now; if (mixed) draw(); }
      place(ms);
      raf = requestAnimationFrame(frame);
    }

    function seek() {
      if (playing) setPlaying(false);
      var ms = cycle * length + (Math.min(999.9, scrub.value) / 1000) * length;
      tracks.forEach(function (t) { t.anim.currentTime = ms; });
      place(ms);
    }

    function load(root, id, onReplay) {
      cancelAnimationFrame(raf);
      replay = onReplay;
      cycle = 0;
      var found = root && root.getAnimations ? root.getAnimations({ subtree: true }).filter(function (a) { return a instanceof CSSAnimation && a.effect.getComputedTiming().duration > 0; }) : [];
      tracks = found.map(function (anim) {
        var timing = anim.effect.getComputedTiming(), props = {}, offsets = [];
        anim.effect.getKeyframes().forEach(function (k) {
          offsets.push(k.computedOffset);
          Object.keys(k).forEach(function (p) { if (!/^(offset|computedOffset|easing|composite)$/.test(p)) props[p] = 1; });
        });
        var names = Object.keys(props).filter(function (p) { return !/^border.+Radius$/.test(p); });
        if (names.length < Object.keys(props).length) names.unshift("borderRadius");
        names = names.map(function (p) { return p.replace(/[A-Z]/g, function (c) { return "-" + c.toLowerCase(); }); });
        return { anim: anim, duration: timing.duration, delay: timing.delay, iterations: timing.iterations, direction: timing.direction, offsets: offsets, label: names.join(", ") };
      }).sort(function (a, b) { return b.duration - a.duration; });
      length = tracks.length ? tracks[0].duration : 0;
      mixed = tracks.some(function (t) { return t.duration !== length || t.direction.indexOf("alternate") === 0; });
      // A lone caret blink is not worth a timeline.
      if (id === "typewriter") tracks = [];
      body.hidden = !tracks.length;
      note.hidden = !!tracks.length;
      rate.parentElement.hidden = time.hidden = !tracks.length;
      if (!tracks.length) {
        var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        note.textContent = still ? "Your system asks for reduced motion, so previews stay still." : id && HINT[id] ? "This one reacts to you. " + HINT[id] : "No looping keyframes here, so there is nothing to scrub.";
        playBtn.setAttribute("aria-label", "Replay");
        playBtn.firstElementChild.className = "fas fa-rotate-right";
        head.style.removeProperty("--at");
        return;
      }
      draw();
      setPlaying(true);
    }

    playBtn.addEventListener("click", function () { if (tracks.length) setPlaying(!playing); else if (replay) replay(); });
    rate.addEventListener("change", function () { tracks.forEach(function (t) { t.anim.playbackRate = parseFloat(rate.value); }); });
    scrub.addEventListener("input", seek);
    return { load: load };
  }

  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text; area.style.position = "fixed"; area.style.opacity = "0";
      document.body.appendChild(area); area.select();
      var ok = document.execCommand("copy"); area.remove();
      ok ? resolve() : reject(new Error("copy failed"));
    });
  }
  /** Copies, then shows the result on the button itself. */
  function copyFrom(button, text) {
    var label = button.querySelector("span") || button, before = button.dataset.label || label.textContent;
    button.dataset.label = before;
    return copy(text).then(function () { label.textContent = "Copied"; }, function () { label.textContent = "Copy blocked by browser"; })
      .then(function () { clearTimeout(button._t); button._t = setTimeout(function () { label.textContent = before; }, 1600); });
  }

  /** Library tile. The component runs only while the tile is on screen. */
  function tile(component) {
    var E = scope.AINEngine, el = document.createElement("article");
    el.className = "tile";
    el.innerHTML = '<div class="tile__view"></div><div class="tile__foot"><h3><a></a></h3><button type="button" class="tile__copy">Copy</button><p></p></div>';
    var view = el.firstElementChild, link = el.querySelector("a"), btn = el.querySelector("button");
    link.textContent = component.name;
    link.href = "studio.html#id=" + component.id;
    el.querySelector("p").textContent = component.description;
    btn.setAttribute("aria-label", "Copy the code for " + component.name);
    btn.addEventListener("click", function () {
      var style = getComputedStyle(document.documentElement), read = function (n) { return style.getPropertyValue(n).trim(); };
      copyFrom(btn, E.toDocument(E.build(component, { c: read("--primary"), c2: read("--accent") })));
    });
    observe(el, function (visible) {
      if (!visible) { view.replaceChildren(); return; }
      var host = document.createElement("div");
      host.className = "tile__host";
      view.replaceChildren(host);
      var root = mount(host, E.build(component, { scale: 0.85 }, true), true), room = view.clientHeight - 28;
      if (root.offsetHeight > room) root.style.zoom = room / root.offsetHeight;
    });
    return el;
  }
  var seen = new WeakMap(), watcher = "IntersectionObserver" in scope && new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      // Keep a tile alive while someone is using it with the keyboard.
      if (!e.isIntersecting && e.target.contains(document.activeElement)) return;
      seen.get(e.target)(e.isIntersecting);
    });
  }, { rootMargin: "120px" });
  function observe(el, fn) { if (watcher) { seen.set(el, fn); watcher.observe(el); } else fn(true); }

  scope.AINStage = { tile: tile, observe: observe, mount: mount, sandbox: sandbox, timeline: timeline, copyFrom: copyFrom };
})(window);
