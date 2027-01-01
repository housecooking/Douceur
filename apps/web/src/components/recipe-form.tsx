import { useState } from "react";
import type { FormEvent } from "react";

import type { RecipeInput, RecipeRead } from "@/api/generated/types.gen";

const lines = (value: string): string[] =>
  value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const inputClass =
  "w-full rounded-lg border border-[#d8c4b2] bg-white px-3 py-2 text-[#4b332a] focus:border-[#b85c38] focus:outline-none";

interface RecipeFormProps {
  initialValue?: RecipeRead;
  submitLabel: string;
  onSubmit: (input: RecipeInput) => Promise<void>;
}

export const RecipeForm = ({ initialValue, submitLabel, onSubmit }: RecipeFormProps) => {
  const [title, setTitle] = useState(initialValue?.title ?? "");
  const [description, setDescription] = useState(initialValue?.description ?? "");
  const [imageUrl, setImageUrl] = useState(initialValue?.image_url ?? "");
  const [category, setCategory] = useState(initialValue?.category ?? "Desserts");
  const [prepTime, setPrepTime] = useState(String(initialValue?.prep_time_minutes ?? 30));
  const [difficulty, setDifficulty] = useState(initialValue?.difficulty ?? "Facile");
  const [servings, setServings] = useState(String(initialValue?.servings ?? 4));
  const [ingredients, setIngredients] = useState(initialValue?.ingredients.join("\n") ?? "");
  const [steps, setSteps] = useState(initialValue?.steps.join("\n") ?? "");
  const [allergens, setAllergens] = useState(initialValue?.allergens.join("\n") ?? "");
  const [isPublished, setIsPublished] = useState(initialValue?.is_published ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        image_url: imageUrl.trim() || null,
        category: category.trim() || "Desserts",
        prep_time_minutes: Number(prepTime),
        difficulty: difficulty.trim() || "Facile",
        servings: Number(servings),
        ingredients: lines(ingredients),
        steps: lines(steps),
        allergens: lines(allergens),
        is_published: isPublished,
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Enregistrement impossible");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-[#eadfd2]">
      <label className="block space-y-1 text-sm font-medium text-[#5f4a3f]">
        Titre
        <input required value={title} onChange={(event) => setTitle(event.target.value)} className={inputClass} />
      </label>
      <label className="block space-y-1 text-sm font-medium text-[#5f4a3f]">
        Description
        <textarea value={description} onChange={(event) => setDescription(event.target.value)} className={inputClass} />
      </label>
      <label className="block space-y-1 text-sm font-medium text-[#5f4a3f]">
        URL de la photo
        <input value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} className={inputClass} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1 text-sm font-medium text-[#5f4a3f]">
          Catégorie
          <input value={category} onChange={(event) => setCategory(event.target.value)} className={inputClass} />
        </label>
        <label className="block space-y-1 text-sm font-medium text-[#5f4a3f]">
          Difficulté
          <input value={difficulty} onChange={(event) => setDifficulty(event.target.value)} className={inputClass} />
        </label>
        <label className="block space-y-1 text-sm font-medium text-[#5f4a3f]">
          Temps en minutes
          <input
            required
            type="number"
            min={1}
            value={prepTime}
            onChange={(event) => setPrepTime(event.target.value)}
            className={inputClass}
          />
        </label>
        <label className="block space-y-1 text-sm font-medium text-[#5f4a3f]">
          Portions
          <input
            required
            type="number"
            min={1}
            value={servings}
            onChange={(event) => setServings(event.target.value)}
            className={inputClass}
          />
        </label>
      </div>
      <label className="block space-y-1 text-sm font-medium text-[#5f4a3f]">
        Ingrédients, un par ligne
        <textarea required rows={5} value={ingredients} onChange={(event) => setIngredients(event.target.value)} className={inputClass} />
      </label>
      <label className="block space-y-1 text-sm font-medium text-[#5f4a3f]">
        Étapes, une par ligne
        <textarea required rows={6} value={steps} onChange={(event) => setSteps(event.target.value)} className={inputClass} />
      </label>
      <label className="block space-y-1 text-sm font-medium text-[#5f4a3f]">
        Allergènes, un par ligne, ou vide si aucun
        <textarea rows={3} value={allergens} onChange={(event) => setAllergens(event.target.value)} className={inputClass} />
      </label>
      <label className="flex items-center gap-2 text-sm font-medium text-[#5f4a3f]">
        <input type="checkbox" checked={isPublished} onChange={(event) => setIsPublished(event.target.checked)} />
        Publier la recette
      </label>
      {error ? <p className="text-sm text-[#a33b32]">{error}</p> : null}
      <button
        type="submit"
        disabled={saving}
        className="rounded-full bg-[#b85c38] px-5 py-2 font-semibold text-white hover:bg-[#9e4b2d] disabled:opacity-50"
      >
        {saving ? "Enregistrement…" : submitLabel}
      </button>
    </form>
  );
};
