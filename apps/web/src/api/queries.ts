import { queryOptions } from "@tanstack/react-query";

import {
  getMe,
  getRecipe,
  listAdminRecipes,
  listFavorites,
  listRecipes,
  listShoppingItems,
} from "@/api/douceur";

export const meQuery = queryOptions({
  queryKey: ["me"],
  queryFn: getMe,
});

export const recipesQuery = (query?: string, category?: string) =>
  queryOptions({
    queryKey: ["recipes", query ?? "", category ?? ""],
    queryFn: () => listRecipes(query, category),
  });

export const recipeQuery = (recipeId: number) =>
  queryOptions({
    queryKey: ["recipe", recipeId],
    queryFn: () => getRecipe(recipeId),
  });

export const favoritesQuery = queryOptions({
  queryKey: ["favorites"],
  queryFn: listFavorites,
});

export const shoppingItemsQuery = queryOptions({
  queryKey: ["shopping-items"],
  queryFn: listShoppingItems,
});

export const adminRecipesQuery = queryOptions({
  queryKey: ["admin-recipes"],
  queryFn: listAdminRecipes,
});
