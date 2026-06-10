import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-cola-pedidos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cola-pedidos.html',
  styleUrls: ['./cola-pedidos.css']
})
export class ColaPedidosComponent {
  private router = inject(Router);

  pedidos = [
    { id: '102', cliente: 'Juan Lopez', platillos: [{ nombre: 'Chilaquiles', cantidad: 1 }, { nombre: 'Cafe Americano', cantidad: 1 }] },
    { id: '103', cliente: 'Maria Garcia', platillos: [{ nombre: 'Tacos', cantidad: 3 }] },
    { id: '104', cliente: 'Carlos Ruiz', platillos: [{ nombre: 'Omelet', cantidad: 1 }, { nombre: 'Agua de sabor', cantidad: 2 }] }
  ];

  pedidoSeleccionado: any = null;
  
  mostrarModalDetalle = false;
  mostrarModalSalir = false;
  mostrarModalIncidencia = false;
  mostrarAlerta = false;
  mensajeAlerta = '';

  motivoIncidencia = 'Error en preparación';
  detallesIncidencia = '';

  volverAlMenu() {
    this.router.navigate(['/menu-vista']);
  }

  irAAgregarPlatillo() {
    this.router.navigate(['/agregar-platillo']);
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

  abrirDetalle(pedido: any) {
    this.pedidoSeleccionado = pedido;
    this.mostrarModalDetalle = true;
  }

  cerrarDetalle() {
    this.mostrarModalDetalle = false;
    if (!this.mostrarModalIncidencia) {
      this.pedidoSeleccionado = null;
    }
  }

  marcarComoListo(id: string) {
    this.pedidos = this.pedidos.filter(p => p.id !== id);
    this.mostrarNotificacion(`El pedido #${id} ha sido marcado como listo y el cliente ha sido notificado.`);
    this.mostrarModalDetalle = false;
    this.pedidoSeleccionado = null;
  }

  abrirModalIncidencia() {
    this.mostrarModalDetalle = false;
    this.motivoIncidencia = 'Error en preparación';
    this.detallesIncidencia = '';
    this.mostrarModalIncidencia = true;
  }

  cerrarModalIncidencia() {
    this.mostrarModalIncidencia = false;
    this.pedidoSeleccionado = null;
  }

  enviarPorWhatsApp() {
    this.mostrarNotificacion(`Notificación enviada a ${this.pedidoSeleccionado.cliente} por WhatsApp.`);
    this.cerrarModalIncidencia();
  }

  mostrarNotificacion(mensaje: string) {
    this.mensajeAlerta = mensaje;
    this.mostrarAlerta = true;
  }

  cerrarAlerta() {
    this.mostrarAlerta = false;
  }
}