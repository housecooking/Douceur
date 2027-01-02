const staticRecipes = window.DOUCEUR_RECIPES || [];
const supabase = window.DouceurSupabase;
let recipes = [...staticRecipes];
const state = {
  view: "home",
  query: "",
  category: "",
  favorites: load("douceur-favorites", []),
  shopping: load("douceur-shopping", []),
  adminSubmissions: [],
  adminLoaded: false,
  adminLoading: false,
  adminAccessLoaded: false,
  adminAccessLoading: false,
  adminIsAdmin: false,
  adminMessage: ""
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

function sameId(left, right) {
  return String(left) === String(right);
}

function recipeById(id) {
  return recipes.find((recipe) => sameId(recipe.id, id));
}

function isFavorite(id) {
  return state.favorites.some((item) => sameId(item, id));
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
  if (supabase?.isConfigured()) {
    $("#submit-nav").classList.remove("hidden");
    $("#admin-nav").classList.remove("hidden");
  }
  renderHome();
  renderRecipes();
  renderFavorites();
  renderShopping();
  renderAdmin();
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
  const recipe = recipeById(id);
  if (!recipe) return;
  state.favorites = isFavorite(recipe.id)
    ? state.favorites.filter((item) => !sameId(item, recipe.id))
    : [...state.favorites, recipe.id];
  save("douceur-favorites", state.favorites);
  render();
  if (!$("#recipe-modal").classList.contains("hidden")) openRecipe(recipe.id);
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

function parseLines(value) {
  return value.split("\n").map((line) => line.trim()).filter(Boolean);
}

async function loadApprovedRecipes() {
  if (!supabase?.isConfigured()) return;
  try {
    const approved = await supabase.listApprovedRecipes();
    recipes = [...staticRecipes, ...approved];
  } catch {
    recipes = [...staticRecipes];
  }
  renderCategories();
  render();
}

async function submitRecipeForm(form) {
  const status = $("#submission-status");
  if (!supabase?.isConfigured()) {
    status.textContent = "La configuration Supabase n’est pas terminée.";
    return;
  }
  const title = $("#submission-title").value.trim();
  const category = $("#submission-category").value.trim();
  const description = $("#submission-description").value.trim();
  const ingredients = parseLines($("#submission-ingredients").value);
  const steps = parseLines($("#submission-steps").value);
  if (!title || !category || !description || !ingredients.length || !steps.length) {
    status.textContent = "Remplis le titre, la catégorie, la description, les ingrédients et les étapes.";
    return;
  }
  const button = form.querySelector("button[type=\"submit\"]");
  button.disabled = true;
  status.textContent = "Envoi en cours...";
  try {
    await supabase.submitRecipe({
      title,
      category,
      description,
      emoji: $("#submission-emoji").value.trim(),
      prepTime: Number($("#submission-prep-time").value),
      difficulty: $("#submission-difficulty").value,
      servings: Number($("#submission-servings").value),
      ingredients,
      steps,
      allergens: parseLines($("#submission-allergens").value)
    });
    form.reset();
    status.textContent = "Ta recette a été envoyée et attend une validation.";
  } catch (error) {
    status.textContent = error.message || "L’envoi a échoué.";
  } finally {
    button.disabled = false;
  }
}

function submissionStatusLabel(status) {
  return {
    pending: "En attente",
    approved: "Validée",
    rejected: "Refusée"
  }[status] || status;
}

function renderAdminSubmissions() {
  if (state.adminLoading) return "<p>Chargement des propositions...</p>";
  if (!state.adminSubmissions.length) return "<p>Aucune proposition pour le moment.</p>";
  return state.adminSubmissions.map((submission) => {
    const ingredients = Array.isArray(submission.ingredients) ? submission.ingredients : [];
    const steps = Array.isArray(submission.steps) ? submission.steps : [];
    const allergens = Array.isArray(submission.allergens) ? submission.allergens : [];
    return `
      <article class="admin-recipe">
        <div class="admin-recipe-header">
          <div>
            <p class="category">${escapeHtml(submission.category)}</p>
            <h2>${escapeHtml(submission.title)}</h2>
          </div>
          <span class="status ${escapeHtml(submission.status)}">${escapeHtml(submissionStatusLabel(submission.status))}</span>
        </div>
        <p>${escapeHtml(submission.description)}</p>
        <p>${escapeHtml(submission.prep_time)} min · ${escapeHtml(submission.difficulty)} · ${escapeHtml(submission.servings)} portions</p>
        <h3>Ingrédients</h3>
        <ul>${ingredients.map((ingredient) => `<li>${escapeHtml(ingredient)}</li>`).join("")}</ul>
        <h3>Préparation</h3>
        <ol>${steps.map((step) => `<li>${escapeHtml(step)}</li>`).join("")}</ol>
        <h3>Allergènes</h3>
        <p>${allergens.length ? allergens.map((allergen) => escapeHtml(allergen)).join(", ") : "Aucun allergène signalé."}</p>
        ${submission.status === "pending" ? `<div class="admin-actions">
          <button class="button" data-action="review-recipe" data-id="${escapeHtml(submission.id)}" data-status="approved">Valider</button>
          <button class="button button-secondary" data-action="review-recipe" data-id="${escapeHtml(submission.id)}" data-status="rejected">Refuser</button>
        </div>` : ""}
      </article>`;
  }).join("");
}

function renderAdmin() {
  if (state.view !== "admin") return;
  const container = $("#admin-content");
  const session = supabase?.getSession();
  $("#admin-title").textContent = session ? "Dashboard admin" : "Connexion";
  if (!session) {
    const configurationWarning = supabase?.isConfigured() ? "" : "<p>La configuration Supabase n’est pas terminée.</p>";
    container.innerHTML = `
      ${configurationWarning}
      <form id="admin-login-form" class="recipe-form admin-login">
        <label>E-mail
          <input name="email" type="email" required autocomplete="username" />
        </label>
        <label>Mot de passe
          <input name="password" type="password" required autocomplete="current-password" />
        </label>
        <button class="button" type="submit">Se connecter</button>
      </form>
      <p id="admin-status" class="form-status">${escapeHtml(state.adminMessage)}</p>`;
    return;
  }
  if (!supabase?.isConfigured()) {
    container.innerHTML = "<p>La configuration Supabase n’est pas terminée.</p>";
    return;
  }
  if (!state.adminAccessLoaded && !state.adminAccessLoading) {
    checkAdminAccess();
  }
  if (!state.adminAccessLoaded) {
    container.innerHTML = "<p>Vérification des droits...</p>";
    return;
  }
  if (!state.adminIsAdmin) {
    container.innerHTML = `
      <p>Ce compte n’a pas les droits admin.</p>
      <button class="button" data-action="admin-logout">Déconnexion</button>
      <p id="admin-status" class="form-status">${escapeHtml(state.adminMessage)}</p>`;
    return;
  }
  if (!state.adminLoaded && !state.adminLoading) {
    loadAdminSubmissions();
  }
  const pending = state.adminSubmissions.filter((submission) => submission.status === "pending").length;
  container.innerHTML = `
    <div class="admin-toolbar">
      <p>${pending} proposition(s) en attente</p>
      <button class="button" data-action="admin-refresh">Actualiser</button>
      <button class="button button-secondary" data-action="admin-logout">Déconnexion</button>
    </div>
    <p id="admin-status" class="form-status">${escapeHtml(state.adminMessage)}</p>
    <div>${renderAdminSubmissions()}</div>`;
}

async function checkAdminAccess() {
  if (state.adminAccessLoading) return;
  state.adminAccessLoading = true;
  try {
    state.adminIsAdmin = await supabase.isAdmin();
  } catch (error) {
    state.adminIsAdmin = false;
    state.adminMessage = error.message || "Impossible de vérifier les droits.";
  } finally {
    state.adminAccessLoading = false;
    state.adminAccessLoaded = true;
    if (state.view === "admin") renderAdmin();
  }
}

async function loadAdminSubmissions() {
  if (state.adminLoading) return;
  state.adminLoading = true;
  try {
    state.adminSubmissions = await supabase.listSubmissions();
  } catch (error) {
    state.adminMessage = error.message || "Impossible de charger les propositions.";
  } finally {
    state.adminLoading = false;
    state.adminLoaded = true;
    if (state.view === "admin") renderAdmin();
  }
}

async function adminLogin(form) {
  const status = $("#admin-status");
  const data = new FormData(form);
  const button = form.querySelector("button[type=\"submit\"]");
  button.disabled = true;
  status.textContent = "Connexion...";
  try {
    await supabase.signIn(String(data.get("email") || "").trim(), String(data.get("password") || ""));
    state.adminAccessLoaded = false;
    state.adminAccessLoading = false;
    state.adminIsAdmin = false;
    state.adminLoaded = false;
    state.adminSubmissions = [];
    state.adminMessage = "";
    state.view = "admin";
    render();
  } catch (error) {
    status.textContent = error.message || "Connexion impossible.";
    button.disabled = false;
  }
}

async function adminLogout() {
  await supabase.signOut();
  state.adminAccessLoaded = false;
  state.adminAccessLoading = false;
  state.adminIsAdmin = false;
  state.adminLoaded = false;
  state.adminSubmissions = [];
  state.adminMessage = "";
  render();
}

async function reviewSubmission(id, status) {
  const statusElement = $("#admin-status");
  if (statusElement) statusElement.textContent = "Mise à jour...";
  try {
    await supabase.reviewSubmission(id, status);
    state.adminMessage = status === "approved" ? "Recette validée et publiée." : "Recette refusée.";
    state.adminLoaded = false;
    await loadAdminSubmissions();
    await loadApprovedRecipes();
  } catch (error) {
    state.adminMessage = error.message || "La mise à jour a échoué.";
    if (state.view === "admin") renderAdmin();
  }
}

document.addEventListener("click", (event) => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) {
    event.preventDefault();
    if (viewButton.dataset.view === "admin") {
      state.adminLoaded = false;
      state.adminMessage = "";
    }
    state.view = viewButton.dataset.view;
    render();
    return;
  }

  const actionButton = event.target.closest("[data-action]");
  if (!actionButton) return;
  const { action, id } = actionButton.dataset;

  if (action === "open") openRecipe(id);
  if (action === "close") closeRecipe();
  if (action === "favorite") toggleFavorite(id);
  if (action === "add-shopping") addRecipeToShopping(id);
  if (action === "print") {
    document.body.classList.add("printing-recipe");
    window.print();
  }
  if (action === "add-ingredient") addIngredientToShopping(id, actionButton.dataset.index);
  if (action === "admin-logout") adminLogout();
  if (action === "admin-refresh") {
    state.adminLoaded = false;
    state.adminMessage = "";
    loadAdminSubmissions();
  }
  if (action === "review-recipe") {
    actionButton.disabled = true;
    reviewSubmission(id, actionButton.dataset.status);
  }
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

document.addEventListener("submit", (event) => {
  if (event.target.id === "submission-form") {
    event.preventDefault();
    submitRecipeForm(event.target);
  }
  if (event.target.id === "admin-login-form") {
    event.preventDefault();
    adminLogin(event.target);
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

window.addEventListener("afterprint", () => {
  document.body.classList.remove("printing-recipe");
});

renderCategories();
render();
loadApprovedRecipes();
