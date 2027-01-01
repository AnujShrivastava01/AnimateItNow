/**
 * The homepage (index.html). The first half is driven by data attributes:
 *
 *   <div data-live="toggle" data-scale="1.4" data-label="…">   a live component, running only while it is on screen
 *   <b data-stat="count|rest|people|merged|stars">             a real number from the registry or data/project.js, then /api/community
 *   <ul data-faces="9">                                        contributor pictures, all of them without a number
 *   <form data-prompt>                                         a prompt box that draws its result with show()
 */
(function () {
  "use strict";
  var E = window.AINEngine, S = window.AINStage, P = window.AIN_PROJECT || { people: [], merged: 0, stars: 0 };
  var root = document.documentElement;
  var $ = function (sel, from) { return (from || document).querySelector(sel); };
  var all = function (sel, from) { return Array.from((from || document).querySelectorAll(sel)); };
  function make(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }
  function lit() { return root.dataset.theme === "light"; }
  function calm() { return root.classList.contains("is-still") || window.matchMedia("(prefers-reduced-motion: reduce)").matches; }

  /* ---------- Shared parts ---------- */
  /** Draws a component in `view`. Without a colour in `params` it wears the site's own. */
  function draw(view, component, params) {
    var host = make("div", "h-host"), built = E.build(component, params, true);
    view.replaceChildren(host);
    var el = S.mount(host, built, true);
    if (params.c) { host.style.setProperty("--c", built.values.c); host.style.setProperty("--on", built.values.on); }
    if (params.c2) host.style.setProperty("--c2", built.values.c2);
    var fit = Math.min(1, (view.clientHeight - 16) / (el.offsetHeight || 1), (view.clientWidth - 16) / (el.offsetWidth || 1));
    if (fit < 1 && fit > 0) el.style.zoom = fit;
    return el;
  }
  /** Keeps a component running only while its box is on screen. */
  function live(view, component, params) {
    S.observe(view, function (visible) { if (visible) draw(view, component, params || {}); else view.replaceChildren(); });
  }
  function prompt(form, show, scale) {
    var input = $("input", form), status = $("[role=status]", form) || $("[role=status]");
    function run(text) {
      var r = E.interpret(text), link = make("a");
      if (!r.component) {
        status.textContent = "The library has nothing like that yet. ";
        link.textContent = "Have AI write it";
        link.href = "pages/studio.html#ai=" + encodeURIComponent(text);
      } else {
        if (r.params.scale == null && scale) r.params.scale = scale;
        show(r.component, r.params, text);
        status.textContent = r.component.name + " is ready. ";
        link.textContent = "Adjust it in the studio";
        link.href = "pages/studio.html#p=" + encodeURIComponent(text);
      }
      status.append(link);
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      input.value = input.value.trim() || input.placeholder;
      run(input.value);
    });
  }
  function codeBox(box) {
    var tabs = make("div", "out__tabs"), pre = make("pre"), copy = make("button", "h-copy", "Copy"), built, format = "HTML and CSS";
    var formats = { "HTML and CSS": function (b) { return b.html + "\n\n" + b.css + (b.js ? "\n\n" + E.pageScript(b) : ""); }, React: E.toReact, "Agent prompt": E.toAgentPrompt };
    tabs.setAttribute("role", "group"); tabs.setAttribute("aria-label", "Format");
    pre.tabIndex = 0; copy.type = "button";
    function paint() {
      pre.textContent = formats[format](built);
      all("button[aria-pressed]", tabs).forEach(function (b) { b.setAttribute("aria-pressed", String(b.textContent === format)); });
    }
    Object.keys(formats).forEach(function (name) {
      var b = make("button", "", name);
      b.type = "button"; b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", function () { format = name; pre.scrollTop = 0; paint(); });
      tabs.append(b);
    });
    copy.addEventListener("click", function () { S.copyFrom(copy, pre.textContent); });
    tabs.append(copy); box.append(tabs, pre);
    return function (next) { built = next; paint(); };
  }

  all("[data-live]").forEach(function (view) {
    var d = view.dataset, params = { scale: +d.scale || 1 };
    if (d.label) params.label = d.label;
    if (d.speed) params.speed = +d.speed;
    if (d.c) { params.c = d.c; params.c2 = d.c2; }
    live(view, E.get(d.live), params);
  });
  function numbers() {
    all("[data-stat]").forEach(function (el) {
      el.textContent = { count: E.registry.length, rest: E.registry.length - 2, people: P.contributors || P.people.length, merged: P.merged, stars: P.stars }[el.dataset.stat];
    });
  }
  function faces() {
    all("[data-faces]").forEach(function (list) {
      list.replaceChildren.apply(list, P.people.slice(0, +list.dataset.faces || undefined).map(function (person) {
        var li = make("li"), a = make("a");
        a.href = "https://github.com/" + encodeURIComponent(person[0]);
        var img = new Image(44, 44);
        a.title = img.alt = person[0];
        img.loading = "lazy";
        img.src = "https://avatars.githubusercontent.com/u/" + Number(person[1]) + "?s=88&v=4";
        a.append(img);
        li.append(a);
        return li;
      }));
    });
  }
  numbers();
  faces();
  // The saved numbers show at once. The server's replace them, and the pictures change only if somebody is new.
  addEventListener("load", function () {
    fetch("api/community").then(function (r) { if (!r.ok) throw new Error("status " + r.status); return r.json(); }).then(function (data) {
      var had = P.people.length;
      var people = data.people.filter(function (p) { return p.commits; }).sort(function (a, b) { return b.commits - a.commits; });
      P = { contributors: data.contributors, merged: data.merged, stars: data.stars, people: people.map(function (p) { return [p.login, p.id]; }) };
      numbers();
      if (people.length !== had) faces();
    }).catch(function () {});
  });

  /** Colour buttons. `pairs` holds [name, colour, second colour]; no colour means the site's own. */
  function swatches(host, pairs, pick) {
    pairs.forEach(function (pair, i) {
      var b = make("button");
      b.type = "button"; b.title = pair[0]; b.setAttribute("aria-label", pair[0]); b.setAttribute("aria-pressed", String(!i));
      if (pair[1]) b.style.background = "linear-gradient(135deg, " + pair[1] + ", " + pair[2] + ")";
      b.addEventListener("click", function () {
        all("button", host).forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
        pick(pair);
      });
      host.append(b);
    });
  }
  function kinds() {
    var out = {};
    E.registry.forEach(function (c) { (out[c.category] = out[c.category] || []).push(c); });
    return out;
  }
  var ICONS = { Buttons: "fa-hand-pointer", Loaders: "fa-spinner", Cards: "fa-clone", Text: "fa-font", Inputs: "fa-toggle-on", Navigation: "fa-compass", Feedback: "fa-bell", Backgrounds: "fa-image" };
  function icon(name) { var el = make("i", "fas " + name); el.setAttribute("aria-hidden", "true"); return el; }
  /** Runs paint(seconds) up to `fps` times a second while `el` is on screen. Resting, it paints once. */
  function animate(el, fps, paint) {
    var on = false, last = 0, clock = 40;
    function tick(now) {
      if (!on) return;
      if (now - last >= 1000 / fps - 2) {
        if (!calm()) clock += Math.min(0.1, (now - last) / 1000);
        last = now;
        paint(clock);
      }
      requestAnimationFrame(tick);
    }
    S.observe(el, function (visible) { if (visible && !on) { on = true; requestAnimationFrame(tick); } else if (!visible) on = false; });
  }

  /* ---------- The page ---------- */
  function page() {
    dots($("#dots"));
    var now = {}, recolour = silk($("#silk")), lines = $("#lines"), soon;
    function code() {
      return 'const { build, get } = require("./js/engine.js");\n\nbuild(get("' + now.component.id + '"), ' + JSON.stringify(now.params, null, 2) + ");";
    }
    function paint() {
      draw($("#showStage"), now.component, now.params);
      recolour(now.params.c, now.params.c2);
    }
    function field(key, type, value) {
      var input = make("input");
      input.type = type; input.value = value; input.setAttribute("aria-label", { label: "Label", c: "Colour", c2: "Second colour", speed: "Seconds per cycle", radius: "Corner radius", scale: "Size" }[key]);
      if (type === "number") { input.step = key === "radius" ? 1 : 0.1; input.min = key === "radius" ? 0 : 0.1; input.max = { radius: 999, scale: 3, speed: 60 }[key]; }
      if (type === "text") { input.maxLength = 40; input.size = Math.max(6, Math.min(24, value.length)); }
      input.addEventListener("input", function () {
        if (type === "number" && !(input.value !== "" && input.checkValidity())) return;
        now.params[key] = type === "number" ? +input.value : input.value;
        clearTimeout(soon); soon = setTimeout(paint, 60);
      });
      return input;
    }
    function line() {
      var li = make("li");
      Array.prototype.forEach.call(arguments, function (part) { li.append(part); });
      lines.append(li);
    }
    function pick(component, params) {
      var v = E.resolve(component, params), hasLabel = component.html.indexOf("{{label}}") > -1;
      now = { component: component, params: {} };
      if (hasLabel) now.params.label = v.label;
      now.params.c = params.c || v.c; now.params.c2 = params.c2 || (params.c ? params.c : v.c2);
      now.params.speed = v.speed; now.params.radius = Math.min(999, v.radius); now.params.scale = v.scale;
      lines.replaceChildren();
      line(make("em", "", "const"), " { build, get } = ", make("em", "", "require"), '("./js/engine.js");');
      line("");
      line(make("b", "", "build"), '(get("' + component.id + '"), {');
      Object.keys(now.params).forEach(function (key) {
        var text = typeof now.params[key] === "string", colour = key === "c" || key === "c2";
        line("  " + key + ": ", field(key, colour ? "color" : text ? "text" : "number", now.params[key]), ",");
      });
      line("});");
      paint();
    }
    // Name, component, its two colours, settings, and darker colours for the light mode.
    var sets = [["Violet", "gradient-text", "#a78bfa", "#60a5fa", { label: "Make it move", scale: 1.5 }, "#6d3fe0", "#2563eb"], ["Ember", "orbit-loader", "#ff7a45", "#ffd166", { scale: 2 }, "#e2521b", "#f0a020"], ["Ocean", "wave-text", "#38bdf8", "#5eead4", { label: "Hello there", scale: 1.5 }, "#0369a1", "#0f766e"], ["Silver", "text-ring", "#e4e4ea", "#8d8d99", { scale: 1.1 }, "#4b4b55", "#8d8d99"], ["Forest", "morph-loader", "#34d399", "#bef264", { scale: 1.8 }, "#0b8a5c", "#65a30d"]];
    function mark(b) { all("#presets button").forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); }); }
    sets.forEach(function (s) {
      var b = make("button"), dot = make("i"), c = E.get(s[1]);
      dot.style.background = "linear-gradient(135deg, " + s[2] + ", " + s[3] + ")";
      b.type = "button";
      b.append(dot, make("b", "", s[0]), make("span", "", c.name));
      b.addEventListener("click", function () { mark(b); pick(c, Object.assign({ c: s[lit() ? 5 : 2], c2: s[lit() ? 6 : 3] }, s[4])); });
      $("#presets").append(b);
    });
    prompt($("[data-prompt]"), function (c, params) { mark(null); pick(c, Object.assign(lit() ? { c: "#6d3fe0", c2: "#2563eb" } : { c: "#a78bfa", c2: "#60a5fa" }, params, params.c && !params.c2 ? { c2: params.c } : {})); }, 1.3);
    $("#showCopy").addEventListener("click", function () { S.copyFrom(this, code()); });
    $("#presets button").click();
    // A preset has colours for each mode. Something you built yourself keeps its own.
    var was = lit();
    window.addEventListener("themeChanged", function () {
      if (was === lit()) return;
      was = lit();
      var on = $('#presets [aria-pressed="true"]');
      if (on) on.click();
    });

    var groups = kinds();
    Object.keys(groups).slice(0, 5).forEach(function (name) {
      var row = make("span"), count = make("small", "", groups[name].length);
      row.append(icon(ICONS[name]), make("b", "", name), count);
      $("#sorts").append(row);
    });

    var box = codeBox($("#pairCode")), c = E.get("tilt-card");
    function pair(p) {
      var params = { c: p[1], c2: p[2], scale: 1.25 };
      draw($("#pairStage"), c, params);
      $("#pairStage").style.setProperty("--glow", p[1]);
      box(E.build(c, params));
    }
    var colours = [["Orange", "#ff7a30", "#ffc078"], ["Teal", "#2dd4bf", "#a5f3fc"], ["Red", "#fb4b5f", "#ffb199"], ["Silver", "#c9c9d2", "#ffffff"]];
    $("#pairName").textContent = c.name;
    swatches($("#pairColours"), colours, pair);
    pair(colours[0]);
  }

  /** A sheet of dots that swells and sinks at both sides of the headline. */
  function dots(canvas) {
    var g = canvas.getContext("2d"), GAP = 11;
    animate(canvas, 30, function (t) {
      var w = canvas.clientWidth, h = canvas.clientHeight, k = Math.min(1.5, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * k) || canvas.height !== Math.round(h * k)) { canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); }
      g.setTransform(k, 0, 0, k, 0, 0);
      g.clearRect(0, 0, w, h);
      for (var x = 0; x < w; x += GAP) {
        var side = Math.pow(Math.abs(x / w - 0.5) * 2, 1.7);
        if (side < 0.06) continue;
        for (var row = 0; row < 34; row++) {
          var v = row / 33, a = x * 0.0052 + t * 0.34, lift = Math.sin(a + v * 2.2) * 46 + Math.sin(a * 0.53 - v * 3 + t * 0.2) * 34;
          var y = h * 0.34 + row * 10 + lift * (0.4 + v) - (x / w - 0.5) * 150;
          var light = Math.sin(a * 1.3 + v * 4) * 0.5 + 0.5, alpha = side * (0.2 + light * 0.95) * Math.sin(Math.PI * (0.06 + v * 0.9));
          if (alpha < 0.05) continue;
          g.globalAlpha = Math.min(1, alpha);
          g.fillStyle = light > 0.62 ? (lit() ? "#6d3fe0" : "#a78bfa") : "#8b8b95";
          var size = 1.2 + light * 1;
          g.fillRect(x + Math.cos(a + v * 3) * 4, y, size, size);
        }
      }
    });
  }

  /** Folds of cloth in two colours, lit from one side. Returns a function that changes the colours. */
  function silk(canvas) {
    var gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "low-power" });
    var at = [[0.65, 0.55, 0.98], [0.38, 0.65, 0.98]], to = at;
    function rgb(hex) { return [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16) / 255; }); }
    function set(a, b) { to = [rgb(a), rgb(b)]; canvas.style.setProperty("--a", a); canvas.style.setProperty("--b", b); }
    if (!gl) { canvas.classList.add("is-flat"); return set; }
    var program = gl.createProgram();
    [[gl.VERTEX_SHADER, "#version 300 es\nvoid main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0, 1); }"],
      [gl.FRAGMENT_SHADER, ["#version 300 es", "precision highp float;", "uniform vec2 r; uniform float t; uniform vec3 a, b; uniform float day; out vec4 o;",
        "float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }",
        "float fold(vec2 q) { float w = sin(q.x * .9 + t * .11) + .6 * sin(q.y * 1.7 - t * .08 + q.x * .7); return sin(q.x * 1.9 + 1.7 * w + sin(q.y * 1.2 + t * .1)) + .3 * sin(q.x * 4.4 - q.y * 1.3 + 2.6 * w); }",
        "void main() { vec2 p = (gl_FragCoord.xy - .5 * r) / r.y, q = mat2(.9, .44, -.44, .9) * p * 1.15;",
        "  float l = clamp(.46 + (fold(q) - fold(q + vec2(.09, .04))) * 1.25, 0., 1.), m = .5 + .5 * sin(q.x * .8 + q.y + t * .05);",
        "  vec3 c = mix(a, b, m) * (.06 + 1.05 * l * l) + vec3(.2) * pow(l, 6.); c *= 1. - .35 * dot(p * vec2(.5, .8), p);",
        "  c = mix(c, mix(vec3(.98), mix(a, b, m), clamp(.1 + .75 * (1. - l) + .2 * pow(1. - l, 3.), 0., 1.)), day);",
        "  o = vec4(c + (hash(gl_FragCoord.xy + fract(t)) - .5) * .035, 1); }"].join("\n")]].forEach(function (s) {
      var shader = gl.createShader(s[0]);
      gl.shaderSource(shader, s[1]); gl.compileShader(shader); gl.attachShader(program, shader);
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { canvas.classList.add("is-flat"); return set; }
    gl.useProgram(program);
    var u = {};
    ["r", "t", "a", "b", "day"].forEach(function (n) { u[n] = gl.getUniformLocation(program, n); });
    animate(canvas, 30, function (t) {
      var w = Math.round(canvas.clientWidth * 0.6), h = Math.round(canvas.clientHeight * 0.6), ease = calm() ? 1 : 0.08;
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
      at = at.map(function (c, i) { return c.map(function (v, j) { return v + (to[i][j] - v) * ease; }); });
      gl.uniform2f(u.r, w, h); gl.uniform1f(u.t, t); gl.uniform1f(u.day, lit() ? 1 : 0); gl.uniform3fv(u.a, at[0]); gl.uniform3fv(u.b, at[1]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    });
    return set;
  }

  page();
})();
