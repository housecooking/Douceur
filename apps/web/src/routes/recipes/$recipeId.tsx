import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { addRecipeToShoppingList } from "@/api/douceur";
import { favoritesQuery, recipeQuery } from "@/api/queries";
import { SiteHeader } from "@/components/site-header";
import { useFavoriteToggle } from "@/hooks/use-favorite-toggle";

const RecipeDetail = () => {
  const { recipeId } = Route.useParams();
  const id = Number(recipeId);
  const { data: recipe, isLoading, error } = useQuery(recipeQuery(id));
  const { data: favorites = [] } = useQuery(favoritesQuery);
  const toggleFavorite = useFavoriteToggle();
  const queryClient = useQueryClient();
  const [checkedIngredients, setCheckedIngredients] = useState<number[]>([]);
  const shopping = useMutation({
    mutationFn: () => addRecipeToShoppingList(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["shopping-items"] }),
  });

  if (isLoading) {
    return (
      <div className="min-h-full bg-[#fff8f0]">
        <SiteHeader />
        <p className="p-10 text-[#7a6558]">Chargement…</p>
      </div>
    );
  }

  if (error || !recipe) {
    return (
      <div className="min-h-full bg-[#fff8f0]">
        <SiteHeader />
        <p className="p-10 text-[#a33b32]">{error?.message ?? "Recette introuvable"}</p>
      </div>
    );
  }

  const isFavorite = favorites.some((favorite) => favorite.id === recipe.id);
  const toggleIngredient = (index: number) => {
    setCheckedIngredients((current) =>
      current.includes(index) ? current.filter((item) => item !== index) : [...current, index],
    );
  };

  return (
    <div className="min-h-full bg-[#fff8f0]">
      <SiteHeader />
      <main className="mx-auto max-w-4xl space-y-8 px-4 py-10">
        {recipe.image_url ? (
          <img src={recipe.image_url} alt={recipe.title} className="h-72 w-full rounded-3xl object-cover" />
        ) : (
          <div className="flex h-72 items-center justify-center rounded-3xl bg-[#f3dfcf] text-[#7a3e2d]">Douceur</div>
        )}
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-wide text-[#6b7f5a]">{recipe.category}</p>
          <h1 className="text-4xl font-bold text-[#7a3e2d]">{recipe.title}</h1>
          <p className="text-[#7a6558]">{recipe.description}</p>
          <p className="text-sm text-[#7a6558]">
            {recipe.prep_time_minutes} min · {recipe.difficulty} · {recipe.servings} portions
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => toggleFavorite.mutate({ recipeId: recipe.id, isFavorite })}
              className="rounded-full border border-[#b85c38] px-4 py-2 font-semibold text-[#b85c38]"
            >
              {isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
            </button>
            <button
              type="button"
              onClick={() => shopping.mutate()}
              disabled={shopping.isPending}
              className="rounded-full bg-[#b85c38] px-4 py-2 font-semibold text-white hover:bg-[#9e4b2d] disabled:opacity-50"
            >
              {shopping.isPending ? "Ajout…" : "Ajouter à la liste de courses"}
            </button>
          </div>
          {shopping.isSuccess ? <p className="text-sm text-[#6b7f5a]">Ingrédients ajoutés à la liste de courses.</p> : null}
          {shopping.error ? <p className="text-sm text-[#a33b32]">{shopping.error.message}</p> : null}
        </div>

        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#eadfd2]">
          <h2 className="text-2xl font-semibold text-[#4b332a]">Allergènes</h2>
          {recipe.allergens.length > 0 ? (
            <ul className="mt-3 list-disc pl-5 text-[#7a6558]">
              {recipe.allergens.map((allergen) => (
                <li key={allergen}>{allergen}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-[#7a6558]">Aucun allergène signalé.</p>
          )}
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#eadfd2]">
          <h2 className="text-2xl font-semibold text-[#4b332a]">Ingrédients</h2>
          <ul className="mt-3 space-y-2">
            {recipe.ingredients.map((ingredient, index) => (
              <li key={ingredient} className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={checkedIngredients.includes(index)}
                  onChange={() => toggleIngredient(index)}
                  aria-label={`Cocher ${ingredient}`}
                />
                <span className={checkedIngredients.includes(index) ? "line-through text-[#a89688]" : "text-[#5f4a3f]"}>
                  {ingredient}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#eadfd2]">
          <h2 className="text-2xl font-semibold text-[#4b332a]">Préparation</h2>
          <ol className="mt-3 list-decimal space-y-3 pl-5 text-[#5f4a3f]">
            {recipe.steps.map((step, index) => (
              <li key={`${index}-${step}`}>{step}</li>
            ))}
          </ol>
        </section>
      </main>
    </div>
  );
};

export const Route = createFileRoute("/recipes/$recipeId")({
  component: RecipeDetail,
});
