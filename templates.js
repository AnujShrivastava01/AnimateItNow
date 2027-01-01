/**
 * Template gallery — search, category filters and favourites.
 */
const grid = document.getElementById("templatesGrid");
const searchBar = document.getElementById("search-bar");
const filterButtons = document.querySelectorAll(".filter-btn");
const resultCount = document.getElementById("resultCount");

let favoriteTemplates = [];
try {
  favoriteTemplates = JSON.parse(localStorage.getItem("favorites")) || [];
} catch (e) {
  favoriteTemplates = [];
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function render(list) {
  grid.innerHTML = "";
  resultCount.textContent = list.length + (list.length === 1 ? " template" : " templates");

  if (!list.length) {
    grid.innerHTML =
      '<div class="no-results"><i class="fas fa-magnifying-glass"></i><h3>No templates found</h3>' +
      "<p>Try a different search term or clear the filter.</p></div>";
    return;
  }

  list.forEach((t, i) => {
    const fav = favoriteTemplates.includes(t.id);
    const card = document.createElement("article");
    card.className = "template-card";
    card.dataset.category = t.category;
    card.style.setProperty("--i", Math.min(i, 12));
    card.innerHTML =
      '<div class="template-preview"><i class="' + escapeHtml(t.icon) + '" aria-hidden="true"></i>' +
      '<button class="favorite-btn' + (fav ? " is-fav" : "") + '" data-id="' + t.id + '" type="button" aria-pressed="' + fav +
      '" aria-label="' + (fav ? "Remove from favorites" : "Add to favorites") + '">' +
      '<i class="' + (fav ? "fas" : "far") + ' fa-star"></i></button></div>' +
      '<div class="template-content"><span class="template-tag">' + (CATEGORY_LABELS[t.category] || t.category) + "</span>" +
      "<h2>" + escapeHtml(t.title) + "</h2><p>" + escapeHtml(t.description) + "</p>" +
      '<a href="' + escapeHtml(templateUrl(t)) + '" class="template-btn">View template <i class="fas fa-arrow-right"></i></a></div>';
    grid.appendChild(card);
  });
}

function applyFilters() {
  const query = searchBar.value.trim().toLowerCase();
  const active = document.querySelector(".filter-btn.active").dataset.filter;
  render(
    templateCollection.filter((t) => {
      const matchesQuery = t.title.toLowerCase().includes(query) || t.description.toLowerCase().includes(query);
      const matchesFilter =
        active === "all" ? true : active === "favorites" ? favoriteTemplates.includes(t.id) : t.category === active;
      return matchesQuery && matchesFilter;
    })
  );
}

grid.addEventListener("click", (e) => {
  const btn = e.target.closest(".favorite-btn");
  if (!btn) return;
  const id = parseInt(btn.dataset.id, 10);
  favoriteTemplates = favoriteTemplates.includes(id) ? favoriteTemplates.filter((x) => x !== id) : favoriteTemplates.concat(id);
  try {
    localStorage.setItem("favorites", JSON.stringify(favoriteTemplates));
  } catch (err) {}
  if (document.querySelector(".filter-btn.active").dataset.filter === "favorites") applyFilters();
  else {
    const on = favoriteTemplates.includes(id);
    btn.classList.toggle("is-fav", on);
    btn.setAttribute("aria-pressed", on);
    btn.setAttribute("aria-label", on ? "Remove from favorites" : "Add to favorites");
    btn.firstElementChild.className = (on ? "fas" : "far") + " fa-star";
  }
});

searchBar.addEventListener("input", applyFilters);
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    button.classList.add("active");
    applyFilters();
  });
});

applyFilters();
