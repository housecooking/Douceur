import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { updateRecipe } from "@/api/douceur";
import { adminRecipesQuery, meQuery } from "@/api/queries";
import { RecipeForm } from "@/components/recipe-form";
import { SiteHeader } from "@/components/site-header";

const EditRecipe = () => {
  const { recipeId } = Route.useParams();
  const id = Number(recipeId);
  const { data: me } = useQuery(meQuery);
  const { data: recipes = [], isLoading } = useQuery({
    ...adminRecipesQuery,
    enabled: me?.is_admin === true,
  });
  const recipe = recipes.find((item) => item.id === id);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return (
    <div className="min-h-full bg-[#fff8f0]">
      <SiteHeader />
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-10">
        <h1 className="text-3xl font-bold text-[#7a3e2d]">Modifier la recette</h1>
        {!me?.is_admin ? <p className="text-[#a33b32]">Accès administrateur requis.</p> : null}
        {isLoading ? <p className="text-[#7a6558]">Chargement…</p> : null}
        {me?.is_admin && !isLoading && !recipe ? <p className="text-[#a33b32]">Recette introuvable.</p> : null}
        {recipe ? (
          <RecipeForm
            initialValue={recipe}
            submitLabel="Enregistrer les modifications"
            onSubmit={async (input) => {
              await updateRecipe(id, input);
              await queryClient.invalidateQueries({ queryKey: ["admin-recipes"] });
              await navigate({ to: "/admin" });
            }}
          />
        ) : null}
      </main>
    </div>
  );
};

export const Route = createFileRoute("/admin/$recipeId")({
  component: EditRecipe,
});
