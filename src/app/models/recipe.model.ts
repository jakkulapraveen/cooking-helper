export interface RecipeSummary {
  id: number;
  name: string;
  average_rating?: number;
}
export interface RecipeDetail extends RecipeSummary {
  ingredients: string[];
  steps: string;
}
export interface RecipeSteps {
  name: string;
  steps: string[];
}

export interface RandomRecipe {
  id: number;
  name: string;
  ingredients: string[];
}

export interface RatingResponse {
  message?: string;
}
