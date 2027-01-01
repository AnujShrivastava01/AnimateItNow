/** Contributors and leaderboard pages. The numbers come from our own server, so visitors never need a GitHub key. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var REPO = "https://github.com/AnujShrivastava01/AnimateItNow/";
  // Names and titles are written by GitHub users, so they must never be read as HTML.
  function esc(v) { return String(v).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function avatar(p, size) { return "https://avatars.githubusercontent.com/u/" + Number(p.id) + "?s=" + size + "&v=4"; }
  function pulls(p) { return p.work.filter(function (w) { return w[3]; }).length; }
  function count(n, one, many) { return n.toLocaleString() + " " + (n === 1 ? one : many); }
  function sum(list, fn) { return list.reduce(function (t, p) { return t + fn(p); }, 0); }
  // Both pages list the people GitHub counts as contributors: those with commits in the project.
  function committers(data) { return data.people.filter(function (p) { return p.commits; }); }
  function put(id, n) { $(id).textContent = n.toLocaleString(); }

  // Older versions of these pages kept a visitor's GitHub key here. Remove it.
  try { localStorage.removeItem("github_token"); } catch (e) {}

  function contributors() {
    var all = [], grid = $("contributors-grid"), search = $("searchContributors");
    function draw() {
      var term = search.value.trim().toLowerCase();
      var found = all.filter(function (p) { return p.login.toLowerCase().includes(term); });
      grid.innerHTML = found.length ? found.map(function (p) {
        return '<a class="person" href="https://github.com/' + encodeURIComponent(p.login) + '" target="_blank" rel="noopener">' +
          '<img src="' + avatar(p, 112) + '" alt="" width="56" height="56" loading="lazy">' +
          "<span><strong>" + esc(p.login) + "</strong><small>" + count(p.commits, "commit", "commits") + ", " + count(pulls(p), "merged pull request", "merged pull requests") + "</small></span></a>";
      }).join("") : '<p class="loading-state">Nobody here goes by that name. Check the spelling of the GitHub username.</p>';
    }
    search.addEventListener("input", draw);
    search.addEventListener("keydown", function (e) { if (e.key === "Escape") { search.value = ""; draw(); } });
    return function (data) {
      all = committers(data).sort(function (a, b) { return b.commits - a.commits; });
      put("totalContributors", data.contributors || all.length);
      put("totalCommits", sum(all, function (p) { return p.commits; }));
      put("totalPRs", data.merged);
      draw();
    };
  }

  function leaderboard() {
    var PER_PAGE = 10, all = [], page = 1, body = $("pointsTable").tBodies[0], search = $("searchUser"), sort = $("sortFilter");
    var ORDER = {
      points: function (a, b) { return b.points - a.points; },
      name: function (a, b) { return a.login.localeCompare(b.login); },
      prs: function (a, b) { return pulls(b) - pulls(a); }
    };
    function button(text, to, off) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "pagination-btn"; b.textContent = text; b.disabled = off;
      b.addEventListener("click", function () { page = to; draw(); });
      return b;
    }
    function draw() {
      var term = search.value.trim().toLowerCase();
      var found = all.filter(function (p) { return p.login.toLowerCase().includes(term); }).sort(ORDER[sort.value]);
      var pages = Math.max(1, Math.ceil(found.length / PER_PAGE));
      page = Math.min(page, pages);
      body.innerHTML = found.length ? found.slice((page - 1) * PER_PAGE, page * PER_PAGE).map(function (p) {
        return '<tr><td class="rank-cell">' + p.rank + '</td><td><div class="contributor-cell"><img class="contributor-avatar" src="' + avatar(p, 80) + '" alt="" width="40" height="40"><span class="contributor-name">' + esc(p.login) + "</span></div></td>" +
          '<td>' + (p.work.length ? '<details><summary class="pr-summary">' + count(p.work.length, "contribution", "contributions") + '</summary><ul class="pr-list">' + p.work.map(function (w) {
            return '<li><a href="' + REPO + (w[3] ? "pull/" : "issues/") + Number(w[0]) + '" target="_blank" rel="noopener">' + esc(w[1]) + "</a>, " + count(w[2], "point", "points") + "</li>";
          }).join("") + "</ul></details>" : count(p.commits, "commit", "commits")) + '</td><td class="points-cell">' + p.points.toLocaleString() + "</td></tr>";
      }).join("") : '<tr><td colspan="4" class="loading-state">Nobody here goes by that name. Check the spelling of the GitHub username.</td></tr>';
      var info = document.createElement("span");
      info.className = "pagination-info"; info.textContent = "Page " + page + " of " + pages;
      $("pagination").replaceChildren();
      if (pages > 1) $("pagination").append(button("Previous", page - 1, page === 1), info, button("Next", page + 1, page === pages));
    }
    search.addEventListener("input", function () { page = 1; draw(); });
    sort.addEventListener("change", function () { page = 1; draw(); });
    $("downloadCsv").addEventListener("click", function () {
      // A leading = + @ or - would run as a formula when the file is opened in a spreadsheet.
      var cell = function (v) { v = String(v); return '"' + (/^[=+@-]/.test(v) ? "'" + v : v).replace(/"/g, '""') + '"'; };
      var rows = [["Contributor", "Contributions", "Points"]].concat(all.map(function (p) { return [p.login, p.work.length, p.points]; }));
      var link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([rows.map(function (r) { return r.map(cell).join(","); }).join("\r\n")], { type: "text/csv" }));
      link.download = "animateitnow-leaderboard.csv";
      link.click();
      setTimeout(function () { URL.revokeObjectURL(link.href); }, 1000);
    });
    return function (data) {
      all = committers(data).sort(ORDER.points);
      all.forEach(function (p, i) { p.rank = i + 1; });
      put("totalContributors", data.contributors || all.length);
      put("totalPRs", sum(all, function (p) { return p.work.length; }));
      put("totalPoints", sum(all, function (p) { return p.points; }));
      draw();
    };
  }

  function load(url) { return fetch(url).then(function (r) { if (!r.ok) throw new Error("status " + r.status); return r.json(); }); }
  var show = $("contributors-grid") ? contributors() : leaderboard(), live = false;
  // The saved copy shows at once. The server's numbers replace it when they arrive.
  load("../data/community.json").then(function (data) { if (!live) show(data); }).catch(function () {
    if (!live) document.querySelector(".loading-state").textContent = "The list did not load. Check your connection and reload the page.";
  });
  load("../api/community").then(function (data) { live = true; show(data); }).catch(function () {});
})();
