import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { favoritesQuery, recipesQuery } from "@/api/queries";
import { RecipeCard } from "@/components/recipe-card";
import { SiteHeader } from "@/components/site-header";
import { useFavoriteToggle } from "@/hooks/use-favorite-toggle";

const Home = () => {
  const { data: recipes = [], isLoading, error } = useQuery(recipesQuery());
  const { data: favorites = [] } = useQuery(favoritesQuery);
  const toggleFavorite = useFavoriteToggle();
  const featured = recipes.find((recipe) => recipe.is_recipe_of_day);
  const favoriteIds = new Set(favorites.map((recipe) => recipe.id));

  return (
    <div className="min-h-full bg-[#fff8f0]">
      <SiteHeader />
      <main className="mx-auto max-w-6xl space-y-10 px-4 py-10">
        <section className="rounded-3xl bg-[#f3dfcf] px-6 py-10 text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#6b7f5a]">Recettes sucrées</p>
          <h1 className="mt-2 text-4xl font-bold text-[#7a3e2d]">Le plaisir du sucré, simplement.</h1>
          <p className="mx-auto mt-3 max-w-2xl text-[#7a6558]">
            Gâteaux, tartes, cookies et desserts à préparer avec plaisir.
          </p>
          <Link
            to="/recipes"
            className="mt-6 inline-block rounded-full bg-[#b85c38] px-5 py-2 font-semibold text-white hover:bg-[#9e4b2d]"
          >
            Voir toutes les recettes
          </Link>
        </section>

        {isLoading ? <p className="text-[#7a6558]">Chargement…</p> : null}
        {error ? <p className="text-[#a33b32]">{error.message}</p> : null}

        {featured ? (
          <section className="space-y-4">
            <h2 className="text-2xl font-semibold text-[#4b332a]">La recette du jour</h2>
            <div className="max-w-sm">
              <RecipeCard
                recipe={featured}
                isFavorite={favoriteIds.has(featured.id)}
                onToggleFavorite={() =>
                  toggleFavorite.mutate({ recipeId: featured.id, isFavorite: favoriteIds.has(featured.id) })
                }
              />
            </div>
          </section>
        ) : null}

        <section className="space-y-4">
          <h2 className="text-2xl font-semibold text-[#4b332a]">Nos recettes</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {recipes.slice(0, 6).map((recipe) => (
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
          {!isLoading && recipes.length === 0 ? <p className="text-[#7a6558]">Aucune recette pour le moment.</p> : null}
        </section>
      </main>
    </div>
  );
};

export const Route = createFileRoute("/")({
  component: Home,
});
