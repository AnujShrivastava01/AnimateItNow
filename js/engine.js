/**
 * AnimateItNow prompt engine.
 *
 * Turns a sentence into a component without a network call: it scores the words
 * against the registry, then reads colours, speed, size, corners and label text.
 * It only knows the components in the registry. When nothing matches it says so
 * instead of guessing.
 *
 * Runs in the browser (window.AINEngine) and in Node (require) with no dependencies.
 */
(function (scope) {
  "use strict";
  var registry = typeof module !== "undefined" && module.exports ? require("../registry/components.js") : scope.AIN_REGISTRY;

  var COLORS = {
    red: "#d92d20", crimson: "#b3123d", tomato: "#e5482d", coral: "#ff6f59", orange: "#f27a1a", amber: "#f5a300",
    marigold: "#f2a900", gold: "#d9a514", yellow: "#ffd02b", lemon: "#ffe14a", lime: "#8ccf1f", green: "#17874b",
    emerald: "#0b8f63", mint: "#74dcb3", teal: "#0a8580", turquoise: "#1fb8b0", cyan: "#12a5c9", sky: "#4ab3f4",
    blue: "#2456e6", cobalt: "#1f3fd6", navy: "#172a66", indigo: "#4338ca", violet: "#7540e0", purple: "#8a35d6",
    lavender: "#b9a3f5", magenta: "#cc1f93", pink: "#ef5aa5", peach: "#ffb48f", rose: "#d93263", brown: "#7a4a2b",
    black: "#17171c", white: "#ffffff", grey: "#737a87", gray: "#737a87", silver: "#b9bec9"
  };
  // Too common to say anything about which component is meant.
  var NOISE = /^(a|an|the|with|and|for|that|this|in|on|of|to|my|me|make|build|create|want|need|please|component|animated|animation|effect|css|html)$/;

  function norm(text) { return " " + String(text).toLowerCase().replace(/[^a-z0-9#.\s-]/g, " ").replace(/\s+/g, " ").trim() + " "; }
  function stem(word) { return word.length > 4 ? word.replace(/(ing|ers|er|ed|es|s|y)$/, "") : word; }

  function hexToRgb(hex) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h.replace(/./g, "$&$&");
    return [0, 2, 4].map(function (i) { return parseInt(h.slice(i, i + 2), 16); });
  }
  function luminance(hex) {
    var c = hexToRgb(hex).map(function (v) { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function contrast(a, b) {
    var x = luminance(a), y = luminance(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  /** Black or white, whichever reads better on `hex`. */
  function textOn(hex) { return contrast(hex, "#ffffff") >= contrast(hex, "#111111") ? "#ffffff" : "#111111"; }

  function get(id) { return registry.find(function (c) { return c.id === id; }); }

  /** Rank components for a prompt. Highest score first; zero scores are dropped. */
  function rank(prompt) {
    var text = norm(prompt);
    var stems = text.trim().split(" ").filter(function (w) { return w && !NOISE.test(w); }).map(stem);
    return registry.map(function (c, order) {
      var score = 0;
      c.words.forEach(function (phrase, i) {
        // A component's first keywords describe it best, its last ones are generic.
        var weight = i < 3 ? 4 : i === c.words.length - 1 ? 1 : 2.5;
        if (phrase.indexOf(" ") > -1) { if (text.indexOf(" " + phrase) > -1) score += weight * 2; }
        else if (stems.indexOf(stem(phrase)) > -1) score += weight;
      });
      if (stems.indexOf(stem(c.category.toLowerCase())) > -1) score += 1.5;
      stem(c.name.toLowerCase()).split(" ").forEach(function (w) { if (!NOISE.test(w) && stems.indexOf(stem(w)) > -1) score += 1; });
      return { component: c, score: score, order: order };
    }).filter(function (r) { return r.score > 0; })
      .sort(function (a, b) { return b.score - a.score || a.order - b.order; });
  }

  /** What a search box shows for `query`: names first, then every other mention, then close matches. */
  function search(query) {
    var q = query.trim().toLowerCase();
    if (!q) return registry;
    var named = registry.filter(function (c) { return (" " + c.name.toLowerCase()).indexOf(" " + q) > -1; });
    var other = registry.filter(function (c) { return named.indexOf(c) === -1 && (c.name + " " + c.category + " " + c.description + " " + c.words.join(" ")).toLowerCase().indexOf(q) > -1; });
    var direct = named.concat(other);
    return direct.length ? direct : rank(q).map(function (r) { return r.component; });
  }

  function readColors(text) {
    var found = [];
    var re = /#(?:[0-9a-f]{6}|[0-9a-f]{3})\b|[a-z]+/g, m;
    while ((m = re.exec(text))) {
      var hit = m[0][0] === "#" ? m[0] : Object.prototype.hasOwnProperty.call(COLORS, m[0]) ? COLORS[m[0]] : null;
      if (hit && found.indexOf(hit) === -1) found.push(hit);
    }
    return found;
  }

  /**
   * @returns {{component: object|null, params: object, read: string[], alternatives: object[]}}
   * `read` lists what was understood, for showing back to the user.
   */
  function interpret(prompt) {
    var raw = String(prompt || "");
    var quoted = raw.match(/["“”]([^"“”]{1,60})["“”]/) || raw.match(/\b(?:that says|saying|labell?ed)\s+(.{1,40}?)(?=\s+(?:in|with|and|on)\b|[.,]|$)/i);
    // The label must not influence the match: a button that says "Loading" is still a button.
    var rest = quoted ? raw.replace(quoted[0], " ") : raw;
    var text = norm(rest);
    var ranked = rank(rest);
    var out = { component: ranked[0] ? ranked[0].component : null, params: {}, read: [], alternatives: ranked.slice(1, 4).map(function (r) { return r.component; }) };
    if (!out.component) return out;
    var d = out.component.defaults, p = out.params;
    out.read.push(out.component.name);

    var colors = readColors(text);
    if (colors[0]) { p.c = colors[0]; out.read.push(colors.length > 1 ? "two colours" : "one colour"); }
    if (colors[1]) p.c2 = colors[1];

    var secs = text.match(/(\d+(?:\.\d+)?)\s?(ms|s|sec|secs|seconds?)\b/);
    if (secs) { p.speed = clamp(parseFloat(secs[1]) / (secs[2] === "ms" ? 1000 : 1), 0.05, 30); out.read.push(p.speed + "s"); }
    else if (/\b(very slow|super slow|slowest)\b/.test(text)) { p.speed = d.speed * 2.6; out.read.push("very slow"); }
    else if (/\b(slow|slowly|calm|gentle|relaxed|subtle)\b/.test(text)) { p.speed = d.speed * 1.7; out.read.push("slow"); }
    else if (/\b(very fast|super fast|fastest)\b/.test(text)) { p.speed = d.speed * 0.35; out.read.push("very fast"); }
    else if (/\b(fast|quick|quickly|snappy|energetic|rapid)\b/.test(text)) { p.speed = d.speed * 0.6; out.read.push("fast"); }
    if (p.speed) p.speed = Math.round(p.speed * 100) / 100;

    if (/\b(huge|giant|massive)\b/.test(text)) { p.scale = 1.6; out.read.push("huge"); }
    else if (/\b(big|large|bigger|larger)\b/.test(text)) { p.scale = 1.3; out.read.push("large"); }
    else if (/\b(tiny|mini)\b/.test(text)) { p.scale = 0.6; out.read.push("tiny"); }
    else if (/\b(small|compact|smaller)\b/.test(text)) { p.scale = 0.8; out.read.push("small"); }

    if (/\b(pill|fully rounded)\b/.test(text)) { p.radius = 999; out.read.push("pill corners"); }
    else if (/\b(sharp|square corners|no radius|boxy)\b/.test(text)) { p.radius = 0; out.read.push("square corners"); }
    else if (/\b(rounded|soft corners)\b/.test(text)) { p.radius = 18; out.read.push("rounded corners"); }

    if (/\b(dark|night|black background|on black)\b/.test(text)) { p.dark = true; out.read.push("dark background"); }
    if (quoted) { p.label = quoted[1].trim(); out.read.push("your text"); }
    return out;
  }

  function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }
  function escapeHtml(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function safeColor(value, fallback) { return /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(value || "") ? value : fallback; }

  function resolve(component, params) {
    var p = params || {}, d = component.defaults;
    var c = safeColor(p.c, "#1f3fd6");
    return {
      c: c, c2: safeColor(p.c2, "#f2a900"), on: textOn(c),
      ink: p.dark ? "#f4f5fa" : "#14182b", paper: p.dark ? "#1c2136" : "#ffffff",
      speed: clamp(Number(p.speed) || d.speed, 0.05, 30),
      radius: clamp(p.radius == null || isNaN(p.radius) ? d.radius : Number(p.radius), 0, 999),
      scale: clamp(Number(p.scale) || 1, 0.5, 2),
      label: p.label == null || p.label === "" ? d.label : String(p.label).slice(0, 80),
      dark: !!p.dark
    };
  }

  /** Final HTML, CSS and JS for a component. `themed` leaves colours to the host page. */
  function build(component, params, themed) {
    var v = resolve(component, params), cls = "ain-" + component.id;
    var vars = [["speed", v.speed + "s"], ["radius", v.radius + "px"], ["scale", v.scale]];
    if (!themed) vars = [["c", v.c], ["on", v.on], ["c2", v.c2], ["ink", v.ink], ["paper", v.paper]].concat(vars);
    var css = "." + cls + " {\n" + vars.map(function (x) { return "  --" + x[0] + ": " + x[1] + ";"; }).join("\n") + "\n}\n" +
      component.css.replace(/&/g, "." + cls) +
      "\n\n@media (prefers-reduced-motion: reduce) {\n  ." + cls + ", ." + cls + " *, ." + cls + "::before, ." + cls + "::after, ." + cls + " *::before, ." + cls + " *::after { animation: none !important; transition: none !important; }\n}";
    return {
      id: component.id, name: component.name, values: v,
      html: component.html.replace(/&(?=[_"\s])/g, cls).replace(/\{\{label\}\}/g, function () { return escapeHtml(v.label); }),
      css: css,
      js: component.js.replace(/&(?=__)/g, cls)
    };
  }

  /** Script that runs a component's `js` for every copy on a page. */
  function pageScript(built) {
    if (!built.js) return "";
    return 'document.querySelectorAll(".ain-' + built.id + '").forEach((root) => {\n' + built.js.replace(/^(?=.)/gm, "  ") + "\n});";
  }

  function toDocument(built) {
    var v = built.values, script = pageScript(built);
    return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>' + escapeHtml(built.name) + "</title>\n<style>\nbody { min-height: 100vh; margin: 0; display: grid; place-items: center; font-family: system-ui, sans-serif; background: " + (v.dark ? "#0e0e10" : "#f4f5f7") + "; }\n\n" +
      built.css + "\n</style>\n</head>\n<body>\n" + built.html + "\n" + (script ? "<script>\n" + script + "\n</" + "script>\n" : "") + "</body>\n</html>\n";
  }

  var JSX_ATTRS = {
    "class": "className", "for": "htmlFor", tabindex: "tabIndex", viewbox: "viewBox", pathlength: "pathLength", checked: "defaultChecked",
    "stroke-width": "strokeWidth", "stroke-linecap": "strokeLinecap", "stroke-linejoin": "strokeLinejoin"
  };
  function toJsx(html) {
    return html
      .replace(/[{}]/g, function (b) { return "{'" + b + "'}"; })
      .replace(/<([a-z][a-z0-9]*)((?:\s+[^\s=>\/]+(?:="[^"]*")?)*)\s*(\/?)>/gi, function (_, tag, attrs, close) {
        var out = attrs.replace(/([^\s=]+)(?==")|([^\s="]+)(?=\s|$)(?![^"]*"(?:\s|$)(?![^\s]*="))/g, function (name) { return JSX_ATTRS[name.toLowerCase()] || name; });
        return "<" + tag + out + (close || /^(input|img|br|hr)$/i.test(tag) ? " /" : "") + ">";
      });
  }
  function toReact(built) {
    var name = built.id.replace(/(^|-)([a-z0-9])/g, function (_, __, ch) { return ch.toUpperCase(); });
    var jsx = toJsx(built.html);
    if (!built.js) return 'import "./' + built.id + '.css";\n\nexport function ' + name + "() {\n  return (\n" + jsx.replace(/^(?=.)/gm, "    ") + "\n  );\n}\n";
    // The script owns this DOM node, so React must not re-render inside it.
    jsx = jsx.replace(/^<([a-z]+)/i, "<$1 ref={ref}");
    return 'import { memo, useEffect, useRef } from "react";\nimport "./' + built.id + '.css";\n\n// memo: the effect below changes this node directly, so React should not re-render it.\nexport const ' + name + " = memo(function " + name + "() {\n  const ref = useRef(null);\n\n  useEffect(() => {\n    const root = ref.current;\n    // React Strict Mode runs effects twice in development.\n    if (root.dataset.ready) return;\n    root.dataset.ready = \"true\";\n" +
      built.js.replace(/^(?=.)/gm, "    ") + "\n  }, []);\n\n  return (\n" + jsx.replace(/^(?=.)/gm, "    ") + "\n  );\n});\n";
  }

  /** A prompt to paste into Claude Code or any other coding agent. */
  function toAgentPrompt(built) {
    return "Add this component to my project. Match the conventions already used here (framework, file layout, naming), keep the keyboard and reduced-motion behaviour, and replace the colour variables with my own design tokens if I have them.\n\nComponent: " + built.name + "\n\nHTML:\n" + built.html + "\n\nCSS:\n" + built.css + (built.js ? "\n\nJavaScript (root is the component element):\n" + built.js : "") + "\n";
  }

  var api = {
    registry: registry, COLORS: COLORS, get: get, rank: rank, search: search, interpret: interpret, resolve: resolve, build: build,
    pageScript: pageScript, toDocument: toDocument, toReact: toReact, toAgentPrompt: toAgentPrompt, textOn: textOn, contrast: contrast
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else scope.AINEngine = api;
})(typeof window !== "undefined" ? window : globalThis);
