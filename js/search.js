/** The search dialog in the navbar: components, templates and pages. site.js loads it on first use. */
(function () {
  "use strict";
  var dialog, input, list, status, pages = [], ready = false, failed = false;

  var page = window.AnimateItNow.page;

  function make(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }

  /** Items whose title has a word starting with `q`, then those that only mention it. */
  function match(items, q) {
    return items.map(function (item, order) {
      var title = item.title.toLowerCase(), at = (" " + title).indexOf(" " + q);
      var score = at === 0 ? 3 : at > 0 ? 2 : (title + " " + item.text.toLowerCase()).indexOf(q) > -1 ? 1 : 0;
      return { item: item, score: score, order: order };
    }).filter(function (r) { return r.score; }).sort(function (a, b) { return b.score - a.score || a.order - b.order; }).map(function (r) { return r.item; });
  }

  function groups(q) {
    if (!q) return [["Pages", pages]];
    var out = [];
    if (ready) {
      out.push(["Components", window.AINEngine.search(q).slice(0, 6).map(function (c) { return { title: c.name, text: c.description, href: page("studio.html#id=" + c.id) }; })]);
      out.push(["Templates", match(templateCollection.map(function (t) { return { title: t.title, text: t.description, href: page(templateUrl(t)) }; }), q).slice(0, 4)]);
    }
    out.push(["Pages", match(pages, q).slice(0, 4)]);
    return out.filter(function (g) { return g[1].length; });
  }

  function options() { return Array.from(list.querySelectorAll("a")); }
  function select(el) {
    options().forEach(function (o) { o.setAttribute("aria-selected", String(o === el)); });
    if (el) { input.setAttribute("aria-activedescendant", el.id); el.scrollIntoView({ block: "nearest" }); } else input.removeAttribute("aria-activedescendant");
  }

  function link(item, id) {
    var a = make("a");
    a.id = id; a.href = item.href; a.tabIndex = -1;
    a.setAttribute("role", "option");
    a.append(make("b", "", item.title), make("span", "", item.text));
    return a;
  }

  function render() {
    var text = input.value.trim(), q = text.toLowerCase(), n = 0;
    var found = groups(q);
    list.replaceChildren.apply(list, found.map(function (g, i) {
      var box = make("div"), title = make("p", "", g[0]);
      title.id = "ds-find-g" + i;
      box.setAttribute("role", "group"); box.setAttribute("aria-labelledby", title.id);
      box.append(title);
      g[1].forEach(function (item) { box.append(link(item, "ds-find-" + n++)); });
      return box;
    }));
    status.textContent = !q ? "" : n ? n + (n === 1 ? " result" : " results") : ready || failed ? "Nothing here matches that." : "Searching";
    status.classList.toggle("sr-only", n > 0 || !q);
    if (q && !n && ready) {
      var a = link({ title: "Describe it in the studio", text: "Build “" + text + "” or have AI write it", href: page("studio.html#p=" + encodeURIComponent(text)) }, "ds-find-0");
      list.append(a);
    }
    list.scrollTop = 0;
    select(q ? options()[0] : null);
  }

  function build(nav) {
    nav.forEach(function (g) { (g.items || [{ title: g.label, desc: g.desc, href: g.href }]).forEach(function (i) { pages.push({ title: i.title, text: i.desc, href: page(i.href) }); }); });

    dialog = make("dialog", "ds-find"); dialog.setAttribute("aria-label", "Search");
    input = make("input"); input.type = "text"; input.placeholder = "Search components, templates and pages"; input.autocomplete = "off"; input.spellcheck = false; input.maxLength = 100;
    [["role", "combobox"], ["aria-label", "Search"], ["aria-expanded", "true"], ["aria-controls", "ds-find-list"], ["aria-autocomplete", "list"], ["enterkeyhint", "go"]].forEach(function (a) { input.setAttribute(a[0], a[1]); });
    var close = make("button", "", "Close"); close.type = "button";
    status = make("p", "ds-find__status"); status.setAttribute("role", "status");
    list = make("div", "ds-find__list"); list.id = "ds-find-list"; list.setAttribute("role", "listbox"); list.setAttribute("aria-label", "Results");
    var head = make("div", "ds-find__head"); head.append(input, close);
    dialog.append(head, status, list);
    document.body.append(dialog);

    input.addEventListener("input", render);
    input.addEventListener("keydown", function (e) {
      var all = options(), now = all.findIndex(function (o) { return o.getAttribute("aria-selected") === "true"; });
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (all.length) select(all[e.key === "ArrowDown" ? (now + 1) % all.length : (now <= 0 ? all.length : now) - 1]);
      } else if (e.key === "Enter" && !e.isComposing && all[now]) { e.preventDefault(); all[now].click(); }
    });
    list.addEventListener("click", function (e) { if (e.target.closest("a")) dialog.close(); });
    close.addEventListener("click", function () { dialog.close(); });
    // A click on the backdrop lands on the dialog itself.
    dialog.addEventListener("mousedown", function (e) { if (e.target === dialog) { e.preventDefault(); dialog.close(); } });
  }

  /** The registry and the template list, unless the page already has them. */
  function data(load) {
    return (window.AIN_REGISTRY ? Promise.resolve() : load("registry/components.js"))
      .then(function () { return window.AINEngine ? null : load("js/engine.js"); })
      .then(function () { return typeof templateCollection === "undefined" ? load("js/templates-data.js") : null; });
  }

  window.AINSearch = {
    open: function (nav, load) {
      if (!dialog) build(nav);
      if (dialog.open) return;
      input.value = "";
      dialog.showModal();
      render();
      input.focus();
      if (!ready) data(load).then(function () { ready = true; render(); }, function () { failed = true; render(); });
    }
  };
})();
