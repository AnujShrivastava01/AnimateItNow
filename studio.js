/** Studio page: prompt in, live component and code out. */
(function () {
  "use strict";
  var E = window.AINEngine, S = window.AINStage;
  var $ = function (id) { return document.getElementById(id); };
  var prompt = $("prompt"), stage = $("stage"), controls = $("controls"), status = $("status"), codeBox = $("code");
  var tl = S.timeline($("timeline"));
  var tabsBox = document.querySelector(".code__tabs");
  var component = null, params = {}, generated = null, tab = "HTML", running = null;

  var HINTS = {
    local: "Matches your words to " + E.registry.length + " library components. Free, instant and offline.",
    claude: "Writes something new. Runs on your own API key, which goes only to Anthropic and is forgotten when you close this page."
  };

  /* ---------- Output ---------- */
  function current() {
    if (generated) return generated;
    return E.build(component, params);
  }
  function files() {
    var b = current(), out = { HTML: b.html, CSS: b.css };
    if (b.js) out.JavaScript = generated ? b.js : E.pageScript(b);
    if (!generated) out.React = E.toReact(b);
    out["Full page"] = page(b);
    return out;
  }
  function page(b) {
    return generated ? E.toDocument({ id: "generated", name: b.name, html: b.html, css: b.css, js: "", values: { dark: params.dark } })
      .replace("</body>", function () { return (b.js ? "<script>\n" + b.js + "\n</" + "script>\n" : "") + "</body>"; }) : E.toDocument(b);
  }

  function highlight(text) {
    var esc = function (s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;"); };
    var re = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("[^"\n]*"|`[^`]*`)|(@[\w-]+|\b(?:const|let|function|return|if|import|export|from|new)\b|<\/?[A-Za-z][\w-]*)|(--[\w-]+)|(#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|s|ms|deg|turn|%|em)?)/g;
    var html = "", last = 0, m;
    while ((m = re.exec(text))) {
      html += esc(text.slice(last, m.index)) + '<span class="k' + [1, 2, 3, 4, 5].find(function (i) { return m[i] !== undefined; }) + '">' + esc(m[0]) + "</span>";
      last = m.index + m[0].length;
    }
    return html + esc(text.slice(last));
  }

  function renderCode() {
    var all = files();
    if (!all[tab]) tab = "HTML";
    tabsBox.replaceChildren.apply(tabsBox, Object.keys(all).map(function (name) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = name;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", String(name === tab));
      b.tabIndex = name === tab ? 0 : -1;
      b.addEventListener("click", function () { tab = name; renderCode(); });
      return b;
    }));
    codeBox.innerHTML = highlight(all[tab]);
    codeBox.setAttribute("aria-label", tab + " code");
  }

  function renderStage() {
    stage.classList.toggle("is-dark", !!params.dark);
    $("stageName").textContent = current().name;
    if (generated) {
      S.sandbox(stage, generated, params.dark);
      tl.load(null, null, renderStage);
      return;
    }
    var host = document.createElement("div");
    host.className = "stagebox__host";
    stage.replaceChildren(host);
    var root = S.mount(host, current());
    // Two frames: the first lays the component out, the second has its animations running.
    requestAnimationFrame(function () { requestAnimationFrame(function () { tl.load(root, component.id, renderStage); }); });
  }

  function fillControls() {
    controls.classList.toggle("is-generated", !!generated);
    if (generated) { controls.elements.dark.checked = !!params.dark; return; }
    var v = E.resolve(component, params), f = controls.elements, d = component.defaults;
    f.c.value = v.c; f.c2.value = v.c2; f.label.value = v.label; f.dark.checked = v.dark;
    f.speed.min = Math.max(0.05, Math.round(d.speed * 20) / 100);
    f.speed.max = Math.max(d.speed * 4, v.speed);
    f.speed.value = v.speed; f.radius.value = Math.min(60, v.radius); f.scale.value = v.scale;
    labels();
  }
  function labels() {
    var f = controls.elements;
    f.speed.previousElementSibling.textContent = Number(f.speed.value).toFixed(2) + "s";
    f.radius.previousElementSibling.textContent = f.radius.value === "60" ? "Full" : f.radius.value + "px";
    f.scale.previousElementSibling.textContent = Math.round(f.scale.value * 100) + "%";
  }

  function link() {
    var q = new URLSearchParams();
    q.set("id", component.id);
    ["c", "c2", "speed", "radius", "scale", "label"].forEach(function (k) { if (params[k] != null) q.set(k, params[k]); });
    if (params.dark) q.set("dark", "1");
    return "#" + q.toString();
  }
  function render(keepControls) {
    if (!keepControls) fillControls();
    renderStage();
    renderCode();
    $("linkBtn").hidden = !!generated;
    try { history.replaceState(null, "", generated ? location.pathname + location.search : link()); } catch (e) {}
  }

  /* ---------- Prompt ---------- */
  function say(text, bad) { status.textContent = text; status.classList.toggle("is-bad", !!bad); }
  function offer(list, intro) {
    var box = $("also");
    box.replaceChildren();
    if (!list.length) return;
    box.append(intro);
    list.forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.textContent = c.name;
      b.addEventListener("click", function () { component = c; generated = null; render(); say("Showing " + c.name.toLowerCase() + "."); });
      box.append(b);
    });
  }

  function buildLocal(text) {
    var r = E.interpret(text);
    if (!r.component) {
      say("Nothing in the library matches that. Try one of these, or switch to Claude to have it written from scratch.", true);
      offer(["wave-loader", "tilt-card", "slide-tabs", "toast"].map(E.get), "");
      return;
    }
    component = r.component; params = r.params; generated = null;
    say("Understood: " + r.read.join(", ").toLowerCase() + ".");
    offer(r.alternatives, "Also close: ");
    render();
  }

  function buildWithClaude(text) {
    var key = $("apiKey").value.trim(), btn = $("buildBtn");
    if (running) { running.abort(); return; }
    if (!key) { say("Paste a Claude API key to use this option. You can create one in the Claude Console.", true); $("apiKey").focus(); return; }
    var me = running = new AbortController();
    btn.textContent = "Stop";
    offer([], "");
    say("Claude is planning the component.");
    var refine = $("refine").checked ? current() : null;
    if (refine && !generated) refine = { html: refine.html, css: refine.css, js: E.pageScript(refine) };
    import("./claude.js").then(function (m) {
      return m.generate({
        apiKey: key, model: $("model").value, prompt: text, current: refine, signal: me.signal,
        onProgress: function (n) { say("Writing code, " + n.toLocaleString() + " characters so far."); }
      });
    }).then(function (result) {
      generated = result;
      render();
      say("Built " + result.name + ". Read the code before you ship it.");
    }).catch(function (error) { say(error.message, true); })
      .finally(function () { running = null; btn.textContent = "Build it"; });
  }

  function engine() { return document.querySelector('input[name="engine"]:checked').value; }
  function showEngine() {
    $("engineHint").textContent = HINTS[engine()];
    $("claudeOptions").hidden = engine() !== "claude";
  }
  document.querySelectorAll('input[name="engine"]').forEach(function (r) { r.addEventListener("change", showEngine); });
  [["claude-opus-5-6", "Opus 5.6"], ["claude-sonnet-5-6", "Sonnet 5.6"], ["claude-haiku-5-5", "Haiku 5.5"]].forEach(function (m) { $("model").add(new Option(m[1], m[0])); });

  $("promptForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var text = prompt.value.trim();
    if (!text && !running) { say("Describe what you want first.", true); prompt.focus(); return; }
    if (engine() === "claude") buildWithClaude(text); else buildLocal(text);
  });
  prompt.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); $("promptForm").requestSubmit(); }
  });

  /* ---------- Controls ---------- */
  var timer;
  controls.addEventListener("submit", function (e) { e.preventDefault(); });
  controls.addEventListener("input", function (e) {
    var f = e.target;
    if (f.name === "dark") params.dark = f.checked;
    else if (f.name === "radius") params.radius = f.value === "60" ? 999 : Number(f.value);
    else if (f.name === "speed" || f.name === "scale") params[f.name] = Number(f.value);
    else params[f.name] = f.value;
    if (!generated) labels();
    clearTimeout(timer);
    timer = setTimeout(function () { render(true); }, 60);
  });
  $("resetBtn").addEventListener("click", function () { params = {}; render(); });

  /* ---------- Export ---------- */
  $("copyBtn").addEventListener("click", function () { S.copyFrom(this, files()[tab]); });
  $("agentBtn").addEventListener("click", function () { S.copyFrom(this, E.toAgentPrompt(current())); });
  $("linkBtn").addEventListener("click", function () { S.copyFrom(this, location.href.split("#")[0] + link()); });
  $("downloadBtn").addEventListener("click", function () {
    var a = document.createElement("a"), b = current();
    a.href = URL.createObjectURL(new Blob([page(b)], { type: "text/html" }));
    a.download = b.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".html";
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  $("editorBtn").addEventListener("click", function () {
    var b = current(), all = files();
    try {
      if (localStorage.getItem("animateItNowCode") && !window.confirm("The editor has saved code in it. Replace that with this component?")) return;
      localStorage.setItem("animateItNowCode", JSON.stringify({
        html: b.html, js: all.JavaScript || "",
        css: "body { min-height: 100vh; margin: 0; display: grid; place-items: center; font-family: system-ui, sans-serif; background: " + (params.dark ? "#0f1322" : "#f1f3f8") + "; }\n\n" + b.css
      }));
      location.href = "editor.html";
    } catch (e) { say("This browser blocks storage, so the editor can't receive the code. Copy it instead.", true); }
  });

  /* ---------- Start ---------- */
  function fromHash() {
    var q = new URLSearchParams(location.hash.slice(1));
    if (q.get("p")) { prompt.value = q.get("p"); buildLocal(prompt.value); if (component) return; }
    component = E.get(q.get("id")) || E.get("wave-loader");
    params = {}; generated = null;
    ["c", "c2", "label"].forEach(function (k) { if (q.get(k)) params[k] = q.get(k); });
    ["speed", "radius", "scale"].forEach(function (k) { if (q.get(k) && !isNaN(q.get(k))) params[k] = Number(q.get(k)); });
    if (q.get("dark")) params.dark = true;
    render();
  }
  window.addEventListener("hashchange", fromHash);
  showEngine();
  fromHash();
})();
