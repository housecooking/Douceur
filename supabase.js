(() => {
  const config = window.DOUCEUR_SUPABASE_CONFIG || {};
  const baseUrl = (config.url || "").replace(/\/+$/, "");
  const sessionKey = "douceur-supabase-session";
  let session = loadSession();

  function loadSession() {
    try {
      const value = JSON.parse(localStorage.getItem(sessionKey));
      return value && value.access_token ? value : null;
    } catch {
      return null;
    }
  }

  function saveSession(value) {
    session = value;
    if (value) {
      localStorage.setItem(sessionKey, JSON.stringify(value));
    } else {
      localStorage.removeItem(sessionKey);
    }
  }

  function isConfigured() {
    return Boolean(config.url && config.anonKey);
  }

  async function request(path, { method = "GET", body, token, headers = {} } = {}) {
    if (!isConfigured()) throw new Error("Supabase n’est pas configuré.");
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${token || config.anonKey}`,
        "Content-Type": "application/json",
        ...headers
      },
      body: body ? JSON.stringify(body) : undefined
    });
    const text = await response.text();
    let data = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }
    if (!response.ok) {
      const message = data && data.message ? data.message : "La requête Supabase a échoué.";
      throw new Error(message);
    }
    return data;
  }

  function tokenHasAdminRole(token) {
    try {
      const encoded = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      const padded = encoded.padEnd(encoded.length + ((4 - (encoded.length % 4)) % 4), "=");
      const payload = JSON.parse(atob(padded));
      return payload.app_metadata?.role === "admin";
    } catch {
      return false;
    }
  }

  function getSession() {
    return session;
  }

  function isAdmin() {
    return Boolean(session && (
      session.user?.app_metadata?.role === "admin" || tokenHasAdminRole(session.access_token)
    ));
  }

  async function refreshSession() {
    if (!session?.refresh_token) {
      saveSession(null);
      return null;
    }
    const refreshed = await request("/auth/v1/token?grant_type=refresh_token", {
      method: "POST",
      body: { refresh_token: session.refresh_token }
    });
    saveSession(refreshed);
    return refreshed;
  }

  async function getAccessToken() {
    if (!session) return null;
    if (session.expires_at && session.expires_at * 1000 <= Date.now() + 60000) {
      try {
        const refreshed = await refreshSession();
        return refreshed?.access_token || null;
      } catch {
        saveSession(null);
        return null;
      }
    }
    return session.access_token;
  }

  async function signIn(email, password) {
    const value = await request("/auth/v1/token?grant_type=password", {
      method: "POST",
      body: { email, password }
    });
    saveSession(value);
    return value;
  }

  async function signOut() {
    const token = session?.access_token;
    saveSession(null);
    if (token) {
      await request("/auth/v1/logout", { method: "POST", token }).catch(() => undefined);
    }
  }

  async function submitRecipe(recipe) {
    return request("/rest/v1/recipe_submissions", {
      method: "POST",
      body: {
        title: recipe.title,
        description: recipe.description,
        category: recipe.category,
        emoji: recipe.emoji || "🍰",
        prep_time: recipe.prepTime,
        difficulty: recipe.difficulty,
        servings: recipe.servings,
        ingredients: recipe.ingredients,
        steps: recipe.steps,
        allergens: recipe.allergens,
        status: "pending"
      },
      headers: { Prefer: "return=minimal" }
    });
  }

  async function listApprovedRecipes() {
    const rows = await request("/rest/v1/recipe_submissions?select=id,title,description,category,emoji,prep_time,difficulty,servings,ingredients,steps,allergens,created_at&status=eq.approved&order=created_at.desc");
    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      emoji: row.emoji,
      prepTime: row.prep_time,
      difficulty: row.difficulty,
      servings: row.servings,
      ingredients: Array.isArray(row.ingredients) ? row.ingredients : [],
      steps: Array.isArray(row.steps) ? row.steps : [],
      allergens: Array.isArray(row.allergens) ? row.allergens : [],
      featured: false
    }));
  }

  async function listSubmissions() {
    const token = await getAccessToken();
    if (!token) throw new Error("Ta session a expiré. Reconnecte-toi.");
    return request("/rest/v1/recipe_submissions?select=*&order=created_at.desc", { token });
  }

  async function reviewSubmission(id, status) {
    if (!["approved", "rejected"].includes(status)) throw new Error("Statut invalide.");
    const token = await getAccessToken();
    if (!token) throw new Error("Ta session a expiré. Reconnecte-toi.");
    const rows = await request(`/rest/v1/recipe_submissions?id=eq.${encodeURIComponent(id)}`, {
      method: "PATCH",
      token,
      body: { status, reviewed_at: new Date().toISOString() },
      headers: { Prefer: "return=representation" }
    });
    if (!Array.isArray(rows) || rows.length === 0) {
      throw new Error("La recette n’a pas pu être mise à jour.");
    }
    return rows[0];
  }

  window.DouceurSupabase = {
    isConfigured,
    getSession,
    isAdmin,
    signIn,
    signOut,
    submitRecipe,
    listApprovedRecipes,
    listSubmissions,
    reviewSubmission
  };
})();
