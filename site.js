/**
 * AnimateItNow — shared site chrome.
 * Injects the navbar and footer, and owns the site design and the light/dark theme.
 * Loaded in <head> so both are set before the first paint.
 *
 * Opt-outs (attributes on <body>):
 *   data-no-nav     skip the navbar
 *   data-no-footer  skip the footer
 */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  /* ---------------- Design ---------------- */
  var DESIGNS = [
    { id: "keyframe", name: "Keyframe", font: "Schibsted+Grotesk:wght@400..900" },
    { id: "cel", name: "Cel", font: "Lilita+One&family=Nunito:wght@400..800" },
    { id: "cyanotype", name: "Cyanotype", font: "Saira+Condensed:wght@500;600;700&family=Saira:wght@400..700" },
    { id: "riso", name: "Riso", font: "Dela+Gothic+One&family=Familjen+Grotesk:wght@400..700" },
    { id: "projector", name: "Projector", font: "Limelight&family=Mulish:wght@400..800" },
    { id: "kinetic", name: "Kinetic", font: "Archivo:wdth,wght@100..125,400..900" }
  ];
  function findDesign(id) { return DESIGNS.filter(function (d) { return d.id === id; })[0]; }
  /** Fonts load only for designs that are actually shown. */
  function loadFont(design) {
    var id = "font-" + design.id;
    if (document.getElementById(id)) return;
    var link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=" + design.font + "&display=swap";
    document.head.appendChild(link);
  }
  function setDesign(id, persist) {
    var design = findDesign(id) || DESIGNS[0];
    loadFont(design);
    root.setAttribute("data-design", design.id);
    if (persist) { try { localStorage.setItem("design", design.id); } catch (e) {} }
    document.querySelectorAll("[data-set-design]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-set-design") === design.id));
    });
  }
  function currentDesign() {
    var asked = new URLSearchParams(location.search).get("design");
    if (findDesign(asked)) return asked;
    try { return localStorage.getItem("design"); } catch (e) { return null; }
  }

  /* ---------------- Theme ---------------- */
  function storedTheme() {
    try { return localStorage.getItem("theme"); } catch (e) { return null; }
  }
  function currentTheme() {
    var saved = storedTheme();
    if (saved === "dark" || saved === "light") return saved;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function applyTheme(theme, persist) {
    var dark = theme === "dark";
    root.setAttribute("data-theme", theme);
    if (document.body) {
      document.body.setAttribute("data-theme", theme);
      document.body.classList.toggle("dark", dark);
      document.body.classList.toggle("dark-theme", dark);
    }
    document.querySelectorAll("#ds-theme-toggle i").forEach(function (i) {
      i.className = dark ? "fas fa-sun" : "fas fa-moon";
    });
    if (persist) {
      try { localStorage.setItem("theme", theme); } catch (e) {}
    }
    window.dispatchEvent(new CustomEvent("themeChanged", { detail: { isDark: dark, theme: theme } }));
  }
  // Set as early as possible to avoid a flash of the wrong theme.
  root.setAttribute("data-theme", currentTheme());
  setDesign(currentDesign(), false);

  /* ---------------- Markup ---------------- */
  var NAV_GROUPS = [
    { label: "Studio", href: "studio.html" },
    { label: "Components", href: "components.html" },
    { label: "Templates", href: "templates.html" },
    {
      label: "Tools",
      items: [
        { href: "editor.html", icon: "fa-code", title: "Editor", desc: "Write HTML, CSS and JS with a live preview" },
        { href: "playground.html", icon: "fa-arrow-pointer", title: "Hover effects", desc: "Try hover states and copy them" },
        { href: "generator.html", icon: "fa-sliders", title: "CSS generator", desc: "Shadows, gradients and corners" },
        { href: "pomodoro.html", icon: "fa-clock", title: "Pomodoro timer", desc: "Focus timer for build sessions" }
      ]
    },
    {
      label: "Community",
      items: [
        { href: "contributors.html", icon: "fa-users", title: "Contributors", desc: "Everyone who has written code here" },
        { href: "leaderboard.html", icon: "fa-trophy", title: "Leaderboard", desc: "Contributors ranked by merged work" },
        { href: "blog.html", icon: "fa-pen-nib", title: "Blog", desc: "Tutorials and release notes" },
        { href: "feedback.html", icon: "fa-comment-dots", title: "Feedback", desc: "Tell us what to improve" }
      ]
    },
    { label: "Docs", href: "documentation.html" }
  ];

  function pageName() {
    var p = location.pathname.split("/").pop();
    return p === "" ? "index.html" : p;
  }
  function isActive(href) {
    var here = pageName();
    if (here.indexOf(".") === -1) here += ".html";
    return href === here;
  }

  function buildNav() {
    var links = NAV_GROUPS.map(function (g) {
      if (g.items) {
        var open = g.items.some(function (i) { return isActive(i.href); });
        return (
          '<li class="ds-dd">' +
          '<button type="button" aria-haspopup="true" aria-expanded="false"' + (open ? ' class="is-active"' : "") + ">" +
          g.label + ' <i class="fas fa-chevron-down ds-caret" aria-hidden="true"></i></button>' +
          '<ul class="ds-menu">' +
          g.items.map(function (i) {
            return '<li><a href="' + i.href + '"' + (isActive(i.href) ? ' class="is-active" aria-current="page"' : "") + ">" +
              '<span class="ds-ico"><i class="fas ' + i.icon + '" aria-hidden="true"></i></span>' +
              "<span><strong>" + i.title + "</strong><small>" + i.desc + "</small></span></a></li>";
          }).join("") +
          "</ul></li>"
        );
      }
      var on = isActive(g.href);
      return '<li><a href="' + g.href + '"' + (on ? ' class="is-active" aria-current="page"' : "") + ">" + g.label + "</a></li>";
    }).join("");

    return (
      '<header class="ds-nav" id="ds-nav">' +
      '<div class="ds-nav__inner">' +
      '<a class="ds-brand" href="index.html" aria-label="AnimateItNow home">' +
      '<img src="images/logo.png" alt="" width="34" height="34"><span>Animate<b>ItNow</b></span></a>' +
      '<nav aria-label="Primary"><ul class="ds-links" id="ds-links">' + links +
      '<li class="ds-mobile-only ds-mobile-cta"><a class="btn" href="studio.html">Build a component</a></li>' +
      "</ul></nav>" +
      '<div class="ds-actions">' +
      '<a class="ds-icon-btn" href="https://github.com/AnujShrivastava01/AnimateItNow" target="_blank" rel="noopener" aria-label="GitHub repository" title="GitHub"><i class="fab fa-github"></i></a>' +
      '<div class="ds-pick"><button class="ds-icon-btn" id="ds-pick" type="button" aria-label="Change site design" title="Change site design" aria-expanded="false" aria-controls="ds-pick-panel"><i class="fas fa-swatchbook"></i></button>' +
      '<div class="ds-pick__panel" id="ds-pick-panel" role="group" aria-label="Site design" hidden>' +
      DESIGNS.map(function (d) {
        return '<button type="button" data-set-design="' + d.id + '"><span class="ds-swatch" data-design="' + d.id + '"><i></i><i></i><i></i><i></i></span>' + d.name + '<i class="fas fa-check" aria-hidden="true"></i></button>';
      }).join("") + "</div></div>" +
      '<button class="ds-icon-btn" id="ds-theme-toggle" type="button" aria-label="Toggle dark mode" title="Toggle theme"><i class="fas fa-moon"></i></button>' +
      '<a class="btn" href="studio.html">Build a component</a>' +
      '<button class="ds-icon-btn ds-burger" id="ds-burger" type="button" aria-label="Open menu" aria-controls="ds-links" aria-expanded="false"><i class="fas fa-bars"></i></button>' +
      "</div></div></header>"
    );
  }

  function buildFooter() {
    function column(title, links) {
      return "<div><h2>" + title + "</h2><ul>" + links.map(function (l) { return '<li><a href="' + l[0] + '">' + l[1] + "</a></li>"; }).join("") + "</ul></div>";
    }
    return (
      '<footer class="ds-footer" id="ds-footer"><div class="container"><div class="ds-footer__grid">' +
      '<div><a class="ds-brand" href="index.html"><img src="images/logo.png" alt="" width="34" height="34"><span>Animate<b>ItNow</b></span></a>' +
      "<p>Animated web components you can describe, adjust and copy. Free under the MIT license.</p></div>" +
      column("Build", [["studio.html", "Studio"], ["components.html", "Components"], ["templates.html", "Templates"], ["editor.html", "Editor"], ["generator.html", "CSS generator"]]) +
      column("Learn", [["documentation.html", "Documentation"], ["blog.html", "Blog"], ["support.html", "Support"], ["sitemap.html", "Sitemap"]]) +
      column("Project", [["https://github.com/AnujShrivastava01/AnimateItNow", "GitHub"], ["contributors.html", "Contributors"], ["about.html", "About"], ["contact.html", "Contact"]]) +
      '</div><div class="ds-footer__bar"><p>© ' + new Date().getFullYear() + " Anuj Shrivastava and contributors</p>" +
      '<nav aria-label="Legal"><a href="privacy.html">Privacy policy</a><a href="privacyPolicy.html">Privacy summary</a></nav></div>' +
      "</div></footer>"
    );
  }

  /* ---------------- Mount ---------------- */
  function mount() {
    var body = document.body;
    var slug = pageName().replace(/\.html$/, "") || "index";
    body.setAttribute("data-page", slug);

    // Drop any legacy chrome so nothing renders twice.
    var legacyNav = document.getElementById("navbar");
    if (legacyNav) legacyNav.remove();
    document.querySelectorAll("body > nav.navbar, body > .navbar").forEach(function (n) { n.remove(); });

    if (!body.hasAttribute("data-no-nav")) {
      body.insertAdjacentHTML("afterbegin", buildNav());
    }
    if (!body.hasAttribute("data-no-footer")) {
      document.querySelectorAll("body > footer, body footer.footer, body #footer-placeholder").forEach(function (f) { f.remove(); });
      var holder = document.createElement("div");
      holder.innerHTML = buildFooter();
      body.appendChild(holder.firstChild);
    }

    // Back to top
    var top = document.createElement("button");
    top.className = "ds-top";
    top.type = "button";
    top.setAttribute("aria-label", "Back to top");
    top.innerHTML = '<i class="fas fa-arrow-up"></i>';
    top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    body.appendChild(top);
    // Retire older per-page scroll buttons / progress bars.
    ["scrollBtn", "progress-bar", "scrollToTopBtn", "back-to-top"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.style.display = "none";
    });

    var nav = document.getElementById("ds-nav");
    var ticking = false;
    function onScroll() {
      var y = window.scrollY || root.scrollTop;
      if (nav) nav.classList.toggle("is-scrolled", y > 8);
      top.classList.toggle("is-visible", y > 480);
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
    }, { passive: true });
    onScroll();

    initNav(nav);
    initPicker();
    setDesign(root.getAttribute("data-design"), false);

    applyTheme(currentTheme(), false);
    document.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("#ds-theme-toggle")) {
        applyTheme(document.body.classList.contains("dark") ? "light" : "dark", true);
      }
    });
    if (window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      var follow = function (e) { if (!storedTheme()) applyTheme(e.matches ? "dark" : "light", false); };
      if (mq.addEventListener) mq.addEventListener("change", follow);
    }
  }

  function initNav(nav) {
    if (!nav) return;
    var burger = document.getElementById("ds-burger");
    var dds = nav.querySelectorAll(".ds-dd");

    function closeDropdowns(except) {
      dds.forEach(function (li) {
        if (li !== except) {
          li.classList.remove("is-open");
          li.querySelector("button").setAttribute("aria-expanded", "false");
        }
      });
    }
    dds.forEach(function (li) {
      var btn = li.querySelector("button");
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        var open = !li.classList.contains("is-open");
        closeDropdowns(li);
        li.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", String(open));
      });
    });
    document.addEventListener("click", function (e) {
      if (!nav.contains(e.target)) closeDropdowns();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { closeDropdowns(); setMenu(false); }
    });

    function setMenu(open) {
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("ds-lock", open);
      if (burger) {
        burger.setAttribute("aria-expanded", String(open));
        burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        burger.firstElementChild.className = open ? "fas fa-xmark" : "fas fa-bars";
      }
    }
    if (burger) burger.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
    nav.querySelectorAll(".ds-links a").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    window.addEventListener("resize", function () { if (window.innerWidth > 1060) setMenu(false); });
  }

  function initPicker() {
    var btn = document.getElementById("ds-pick"), panel = document.getElementById("ds-pick-panel");
    document.addEventListener("click", function (e) {
      var choice = e.target.closest("[data-set-design]");
      if (choice) setDesign(choice.getAttribute("data-set-design"), true);
    });
    if (!btn) return;
    function toggle(open) { panel.hidden = !open; btn.setAttribute("aria-expanded", String(open)); }
    btn.addEventListener("click", function () { toggle(panel.hidden); });
    document.addEventListener("click", function (e) { if (!btn.parentElement.contains(e.target)) toggle(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !panel.hidden) { toggle(false); btn.focus(); }
    });
  }

  /** The site has no server, so messages become GitHub issues the sender reviews and posts. */
  function openIssue(title, body) {
    var url = "https://github.com/AnujShrivastava01/AnimateItNow/issues/new?title=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(body);
    window.open(url, "_blank", "noopener");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();

  window.AnimateItNow = {
    setTheme: function (t) { applyTheme(t === "dark" ? "dark" : "light", true); },
    setDesign: function (id) { setDesign(id, true); },
    designs: DESIGNS,
    loadFont: loadFont,
    openIssue: openIssue
  };
})();
