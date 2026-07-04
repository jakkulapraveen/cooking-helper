import { Routes } from '@angular/router';
import { NotFound} from './pages/not-found/not-found';
import {Home} from './home/home';
import {RecipeComponent} from './pages/recipe/recipe';

export const routes: Routes = [
 // { path :'**' ,component:NotFound},
//  {path:'' , component:Home},
  {path:'' , component:RecipeComponent}
];

