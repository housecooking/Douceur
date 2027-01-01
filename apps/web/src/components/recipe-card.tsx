import { Link } from "@tanstack/react-router";

import type { RecipeRead } from "@/api/generated/types.gen";

interface RecipeCardProps {
  recipe: RecipeRead;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
}

export const RecipeCard = ({ recipe, isFavorite = false, onToggleFavorite }: RecipeCardProps) => (
  <article className="relative overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-[#eadfd2]">
    <Link
      to="/recipes/$recipeId"
      params={{ recipeId: String(recipe.id) }}
      className="block"
      aria-label={`Voir ${recipe.title}`}
    >
      {recipe.image_url ? (
        <img src={recipe.image_url} alt={recipe.title} className="h-48 w-full object-cover" />
      ) : (
        <div className="flex h-48 items-center justify-center bg-[#f3dfcf] text-sm text-[#7a3e2d]">
          Douceur
        </div>
      )}
      <div className="space-y-2 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-[#6b7f5a]">{recipe.category}</p>
        <h2 className="text-xl font-semibold text-[#4b332a]">{recipe.title}</h2>
        <p className="text-sm text-[#7a6558]">
          {recipe.prep_time_minutes} min · {recipe.difficulty}
        </p>
      </div>
    </Link>
    {onToggleFavorite ? (
      <button
        type="button"
        onClick={onToggleFavorite}
        aria-label={isFavorite ? `Retirer ${recipe.title} des favoris` : `Ajouter ${recipe.title} aux favoris`}
        className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-lg shadow"
      >
        {isFavorite ? "♥" : "♡"}
      </button>
    ) : null}
  </article>
);
