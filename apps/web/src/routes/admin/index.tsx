import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { deleteRecipe, featureRecipe } from "@/api/douceur";
import { adminRecipesQuery, meQuery } from "@/api/queries";
import { SiteHeader } from "@/components/site-header";

const Admin = () => {
  const { data: me } = useQuery(meQuery);
  const { data: recipes = [], isLoading, error } = useQuery({
    ...adminRecipesQuery,
    enabled: me?.is_admin === true,
  });
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["admin-recipes"] });
  const feature = useMutation({
    mutationFn: (recipeId: number) => featureRecipe(recipeId),
    onSuccess: invalidate,
  });
  const remove = useMutation({
    mutationFn: (recipeId: number) => deleteRecipe(recipeId),
    onSuccess: invalidate,
  });

  return (
    <div className="min-h-full bg-[#fff8f0]">
      <SiteHeader />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-10">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-3xl font-bold text-[#7a3e2d]">Administration</h1>
          {me?.is_admin ? (
            <Link to="/admin/new" className="rounded-full bg-[#b85c38] px-4 py-2 font-semibold text-white">
              Nouvelle recette
            </Link>
          ) : null}
        </div>
        {!me?.is_admin ? <p className="text-[#a33b32]">Accès administrateur requis.</p> : null}
        {isLoading ? <p className="text-[#7a6558]">Chargement…</p> : null}
        {error ? <p className="text-[#a33b32]">{error.message}</p> : null}
        <div className="space-y-3">
          {recipes.map((recipe) => (
            <article key={recipe.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
              <div className="min-w-52 flex-1">
                <h2 className="font-semibold text-[#4b332a]">{recipe.title}</h2>
                <p className="text-sm text-[#7a6558]">
                  {recipe.is_published ? "Publiée" : "Brouillon"}
                  {recipe.is_recipe_of_day ? " · Recette du jour" : ""}
                </p>
              </div>
              <Link
                to="/admin/$recipeId"
                params={{ recipeId: String(recipe.id) }}
                className="rounded-full border border-[#b85c38] px-3 py-1 text-sm text-[#b85c38]"
              >
                Modifier
              </Link>
              <button
                type="button"
                onClick={() => feature.mutate(recipe.id)}
                className="rounded-full border border-[#6b7f5a] px-3 py-1 text-sm text-[#6b7f5a]"
              >
                Mettre en avant
              </button>
              <button
                type="button"
                onClick={() => remove.mutate(recipe.id)}
                className="rounded-full px-3 py-1 text-sm text-[#a33b32]"
              >
                Supprimer
              </button>
            </article>
          ))}
        </div>
        {feature.error ? <p className="text-sm text-[#a33b32]">{feature.error.message}</p> : null}
        {remove.error ? <p className="text-sm text-[#a33b32]">{remove.error.message}</p> : null}
      </main>
    </div>
  );
};

export const Route = createFileRoute("/admin/")({
  component: Admin,
});
