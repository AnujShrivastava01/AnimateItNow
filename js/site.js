/**
 * AnimateItNow — shared site chrome.
 * Injects the navbar and footer, and owns light and dark mode.
 * Loaded in <head> so the mode is set before the first paint.
 *
 * Opt-outs (attributes on <body>):
 *   data-no-nav     skip the navbar
 *   data-no-footer  skip the footer
 */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  // The site can live under a sub-path, so every address starts from where this file is: <site>/js/site.js.
  var BASE = new URL("../", document.currentScript.src).href;
  /** The address of a page. Everything but the homepage is in pages/. */
  function page(name) { return /^https?:/.test(name) ? name : BASE + (name === "index.html" ? "" : "pages/") + name; }

  /* ---------------- Light and dark ---------------- */
  // tokens.css has the colours of both. The site is dark until the visitor picks light.
  function storedMode() { try { return localStorage.getItem("mode") === "light" ? "light" : "dark"; } catch (e) { return "dark"; } }
  function setMode(mode, persist) {
    root.setAttribute("data-theme", mode);
    if (document.body) {
      document.body.setAttribute("data-theme", mode);
      document.body.classList.toggle("dark", mode === "dark");
      document.body.classList.toggle("dark-theme", mode === "dark");
    }
    var toggle = document.getElementById("ds-mode");
    if (toggle) toggle.setAttribute("aria-checked", String(mode === "dark"));
    if (persist) { try { localStorage.setItem("mode", mode); } catch (e) {} }
    window.dispatchEvent(new CustomEvent("themeChanged", { detail: { mode: mode } }));
  }
  // Left over from older versions of the site. Some template demos still read "theme".
  try { localStorage.removeItem("theme"); localStorage.removeItem("design"); } catch (e) {}
  // Set as early as possible to avoid a flash of the wrong mode.
  setMode(storedMode(), false);

  var fonts = document.createElement("link");
  fonts.rel = "stylesheet";
  fonts.href = "https://fonts.googleapis.com/css2?display=swap&family=Geist:wght@400..700&family=Geist+Mono:wght@400..600";
  document.head.appendChild(fonts);

  /* ---------------- Background motion ---------------- */
  /** Anything that moves for more than a few seconds needs a way to stop it. */
  function setStill(still, persist) {
    root.classList.toggle("is-still", still);
    var btn = document.getElementById("ds-still");
    if (btn) {
      btn.textContent = still ? "Resume background motion" : "Stop background motion";
    }
    if (persist) { try { localStorage.setItem("still", still ? "1" : "0"); } catch (e) {} }
  }
  function storedStill() { try { return localStorage.getItem("still") === "1"; } catch (e) { return false; } }
  setStill(storedStill(), false);

  /* ---------------- Markup ---------------- */
  var NAV_GROUPS = [
    { label: "Studio", href: "studio.html", desc: "Describe a component and adjust it" },
    { label: "Components", href: "components.html", desc: "The whole library, live" },
    { label: "Templates", href: "templates.html", desc: "Full pages to copy" },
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
        { href: "leaderboard.html", icon: "fa-trophy", title: "GSSoC 2025 Leaderboard", desc: "Contributors ranked by merged work" },
        { href: "blog.html", icon: "fa-pen-nib", title: "Blog", desc: "Tutorials and release notes" },
        { href: "feedback.html", icon: "fa-comment-dots", title: "Feedback", desc: "Tell us what to improve" }
      ]
    },
    { label: "Docs", href: "documentation.html", desc: "How to use and add components" }
  ];

  /** Line icons for the navbar, drawn at one weight. */
  function icon(paths) {
    return '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + "</svg>";
  }
  var SEARCH = icon('<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>');
  var SUN = icon('<circle cx="12" cy="12" r="3.8"/><path d="M12 3v1.8M12 19.2V21M3 12h1.8M19.2 12H21M5.6 5.6l1.3 1.3M17.1 17.1l1.3 1.3M5.6 18.4l1.3-1.3M17.1 6.9l1.3-1.3"/>');
  var MOON = icon('<path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.2 8.2 0 1 0 10.2 10.2Z"/>');
  var APPLE = /Mac|iPhone|iPad/.test(navigator.platform);

  function pageName() {
    var p = location.pathname.split("/").pop();
    return p === "" ? "index.html" : p;
  }
  function isActive(href) {
    var here = pageName();
    if (here.indexOf(".") === -1) here += ".html";
    if (here === "template.html") here = "templates.html";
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
            return '<li><a href="' + page(i.href) + '"' + (isActive(i.href) ? ' class="is-active" aria-current="page"' : "") + ">" +
              '<span class="ds-ico"><i class="fas ' + i.icon + '" aria-hidden="true"></i></span>' +
              "<span><strong>" + i.title + "</strong><small>" + i.desc + "</small></span></a></li>";
          }).join("") +
          "</ul></li>"
        );
      }
      var on = isActive(g.href);
      return '<li><a href="' + page(g.href) + '"' + (on ? ' class="is-active" aria-current="page"' : "") + ">" + g.label + "</a></li>";
    }).join("");

    return (
      '<header class="ds-nav" id="ds-nav">' +
      '<div class="ds-nav__inner">' +
      '<a class="ds-brand" href="' + page("index.html") + '" aria-label="AnimateItNow home">' +
      '<img src="' + BASE + 'images/logo.png" alt="" width="34" height="34"><span>Animate<b>ItNow</b></span></a>' +
      '<nav aria-label="Primary"><ul class="ds-links" id="ds-links">' + links +
      '<li class="ds-mobile-only ds-mobile-cta"><a class="btn" href="' + page("studio.html") + '">Build a component</a></li>' +
      "</ul></nav>" +
      '<div class="ds-actions">' +
      '<button class="ds-search" id="ds-search" type="button" aria-haspopup="dialog" aria-label="Search" aria-keyshortcuts="Control+K Meta+K">' + SEARCH + "<span>Search</span><kbd>" + (APPLE ? "⌘ K" : "Ctrl K") + "</kbd></button>" +
      '<a class="ds-icon-btn" href="https://github.com/AnujShrivastava01/AnimateItNow" target="_blank" rel="noopener" aria-label="GitHub repository" title="GitHub"><i class="fab fa-github"></i></a>' +
      '<button class="ds-mode" id="ds-mode" type="button" role="switch" aria-label="Dark mode" aria-checked="true" title="Light or dark">' + SUN + MOON + "</button>" +
      '<a class="btn" href="' + page("studio.html") + '">Build a component</a>' +
      '<button class="ds-icon-btn ds-burger" id="ds-burger" type="button" aria-label="Open menu" aria-controls="ds-links" aria-expanded="false"><i class="fas fa-bars"></i></button>' +
      "</div></div></header>"
    );
  }

  function buildFooter() {
    function column(title, links) {
      return "<div><h2>" + title + "</h2><ul>" + links.map(function (l) { return '<li><a href="' + page(l[0]) + '">' + l[1] + "</a></li>"; }).join("") + "</ul></div>";
    }
    return (
      '<footer class="ds-footer" id="ds-footer"><div class="container"><div class="ds-footer__grid">' +
      '<div><a class="ds-brand" href="' + page("index.html") + '"><img src="' + BASE + 'images/logo.png" alt="" width="34" height="34"><span>Animate<b>ItNow</b></span></a>' +
      "<p>Animated web components you can describe, adjust and copy. Free under the MIT license.</p></div>" +
      column("Build", [["studio.html", "Studio"], ["components.html", "Components"], ["templates.html", "Templates"], ["editor.html", "Editor"], ["generator.html", "CSS generator"]]) +
      column("Learn", [["documentation.html", "Documentation"], ["blog.html", "Blog"], ["support.html", "Support"], ["sitemap.html", "Sitemap"]]) +
      column("Project", [["https://github.com/AnujShrivastava01/AnimateItNow", "GitHub"], ["contributors.html", "Contributors"], ["about.html", "About"], ["contact.html", "Contact"]]) +
      '</div><div class="ds-footer__bar"><p>© ' + new Date().getFullYear() + " Anuj Shrivastava and contributors</p>" +
      '<nav aria-label="Legal"><a href="' + page("privacy.html") + '">Privacy policy</a><a href="' + page("privacyPolicy.html") + '">Privacy summary</a><button type="button" id="ds-still"></button></nav></div>' +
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
    if (!body.hasAttribute("data-no-nav") || !body.hasAttribute("data-no-footer")) body.appendChild(top);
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
    initControls();
    setStill(storedStill(), false);
    setMode(storedMode(), false);
  }

  // A choice made in another tab, or in the page around a template demo, applies here too.
  window.addEventListener("storage", function (e) {
    if (e.key === "mode") setMode(storedMode(), false);
  });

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

  function initControls() {
    var mode = document.getElementById("ds-mode"), still = document.getElementById("ds-still"), search = document.getElementById("ds-search");
    if (mode) mode.addEventListener("click", function () { setMode(root.getAttribute("data-theme") === "dark" ? "light" : "dark", true); });
    if (still) still.addEventListener("click", function () { setStill(!root.classList.contains("is-still"), true); });
    if (!search) return;
    search.addEventListener("click", openSearch);
    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); }
    });
  }

  /* ---------------- Search ---------------- */
  var scripts = {};
  /** Loads a script once. Most pages never open the search, so they do not pay for it. */
  function load(src) {
    return scripts[src] = scripts[src] || new Promise(function (resolve, reject) {
      var el = document.createElement("script");
      el.src = BASE + src; el.onload = resolve;
      el.onerror = function () { delete scripts[src]; el.remove(); reject(new Error(src)); };
      document.head.appendChild(el);
    });
  }
  function openSearch() {
    load("js/search.js").then(function () { window.AINSearch.open(NAV_GROUPS, load); }, function () { location.href = page("components.html#search"); });
  }

  /** The site has no server, so messages become GitHub issues the sender reviews and posts. */
  function openIssue(title, body) {
    var url = "https://github.com/AnujShrivastava01/AnimateItNow/issues/new?title=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(body);
    window.open(url, "_blank", "noopener");
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();

  window.AnimateItNow = { openIssue: openIssue, page: page };
})();
