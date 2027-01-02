const defaultRecipes = window.DOUCEUR_RECIPES || [];
const userRecipes = load("douceur-recipes", []);
const recipes = [...defaultRecipes, ...userRecipes];
const state = {
  view: "home",
  query: "",
  category: "",
  favorites: load("douceur-favorites", []),
  shopping: load("douceur-shopping", [])
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

function load(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

function lines(value) {
  return value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

function recipeById(id) {
  return recipes.find((recipe) => recipe.id === Number(id));
}

function isFavorite(id) {
  return state.favorites.includes(Number(id));
}

function card(recipe) {
  const favorite = isFavorite(recipe.id);
  return `
    <article class="card" data-action="open" data-id="${recipe.id}">
      <button class="favorite-button" data-action="favorite" data-id="${recipe.id}" aria-label="${favorite ? "Retirer des favoris" : "Ajouter aux favoris"}">${favorite ? "♥" : "♡"}</button>
      <div class="card-emoji" aria-hidden="true">${escapeHtml(recipe.emoji)}</div>
      <div class="card-body" data-action="open" data-id="${recipe.id}" role="button" tabindex="0">
        <p class="category">${escapeHtml(recipe.category)}</p>
        <h3>${escapeHtml(recipe.title)}</h3>
        <p>${recipe.prepTime} min · ${escapeHtml(recipe.difficulty)}</p>
      </div>
      <div class="card-actions">
        <button class="button" data-action="add-shopping" data-id="${recipe.id}">Courses</button>
      </div>
    </article>`;
}

function renderGrid(selector, items) {
  const container = $(selector);
  container.innerHTML = items.length
    ? items.map(card).join("")
    : '<p class="empty">Aucune recette pour le moment.</p>';
}

function filteredRecipes() {
  const query = state.query.trim().toLowerCase();
  return recipes.filter((recipe) => {
    const matchesQuery = !query || [recipe.title, recipe.description, ...recipe.ingredients]
      .join(" ")
      .toLowerCase()
      .includes(query);
    const matchesCategory = !state.category || recipe.category === state.category;
    return matchesQuery && matchesCategory;
  });
}

function renderCategories() {
  const select = $("#category");
  const categories = [...new Set(recipes.map((recipe) => recipe.category))];
  select.innerHTML = '<option value="">Toutes les catégories</option>' + categories
    .map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`)
    .join("");
  select.value = state.category;
}

function renderHome() {
  const featured = recipes.find((recipe) => recipe.featured) ?? recipes[new Date().getDate() % recipes.length];
  renderGrid("#featured", featured ? [featured] : []);
  renderGrid("#home-grid", recipes.slice(0, 6));
}

function renderRecipes() {
  renderGrid("#recipe-grid", filteredRecipes());
}

function renderFavorites() {
  renderGrid("#favorites-grid", recipes.filter((recipe) => isFavorite(recipe.id)));
}

function renderShopping() {
  const container = $("#shopping-items");
  container.innerHTML = state.shopping.length
    ? state.shopping.map((item) => `
        <li>
          <input type="checkbox" data-action="check-shopping" data-id="${item.id}" ${item.checked ? "checked" : ""} aria-label="Cocher ${escapeHtml(item.name)}" />
          <span class="${item.checked ? "checked" : ""}">${escapeHtml(item.name)}${item.quantity ? ` · ${escapeHtml(item.quantity)}` : ""}</span>
          <button class="nav-button" data-action="delete-shopping" data-id="${item.id}">Supprimer</button>
        </li>`).join("")
    : '<li class="empty">Votre liste de courses est vide.</li>';
}

function render() {
  $$(".view").forEach((section) => section.classList.add("hidden"));
  $(`#view-${state.view}`).classList.remove("hidden");
  $$(".nav-button").forEach((button) => button.classList.toggle("active", button.dataset.view === state.view));
  renderHome();
  renderRecipes();
  renderFavorites();
  renderShopping();
}

function closeRecipe() {
  $("#recipe-modal").classList.add("hidden");
  document.body.classList.remove("modal-open");
}

function openRecipe(id) {
  const recipe = recipeById(id);
  if (!recipe) return;
  const favorite = isFavorite(recipe.id);
  $("#recipe-content").innerHTML = `
    <p class="category">${escapeHtml(recipe.category)}</p>
    <h2>${escapeHtml(recipe.title)}</h2>
    <p>${escapeHtml(recipe.description)}</p>
    <p>${recipe.prepTime} min · ${escapeHtml(recipe.difficulty)} · ${recipe.servings} portions</p>
    <div class="filters">
      <button class="button" data-action="favorite" data-id="${recipe.id}">${favorite ? "Retirer des favoris" : "Ajouter aux favoris"}</button>
      <button class="button" data-action="add-shopping" data-id="${recipe.id}">Ajouter à la liste de courses</button>
      <button class="button" data-action="print">Imprimer / PDF</button>
    </div>
    <p id="recipe-status"></p>
    <h3>Allergènes</h3>
    ${recipe.allergens.length ? `<ul>${recipe.allergens.map((allergen) => `<li>${escapeHtml(allergen)}</li>`).join("")}</ul>` : "<p>Aucun allergène signalé.</p>"}
    <h3>Ingrédients</h3>
    <ul class="ingredients">
      ${recipe.ingredients.map((ingredient, index) => `<li><input type="checkbox" data-action="check-ingredient" data-index="${index}" /><span>${escapeHtml(ingredient)}</span><button class="ingredient-add" data-action="add-ingredient" data-id="${recipe.id}" data-index="${index}" aria-label="Ajouter ${escapeHtml(ingredient)} à la liste de courses">+</button></li>`).join("")}
    </ul>
    <h3>Préparation</h3>
    <ol>${recipe.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>`;
  $("#recipe-modal").classList.remove("hidden");
  document.body.classList.add("modal-open");
}

function toggleFavorite(id) {
  const recipeId = Number(id);
  state.favorites = isFavorite(recipeId)
    ? state.favorites.filter((item) => item !== recipeId)
    : [...state.favorites, recipeId];
  save("douceur-favorites", state.favorites);
  render();
  if (!$("#recipe-modal").classList.contains("hidden")) openRecipe(recipeId);
}

function addRecipeToShopping(id) {
  const recipe = recipeById(id);
  if (!recipe) return;
  const existing = new Set(state.shopping.map((item) => item.name.toLowerCase()));
  recipe.ingredients.forEach((ingredient, index) => {
    if (!existing.has(ingredient.toLowerCase())) {
      state.shopping.push({
        id: Date.now() + index,
        recipeId: recipe.id,
        name: ingredient,
        quantity: "",
        checked: false
      });
      existing.add(ingredient.toLowerCase());
    }
  });
  save("douceur-shopping", state.shopping);
  renderShopping();
  const status = $("#recipe-status");
  if (status) status.textContent = "Ingrédients ajoutés à la liste de courses.";
}

function addIngredientToShopping(recipeId, index) {
  const recipe = recipeById(recipeId);
  const ingredient = recipe?.ingredients[Number(index)];
  if (!ingredient) return;
  if (!state.shopping.some((item) => item.name.toLowerCase() === ingredient.toLowerCase())) {
    state.shopping.push({
      id: Date.now(),
      recipeId: recipe.id,
      name: ingredient,
      quantity: "",
      checked: false
    });
    save("douceur-shopping", state.shopping);
    renderShopping();
  }
  const status = $("#recipe-status");
  if (status) status.textContent = `${ingredient} ajouté à la liste de courses.`;
}

document.addEventListener("click", (event) => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) {
    event.preventDefault();
    state.view = viewButton.dataset.view;
    render();
    return;
  }

  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;
  const { action, id } = actionButton.dataset;

  if (action === "open") openRecipe(id);
  if (action === "close") closeRecipe();
  if (action === "new-recipe") $("#recipe-form").classList.remove("hidden");
  if (action === "cancel-recipe") {
    $("#recipe-form").classList.add("hidden");
    $("#recipe-form").reset();
  }
  if (action === "favorite") toggleFavorite(id);
  if (action === "add-shopping") addRecipeToShopping(id);
  if (action === "print") {
    document.body.classList.add("printing-recipe");
    window.print();
  }
  if (action === "add-ingredient") addIngredientToShopping(id, actionButton.dataset.index);
  if (action === "delete-shopping") {
    state.shopping = state.shopping.filter((item) => item.id !== Number(id));
    save("douceur-shopping", state.shopping);
    renderShopping();
  }
  if (action === "check-shopping") {
    const item = state.shopping.find((entry) => entry.id === Number(id));
    if (item) {
      item.checked = actionButton.checked;
      save("douceur-shopping", state.shopping);
      renderShopping();
    }
  }
  if (action === "check-ingredient") {
    actionButton.nextElementSibling.classList.toggle("checked", actionButton.checked);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && event.target.matches('[data-action="open"]')) {
    openRecipe(event.target.dataset.id);
  }
});

$("#search").addEventListener("input", (event) => {
  state.query = event.target.value;
  renderRecipes();
});

$("#category").addEventListener("change", (event) => {
  state.category = event.target.value;
  renderRecipes();
});

$("#shopping-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = $("#shopping-name").value.trim();
  const quantity = $("#shopping-quantity").value.trim();
  if (!name) return;
  state.shopping.push({ id: Date.now(), name, quantity, checked: false });
  save("douceur-shopping", state.shopping);
  event.target.reset();
  renderShopping();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeRecipe();
});

$("#recipe-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const recipe = {
    id: Date.now(),
    title: $("#recipe-title").value.trim(),
    category: $("#recipe-category").value.trim() || "Desserts",
    emoji: $("#recipe-emoji").value.trim() || "🍰",
    description: $("#recipe-description").value.trim(),
    prepTime: Number($("#recipe-prep").value),
    difficulty: $("#recipe-difficulty").value.trim() || "Facile",
    servings: Number($("#recipe-servings").value),
    ingredients: lines($("#recipe-ingredients").value),
    steps: lines($("#recipe-steps").value),
    allergens: lines($("#recipe-allergens").value),
    featured: false
  };
  userRecipes.push(recipe);
  recipes.push(recipe);
  save("douceur-recipes", userRecipes);
  event.target.reset();
  $("#recipe-form").classList.add("hidden");
  renderCategories();
  render();
});

window.addEventListener("afterprint", () => {
  document.body.classList.remove("printing-recipe");
});

renderCategories();
render();
