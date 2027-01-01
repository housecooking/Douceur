import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";

import { createRecipe } from "@/api/douceur";
import { meQuery } from "@/api/queries";
import { RecipeForm } from "@/components/recipe-form";
import { SiteHeader } from "@/components/site-header";

const NewRecipe = () => {
  const { data: me } = useQuery(meQuery);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return (
    <div className="min-h-full bg-[#fff8f0]">
      <SiteHeader />
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-10">
        <h1 className="text-3xl font-bold text-[#7a3e2d]">Nouvelle recette</h1>
        {!me?.is_admin ? <p className="text-[#a33b32]">Accès administrateur requis.</p> : null}
        {me?.is_admin ? (
          <RecipeForm
            submitLabel="Créer la recette"
            onSubmit={async (input) => {
              await createRecipe(input);
              await queryClient.invalidateQueries({ queryKey: ["admin-recipes"] });
              await navigate({ to: "/admin" });
            }}
          />
        ) : null}
      </main>
    </div>
  );
};

export const Route = createFileRoute("/admin/new")({
  component: NewRecipe,
});
