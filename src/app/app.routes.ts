import { Routes } from '@angular/router';
import { InicioComponent } from './components/inicio/inicio';

export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: 'inicio', component: InicioComponent }
];