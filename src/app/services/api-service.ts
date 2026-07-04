import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  RandomRecipe,
  RatingResponse,
  RecipeDetail,
  RecipeSteps,
  RecipeSummary
} from '../models/recipe.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly apiBase = '/api';

  constructor(private readonly http: HttpClient) {}

  searchRecipes(ingredients: string[]): Observable<RecipeSummary[]> {
    return this.http.post<RecipeSummary[]>(`${this.apiBase}/recipes/by-ingredients`, { ingredients });
  }
  getPopularRecipes(): Observable<RecipeSummary[]> {
    return this.http.get<RecipeSummary[]>(`${this.apiBase}/recipes/popular`);
  }
  getRandomRecipe(): Observable<RandomRecipe> {
    return this.http.get<RandomRecipe>(`${this.apiBase}/recipes/random`);
  }
  getRecipeDetail(id: number): Observable<RecipeDetail> {
    return this.http.get<RecipeDetail>(`${this.apiBase}/recipes/${id}`);
  }
  getRecipeSteps(id: number): Observable<RecipeSteps> {
    return this.http.get<RecipeSteps>(`${this.apiBase}/recipes/${id}/steps`);
  }
  submitRating(recipeId: number, rating: number): Observable<RatingResponse> {
    return this.http.post<RatingResponse>(`${this.apiBase}/recipes/reviews`, { recipe_id: recipeId, rating });
  }
}
