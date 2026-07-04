import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  HostListener,
  inject
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { ApiService } from '../../services/api-service';

@Component({
  selector: 'app-guide',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './guide.html',
  styleUrls: ['./guide.css'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GuideComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  private timerId?: ReturnType<typeof setInterval>;
  private audio?: HTMLAudioElement;
  private recipeId?: number;

  recipeName = 'Loading...';
  steps: string[] = [];
  currentIndex = 0;
  loading = true;
  error = '';

  timerVisible = false;
  timerRemaining = 0;

  completed = false;

  stars = [1, 2, 3, 4, 5];
  hoveredRating = 0;
  selectedRating = 0;
  ratingFeedback = '';
  ratingLocked = false;
  ratingSubmitting = false;

  constructor(
    private readonly api: ApiService,
    private readonly route: ActivatedRoute
  ) {
    this.loadSteps();
  }

  private loadSteps(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (Number.isNaN(id)) {
      this.error = 'Invalid recipe.';
      this.loading = false;
      return;
    }

    this.recipeId = id;

    this.api.getRecipeSteps(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.recipeName = data.name;
          this.steps = data.steps;
          this.loading = false;

          if (this.steps.length) {
            this.updateStepEffects();
          }

          this.cdr.markForCheck();
        },
        error: () => {
          this.error = 'Failed to load recipe steps.';
          this.loading = false;
          this.cdr.markForCheck();
        }
      });
  }

  get currentStepText(): string {
    return this.steps[this.currentIndex] ?? 'Fetching steps...';
  }

  @HostListener('document:keydown', ['$event'])
  handleKeydown(event: KeyboardEvent): void {
    if (
      this.loading ||
      !!this.error ||
      !this.steps.length ||
      this.completed
    ) {
      return;
    }

    if (event.code === 'Space') {
      event.preventDefault();
      this.playCurrentTts();
    } else if (event.code === 'ArrowRight') {
      event.preventDefault();
      this.onNextStep();
    } else if (event.code === 'ArrowLeft') {
      event.preventDefault();
      this.onPrevStep();
    }
  }

  onPrevStep(): void {
    if (this.currentIndex > 0) {
      this.currentIndex--;
      this.updateStepEffects();
    }
  }

  onNextStep(): void {
    if (!this.steps.length) {
      return;
    }

    if (this.currentIndex < this.steps.length - 1) {
      this.currentIndex++;
      this.updateStepEffects();
    } else {
      this.completed = true;
      this.stopTimer();
      this.cdr.markForCheck();
    }
  }

  playCurrentTts(): void {
    if (!this.steps.length) {
      return;
    }

    const step = this.steps[this.currentIndex];

    this.audio?.pause();

    this.audio = new Audio(
      `/api/tts?text=${encodeURIComponent(step)}`
    );

    void this.audio.play().catch(() => {});
  }

  private updateStepEffects(): void {
    const step = this.steps[this.currentIndex];

    this.playCurrentTts();
    this.startTimerIfNeeded(step);

    this.cdr.markForCheck();
  }

  private startTimerIfNeeded(step: string): void {
    const match = step.match(/(\d+)\s*(minutes?|seconds?)/i);

    if (!match) {
      this.stopTimer();
      return;
    }

    let totalSeconds = parseInt(match[1], 10);

    if (/min/i.test(match[2])) {
      totalSeconds *= 60;
    }

    this.stopTimer();

    this.timerVisible = true;
    this.timerRemaining = totalSeconds;

    this.timerId = setInterval(() => {
      this.timerRemaining--;

      if (this.timerRemaining <= 0) {
        this.stopTimer();
      }

      this.cdr.markForCheck();
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = undefined;
    }

    this.timerVisible = false;
    this.timerRemaining = 0;
  }

  onStarHover(value: number): void {
    if (!this.ratingLocked) {
      this.hoveredRating = value;
    }
  }

  onStarLeave(): void {
    if (!this.ratingLocked) {
      this.hoveredRating = 0;
    }
  }

  onRate(value: number): void {
    if (
      this.ratingLocked ||
      this.ratingSubmitting ||
      !this.recipeId
    ) {
      return;
    }

    this.selectedRating = value;
    this.ratingFeedback = '';
    this.ratingSubmitting = true;

    this.api
      .submitRating(this.recipeId, value)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.ratingLocked = true;
          this.ratingFeedback = res.message ?? 'Thank you for your rating!';
          this.ratingSubmitting = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.ratingFeedback = 'Failed to submit rating.';
          this.ratingSubmitting = false;
          this.cdr.markForCheck();
        }
      });
  }
}


