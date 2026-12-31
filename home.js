/** Homepage: prompt box, live stage, design samples and contributors. */
(function () {
  "use strict";
  var E = window.AINEngine, S = window.AINStage, site = window.AnimateItNow;
  var $ = function (id) { return document.getElementById(id); };
  var tl = S.timeline($("heroTimeline")), input = $("heroPrompt"), status = $("heroStatus"), shown = null;

  /* ---------- Hero ---------- */
  function show(component, params) {
    shown = component;
    var host = document.createElement("div");
    host.className = "stagebox__host";
    $("heroStage").replaceChildren(host);
    // Without a colour in the prompt, the component wears the current site design.
    var built = E.build(component, params, true);
    var root = S.mount(host, built, true);
    if (params.c) { host.style.setProperty("--c", built.values.c); host.style.setProperty("--on", built.values.on); }
    if (params.c2) host.style.setProperty("--c2", built.values.c2);
    requestAnimationFrame(function () { requestAnimationFrame(function () { tl.load(root, component.id, function () { show(component, params); }); }); });
  }
  function build(text) {
    var r = E.interpret(text), link = document.createElement("a");
    if (!r.component) {
      status.textContent = "The library has nothing like that yet. ";
      link.textContent = "Ask Claude for it in the studio";
      link.href = "studio.html#p=" + encodeURIComponent(text);
      status.append(link);
      return;
    }
    if (r.params.scale == null) r.params.scale = 1.4;
    show(r.component, r.params);
    status.textContent = r.component.name + ". ";
    link.textContent = "Get the code and adjust it";
    link.href = "studio.html#p=" + encodeURIComponent(text);
    status.append(link);
  }
  $("heroForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var text = input.value.trim() || input.placeholder;
    input.value = text;
    build(text);
  });
  ["a slow wave loader in teal", "3d tilt card in tomato and gold", "text that types “ship it friday”", "button with a border beam", "toast that says “Saved”"].forEach(function (text, i) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = text;
    b.addEventListener("click", function () { input.value = text; build(text); });
    if (i) $("heroTry").append(b);
  });
  show(E.get("wave-text"), { label: "Make it move", scale: 1.7, speed: 2.4 });

  /* ---------- Library ---------- */
  $("total").textContent = E.registry.length;
  ["orbit-loader", "spotlight-card", "slide-tabs", "like-button", "aurora", "toggle", "dock", "highlight-text"].forEach(function (id) { $("picks").append(S.tile(E.get(id))); });

  /* ---------- Designs ---------- */
  var ABOUT = {
    keyframe: "An animation timeline, with diamonds and a playhead.",
    cel: "Painted film cels with ink outlines and peg holes.",
    cyanotype: "Early motion photography, printed in Prussian blue.",
    riso: "Two inks printed slightly out of register.",
    projector: "A velvet cinema with the lamp on.",
    kinetic: "A poster that shouts from across the street."
  };
  var theme = function () { return document.documentElement.getAttribute("data-theme"); };
  site.designs.forEach(function (d) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "look";
    b.setAttribute("data-set-design", d.id);
    b.setAttribute("aria-pressed", String(document.documentElement.getAttribute("data-design") === d.id));
    b.setAttribute("data-design", d.id);
    b.setAttribute("data-theme", theme());
    b.innerHTML = '<span class="look__art" aria-hidden="true"><i></i><i></i><i></i></span><strong>' + d.name + "</strong><span>" + ABOUT[d.id] + "</span>";
    $("looks").append(b);
  });
  window.addEventListener("themeChanged", function (e) {
    document.querySelectorAll(".look").forEach(function (l) { l.setAttribute("data-theme", e.detail.theme); });
  });
  // The samples need all six font files, so fetch those only when the section is near.
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      site.designs.forEach(site.loadFont);
      io.disconnect();
    }, { rootMargin: "600px" });
    io.observe($("looks"));
  }

  /* ---------- Code formats ---------- */
  var sample = E.build(E.get("orbit-loader"), {});
  var formats = { "HTML and CSS": sample.html + "\n\n" + sample.css, React: E.toReact(sample), "Agent prompt": E.toAgentPrompt(sample) };
  Object.keys(formats).forEach(function (name, i) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = name;
    b.setAttribute("aria-pressed", String(!i));
    b.addEventListener("click", function () {
      $("outTabs").querySelectorAll("button").forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
      $("outCode").textContent = formats[name];
      $("outCode").scrollTop = 0;
    });
    $("outTabs").append(b);
  });
  $("outCode").textContent = formats["HTML and CSS"];

  /* ---------- People ---------- */
  var p = window.AIN_PROJECT;
  if (p) {
    $("peopleCount").textContent = p.people.length;
    $("peopleText").textContent = "Students, first-time contributors and working engineers have merged " + p.merged + " pull requests here.";
    p.people.forEach(function (person) {
      var li = document.createElement("li"), a = document.createElement("a"), img = new Image(40, 40);
      a.href = "https://github.com/" + person[0];
      a.title = person[0];
      img.loading = "lazy"; img.alt = person[0];
      img.src = "https://avatars.githubusercontent.com/u/" + person[1] + "?s=80&v=4";
      a.append(img); li.append(a); $("faces").append(li);
    });
  }
})();
