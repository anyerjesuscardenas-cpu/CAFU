import { Routes } from '@angular/router';
import { InicioComponent } from './components/inicio/inicio';
import { MenuVistaComponent } from './components/menu-vista/menu-vista';
import { EstadoPedidoComponent } from './components/estado-pedido/estado-pedido';

export const routes: Routes = [
  { path: '', redirectTo: 'inicio', pathMatch: 'full' },
  { path: 'inicio', component: InicioComponent },
  { path: 'menu-vista', component: MenuVistaComponent },
  { path: 'estado-pedido', component: EstadoPedidoComponent }
];