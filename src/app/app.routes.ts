import { Routes } from '@angular/router';
import { InicioComponent } from './components/inicio/inicio';
import { MenuVistaComponent } from './components/menu-vista/menu-vista';

export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: 'inicio', component: InicioComponent },
  { path: 'menu-vista', component: MenuVistaComponent }
];