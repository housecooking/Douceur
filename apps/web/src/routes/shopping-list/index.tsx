import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import type { FormEvent } from "react";

import { addShoppingItem, checkShoppingItem, deleteShoppingItem } from "@/api/douceur";
import { shoppingItemsQuery } from "@/api/queries";
import { SiteHeader } from "@/components/site-header";

const ShoppingList = () => {
  const { data: items = [], isLoading, error } = useQuery(shoppingItemsQuery);
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("");
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["shopping-items"] });
  const addItem = useMutation({
    mutationFn: () => addShoppingItem({ name: name.trim(), quantity: quantity.trim() }),
    onSuccess: () => {
      setName("");
      setQuantity("");
      invalidate();
    },
  });
  const checkItem = useMutation({
    mutationFn: ({ itemId, checked }: { itemId: number; checked: boolean }) => checkShoppingItem(itemId, checked),
    onSuccess: invalidate,
  });
  const removeItem = useMutation({
    mutationFn: (itemId: number) => deleteShoppingItem(itemId),
    onSuccess: invalidate,
  });

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (name.trim()) {
      addItem.mutate();
    }
  };

  return (
    <div className="min-h-full bg-[#fff8f0]">
      <SiteHeader />
      <main className="mx-auto max-w-3xl space-y-6 px-4 py-10">
        <h1 className="text-3xl font-bold text-[#7a3e2d]">Ma liste de courses</h1>
        <form onSubmit={submit} className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm sm:flex-row">
          <input
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Article"
            className="flex-1 rounded-lg border border-[#d8c4b2] px-3 py-2"
          />
          <input
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            placeholder="Quantité"
            className="rounded-lg border border-[#d8c4b2] px-3 py-2"
          />
          <button
            type="submit"
            disabled={addItem.isPending}
            className="rounded-full bg-[#b85c38] px-4 py-2 font-semibold text-white disabled:opacity-50"
          >
            Ajouter
          </button>
        </form>
        {addItem.error ? <p className="text-sm text-[#a33b32]">{addItem.error.message}</p> : null}
        {isLoading ? <p className="text-[#7a6558]">Chargement…</p> : null}
        {error ? <p className="text-[#a33b32]">{error.message}</p> : null}
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
              <input
                type="checkbox"
                checked={item.checked}
                onChange={(event) => checkItem.mutate({ itemId: item.id, checked: event.target.checked })}
                aria-label={`Cocher ${item.name}`}
              />
              <span className={item.checked ? "flex-1 line-through text-[#a89688]" : "flex-1 text-[#5f4a3f]"}>
                {item.name}
                {item.quantity ? ` · ${item.quantity}` : ""}
              </span>
              <button
                type="button"
                onClick={() => removeItem.mutate(item.id)}
                className="text-sm text-[#a33b32]"
                aria-label={`Supprimer ${item.name}`}
              >
                Supprimer
              </button>
            </li>
          ))}
        </ul>
        {!isLoading && items.length === 0 ? <p className="text-[#7a6558]">Votre liste de courses est vide.</p> : null}
      </main>
    </div>
  );
};

export const Route = createFileRoute("/shopping-list/")({
  component: ShoppingList,
});
