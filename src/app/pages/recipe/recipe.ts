import {
  Component,
  DestroyRef,
  ChangeDetectorRef,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { RecipeDetail } from '../../models/recipe.model';
import { ApiService } from '../../services/api-service';

@Component({
  selector: 'app-recipe',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './recipe.html',
  styleUrls: ['./recipe.css']
})
export class RecipeComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  recipe?: RecipeDetail;
  stepList: string[] = [];
  loading = true;
  error = '';

  constructor(
    private readonly api: ApiService,
    private readonly route: ActivatedRoute
  ) {
    this.loadRecipeFromRoute();
  }

  private loadRecipeFromRoute(): void {
    this.route.paramMap
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((params) => {
        const id = Number(params.get('id'));

        if (Number.isNaN(id)) {
          this.error = 'Invalid recipe.';
          this.loading = false;
          this.recipe = undefined;
          this.stepList = [];
          this.cdr.markForCheck();
          return;
        }

        this.fetchRecipe(id);
      });
  }

  private fetchRecipe(id: number): void {
    this.loading = true;
    this.error = '';
    this.recipe = undefined;
    this.stepList = [];

    this.api
      .getRecipeDetail(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.recipe = data;
          this.stepList = data.steps
            .split('\n')
            .map((step) => step.trim())
            .filter(Boolean);

          this.loading = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.error = 'Error loading recipe.';
          this.loading = false;
          this.cdr.markForCheck();
        }
      });
  }

  get ratingText(): string {
    if (!this.recipe) {
      return '';
    }

    return this.recipe.average_rating
      ? `⭐ Average rating: ${this.recipe.average_rating}`
      : 'Not yet rated';
  }
}
