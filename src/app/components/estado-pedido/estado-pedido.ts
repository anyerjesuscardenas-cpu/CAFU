import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-estado-pedido',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './estado-pedido.html',
  styleUrls: ['./estado-pedido.css']
})
export class EstadoPedidoComponent {
  private router = inject(Router);

  pedidoActivo = {
    id: '102',
    estado: 'EN PREPARACIÓN',
    personasEnCola: 4,
    tiempoEstimadoMin: 12,
    puedeCancelar: true
  };

  volverAlMenu() {
    this.router.navigate(['/menu-vista']);
  }

  cerrarSesion() {
    this.router.navigate(['/inicio']);
  }

  cancelarPedido() {
    if (this.pedidoActivo.puedeCancelar) {
      this.pedidoActivo = null as any;
      this.volverAlMenu();
    }
  }
}