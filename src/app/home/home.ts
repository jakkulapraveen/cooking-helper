import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  ChangeDetectorRef
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { RandomRecipe, RecipeSummary } from '../models/recipe.model';
import { ApiService } from '../services/api-service';


@Component({
  selector: 'app-home',
  imports: [CommonModule, ReactiveFormsModule, RouterLink,],
  templateUrl: './home.html',
  styleUrl: './home.css',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Home {
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  searchControl = new FormControl('', {nonNullable: true});
  searchResults: RecipeSummary[] = [];
  popularRecipes: RecipeSummary[] = [];
  randomRecipe?: RandomRecipe | null;

  hasSearched = false;
  loadingSearch = false;
  loadingPopular = true;
  loadingRandom = false;

  searchError = '';
  popularError = '';
  randomError = '';



  onSearch(event?: Event): void {
    event?.preventDefault()
    const raw = this.searchControl.value.trim();
    const ingredients = raw.split(',').map((item) => item.trim()).filter(Boolean);

    if (!ingredients.length) {
      this.searchError = 'Please enter at least one ingredient.';
      this.hasSearched = false;
      return;
    }
    this.loadingSearch = true;
    this.searchError = '';
    this.searchResults = [];
    this.hasSearched = true;

    this.api
      .searchRecipes(ingredients)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.loadingSearch = false))
      )
      .subscribe({
        next: (recipes) => {
          this.searchResults = recipes;
          this.cdr.markForCheck();
        },
        error: () => {
          this.searchError = 'Unable to search recipes right now.';
          this.cdr.markForCheck();
        }
      });
  }
  trackByRecipeId(index: number, recipe: any): number {
    return recipe.id;
  }

  loadPopularRecipes(): void {
    this.loadingPopular = true;
    this.popularError = '';
    this.popularRecipes = [];

    this.api
      .getPopularRecipes()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.loadingPopular = false))
      )
      .subscribe({
        next: (recipes) => {
          this.popularRecipes = recipes;
          this.cdr.markForCheck();
        },
        error: () => {
          this.popularError = 'Error loading popular recipes.';
          this.cdr.markForCheck();
        }
      });
  }

  constructor(private readonly api: ApiService) {
    this.loadPopularRecipes();
  }

  fetchRandomRecipe(): void {
    this.loadingRandom = true;
    this.randomError = '';
    this.randomRecipe = null;

    this.api
      .getRandomRecipe()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => (this.loadingRandom = false))
      )
      .subscribe({
        next: (recipe) => {
          this.randomRecipe = recipe;
          this.cdr.markForCheck();
        },
        error: () => {
          this.randomError = 'Error fetching random recipe.';
          this.cdr.markForCheck();
        }
      });
  }
}
