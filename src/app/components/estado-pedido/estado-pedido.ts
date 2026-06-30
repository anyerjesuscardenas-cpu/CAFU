import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ServicioDePedidos } from '../../services/servicio-pedidos.service';
import { ServicioDeAutenticacion } from '../../services/servicio-autenticacion.service';

@Component({
  selector: 'app-estado-pedido',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './estado-pedido.html',
  styleUrls: ['./estado-pedido.css']
})
export class EstadoPedidoComponent implements OnInit {
  private enrutadorDeNavegacion = inject(Router);
  private servicioDePedidos = inject(ServicioDePedidos);
  private servicioDeAutenticacion = inject(ServicioDeAutenticacion);

  listaDeMisPedidos: any[] = [];
  mostrarModalSalir = false;

  ngOnInit() {
    this.cargarHistorialDeMisPedidos();
  }

  obtenerIdCorto(idCompleto: any): string {
    if (!idCompleto) return '00000';
    return idCompleto.toString().slice(-5).toUpperCase();
  }

  cargarHistorialDeMisPedidos() {
    this.servicioDePedidos.obtenerMisPedidosDelBackend().subscribe({
      next: (pedidosObtenidosDelBackend) => {
        this.listaDeMisPedidos = pedidosObtenidosDelBackend.map(pedidoMapeado => {
          return {
            id: pedidoMapeado._id,
            estado: pedidoMapeado.estadoDelPedido.toUpperCase(),
            personasEnCola: pedidoMapeado.metricasDinamicas ? pedidoMapeado.metricasDinamicas.posicionEnFila - 1 : 0,
            tiempoEstimadoMin: pedidoMapeado.metricasDinamicas ? pedidoMapeado.metricasDinamicas.minutosAcumulados : 0,
            puedeCancelar: pedidoMapeado.estadoDelPedido === 'en aceptacion',
            articulosDelPedido: pedidoMapeado.articulosDelPedido,
            montoTotal: pedidoMapeado.montoTotalDelPedido
          };
        });
      },
      error: (errorDelServidor) => {
        console.error(errorDelServidor);
      }
    });
  }

  volverAlMenu() {
    this.enrutadorDeNavegacion.navigate(['/menu-vista']);
  }

  abrirModalSalir() {
    this.mostrarModalSalir = true;
  }

  cerrarModalSalir() {
    this.mostrarModalSalir = false;
  }

  confirmarCerrarSesion() {
    this.servicioDeAutenticacion.eliminarTokenDeAccesoYCerrarSesion();
    this.mostrarModalSalir = false;
    this.enrutadorDeNavegacion.navigate(['/menu-vista']);
  }

  cancelarPedido(idDelPedidoACancelar: string) {
    this.servicioDePedidos.cancelarMiPedidoEnBackend(idDelPedidoACancelar).subscribe({
      next: () => {
        this.cargarHistorialDeMisPedidos();
      },
      error: (errorAlCancelar) => {
        console.error(errorAlCancelar);
      }
    });
  }
}