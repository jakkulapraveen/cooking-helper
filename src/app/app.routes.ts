import { Routes } from '@angular/router';
import { NotFound } from './pages/not-found/not-found';
import { Home } from './home/home';
import { RecipeComponent } from './pages/recipe/recipe';
import { GuideComponent } from './pages/guide/guide';
import {App} from './app';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home', component: Home },
  { path: 'recipe/:id', component: RecipeComponent },
  { path: 'guide/:id', component: GuideComponent },
  { path: '**', component: NotFound }
];
