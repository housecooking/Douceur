import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { favoritesQuery, recipesQuery } from "@/api/queries";
import { RecipeCard } from "@/components/recipe-card";
import { SiteHeader } from "@/components/site-header";
import { useFavoriteToggle } from "@/hooks/use-favorite-toggle";

const Recipes = () => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const { data: recipes = [], isLoading, error } = useQuery(recipesQuery(query, category));
  const { data: favorites = [] } = useQuery(favoritesQuery);
  const toggleFavorite = useFavoriteToggle();
  const favoriteIds = new Set(favorites.map((recipe) => recipe.id));
  const categories = [...new Set(recipes.map((recipe) => recipe.category).filter(Boolean))];

  return (
    <div className="min-h-full bg-[#fff8f0]">
      <SiteHeader />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-10">
        <h1 className="text-3xl font-bold text-[#7a3e2d]">Toutes les recettes sucrées</h1>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher une recette ou un ingrédient"
            className="flex-1 rounded-full border border-[#d8c4b2] bg-white px-4 py-2 text-[#4b332a]"
          />
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="rounded-full border border-[#d8c4b2] bg-white px-4 py-2 text-[#4b332a]"
          >
            <option value="">Toutes les catégories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        {isLoading ? <p className="text-[#7a6558]">Chargement…</p> : null}
        {error ? <p className="text-[#a33b32]">{error.message}</p> : null}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {recipes.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              isFavorite={favoriteIds.has(recipe.id)}
              onToggleFavorite={() =>
                toggleFavorite.mutate({ recipeId: recipe.id, isFavorite: favoriteIds.has(recipe.id) })
              }
            />
          ))}
        </div>
        {!isLoading && recipes.length === 0 ? <p className="text-[#7a6558]">Aucune recette trouvée.</p> : null}
      </main>
    </div>
  );
};

export const Route = createFileRoute("/recipes/")({
  component: Recipes,
});
