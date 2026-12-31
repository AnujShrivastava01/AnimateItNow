/** Component library: search, categories and live tiles. */
(function () {
  "use strict";
  var E = window.AINEngine, list = E.registry;
  var grid = document.getElementById("grid"), search = document.getElementById("search"), cats = document.getElementById("cats"), count = document.getElementById("count");
  var tiles = new Map(list.map(function (c) { return [c.id, window.AINStage.tile(c)]; }));
  var names = ["All"].concat(list.map(function (c) { return c.category; }).filter(function (c, i, a) { return a.indexOf(c) === i; }));
  var active = names.indexOf(decodeURIComponent(location.hash.slice(1))) > 0 ? decodeURIComponent(location.hash.slice(1)) : "All";

  function find(query) {
    var q = query.trim().toLowerCase();
    if (!q) return list;
    var direct = list.filter(function (c) { return (c.name + " " + c.category + " " + c.description + " " + c.words.join(" ")).toLowerCase().indexOf(q) > -1; });
    return direct.length ? direct : E.rank(q).map(function (r) { return r.component; });
  }

  function render() {
    var shown = find(search.value).filter(function (c) { return active === "All" || c.category === active; });
    grid.replaceChildren.apply(grid, shown.map(function (c) { return tiles.get(c.id); }));
    count.textContent = shown.length === 1 ? "1 component" : shown.length + " components";
    cats.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.textContent === active)); });
    if (shown.length) return;
    var empty = document.createElement("div");
    empty.className = "lib__empty";
    empty.innerHTML = "<p>No component matches that yet. Claude can write one for you in the studio, or you can add it to the library yourself.</p>";
    var go = document.createElement("a");
    go.className = "btn"; go.textContent = "Describe it in the studio";
    go.href = "studio.html#p=" + encodeURIComponent(search.value);
    empty.append(go);
    grid.append(empty);
  }

  names.forEach(function (name) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = name;
    b.addEventListener("click", function () {
      active = name;
      try { history.replaceState(null, "", name === "All" ? location.pathname + location.search : "#" + encodeURIComponent(name)); } catch (e) {}
      render();
    });
    cats.append(b);
  });
  search.addEventListener("input", render);
  render();
})();
