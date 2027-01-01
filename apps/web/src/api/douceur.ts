import {
  adminCreateRecipe,
  adminDeleteAdminRecipe,
  adminFeatureRecipe,
  adminListAdminRecipes,
  adminUpdateRecipe,
  meAddRecipeToShoppingList,
  meAddShoppingItem,
  meCheckShoppingItem,
  meDeleteShoppingItem,
  meGetMe,
  meListFavorites,
  meListShoppingItems,
  recipesAddFavorite,
  recipesGetRecipe,
  recipesGetRecipeOfDay,
  recipesListRecipes,
  recipesRemoveFavorite,
} from "@/api/generated/sdk.gen";
import type {
  IdentityRead,
  RecipeInput,
  RecipeRead,
  ShoppingItemInput,
  ShoppingItemRead,
} from "@/api/generated/types.gen";
import { unwrap } from "@/api/unwrap";

export const getMe = (): Promise<IdentityRead> => unwrap(meGetMe({ throwOnError: true }));

export const listRecipes = (query?: string, category?: string): Promise<RecipeRead[]> =>
  unwrap(recipesListRecipes({ query: { query, category }, throwOnError: true }));

export const getRecipe = (recipeId: number): Promise<RecipeRead> =>
  unwrap(recipesGetRecipe({ path: { recipe_id: recipeId }, throwOnError: true }));

export const getRecipeOfDay = (): Promise<RecipeRead> =>
  unwrap(recipesGetRecipeOfDay({ throwOnError: true }));

export const listFavorites = (): Promise<RecipeRead[]> => unwrap(meListFavorites({ throwOnError: true }));

export const addFavorite = async (recipeId: number): Promise<void> => {
  await unwrap(recipesAddFavorite({ path: { recipe_id: recipeId }, throwOnError: true }));
};

export const removeFavorite = async (recipeId: number): Promise<void> => {
  await unwrap(recipesRemoveFavorite({ path: { recipe_id: recipeId }, throwOnError: true }));
};

export const listShoppingItems = (): Promise<ShoppingItemRead[]> =>
  unwrap(meListShoppingItems({ throwOnError: true }));

export const addShoppingItem = (input: ShoppingItemInput): Promise<ShoppingItemRead> =>
  unwrap(meAddShoppingItem({ body: input, throwOnError: true }));

export const addRecipeToShoppingList = (recipeId: number): Promise<ShoppingItemRead[]> =>
  unwrap(meAddRecipeToShoppingList({ path: { recipe_id: recipeId }, throwOnError: true }));

export const checkShoppingItem = (itemId: number, checked: boolean): Promise<ShoppingItemRead> =>
  unwrap(
    meCheckShoppingItem({
      path: { item_id: itemId },
      body: { checked },
      throwOnError: true,
    }),
  );

export const deleteShoppingItem = async (itemId: number): Promise<void> => {
  await unwrap(meDeleteShoppingItem({ path: { item_id: itemId }, throwOnError: true }));
};

export const listAdminRecipes = (): Promise<RecipeRead[]> =>
  unwrap(adminListAdminRecipes({ throwOnError: true }));

export const createRecipe = (input: RecipeInput): Promise<RecipeRead> =>
  unwrap(adminCreateRecipe({ body: input, throwOnError: true }));

export const updateRecipe = (recipeId: number, input: RecipeInput): Promise<RecipeRead> =>
  unwrap(adminUpdateRecipe({ path: { recipe_id: recipeId }, body: input, throwOnError: true }));

export const deleteRecipe = async (recipeId: number): Promise<void> => {
  await unwrap(adminDeleteAdminRecipe({ path: { recipe_id: recipeId }, throwOnError: true }));
};

export const featureRecipe = (recipeId: number): Promise<RecipeRead> =>
  unwrap(adminFeatureRecipe({ path: { recipe_id: recipeId }, throwOnError: true }));
