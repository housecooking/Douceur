import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";

import { favoritesQuery } from "@/api/queries";
import { RecipeCard } from "@/components/recipe-card";
import { SiteHeader } from "@/components/site-header";
import { useFavoriteToggle } from "@/hooks/use-favorite-toggle";

const Favorites = () => {
  const { data: favorites = [], isLoading, error } = useQuery(favoritesQuery);
  const toggleFavorite = useFavoriteToggle();

  return (
    <div className="min-h-full bg-[#fff8f0]">
      <SiteHeader />
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-10">
        <h1 className="text-3xl font-bold text-[#7a3e2d]">Mes recettes favorites</h1>
        {isLoading ? <p className="text-[#7a6558]">Chargement…</p> : null}
        {error ? <p className="text-[#a33b32]">{error.message}</p> : null}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {favorites.map((recipe) => (
            <RecipeCard
              key={recipe.id}
              recipe={recipe}
              isFavorite
              onToggleFavorite={() => toggleFavorite.mutate({ recipeId: recipe.id, isFavorite: true })}
            />
          ))}
        </div>
        {!isLoading && favorites.length === 0 ? (
          <p className="text-[#7a6558]">Vous n’avez pas encore de recette favorite.</p>
        ) : null}
      </main>
    </div>
  );
};

export const Route = createFileRoute("/favorites/")({
  component: Favorites,
});
