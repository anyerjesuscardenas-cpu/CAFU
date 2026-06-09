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

  mostrarModalSalir = false;

  volverAlMenu() {
    this.router.navigate(['/menu-vista']);
  }

  abrirModalSalir() {
    this.mostrarModalSalir = true;
  }

  cerrarModalSalir() {
    this.mostrarModalSalir = false;
  }

  confirmarCerrarSesion() {
    localStorage.removeItem('cafu_sesion');
    this.mostrarModalSalir = false;
    this.router.navigate(['/menu-vista']);
  }

  cancelarPedido() {
    if (this.pedidoActivo?.puedeCancelar) {
      this.pedidoActivo = null as any;
      this.volverAlMenu();
    }
  }
}