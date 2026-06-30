import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ServicioDePedidos } from '../../services/servicio-pedidos.service';
import { ServicioDeAutenticacion } from '../../services/servicio-autenticacion.service';

@Component({
  selector: 'app-cola-pedidos',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cola-pedidos.html',
  styleUrls: ['./cola-pedidos.css']
})
export class ColaPedidosComponent implements OnInit {
  private enrutadorDeNavegacion = inject(Router);
  private servicioDePedidos = inject(ServicioDePedidos);
  private servicioAutenticacion = inject(ServicioDeAutenticacion);

  pedidos: any[] = [];
  pedidoSeleccionado: any = null;
  
  mostrarModalDetalle = false;
  mostrarModalIncidencia = false;
  mostrarModalSalir = false;
  mostrarAlerta = false;
  mensajeAlerta = '';
  
  motivoIncidencia = 'Error en preparación';
  detallesIncidencia = '';

  ngOnInit() {
    this.obtenerListaDePedidosActivosDesdeElBackend();
  }

  obtenerListaDePedidosActivosDesdeElBackend() {
    this.servicioDePedidos.obtenerColaDePedidosParaAdmin().subscribe({
      next: (listaDePedidosDesdeLaApi) => {
        this.pedidos = listaDePedidosDesdeLaApi.map(pedidoEnBruto => ({
          id: pedidoEnBruto._id,
          cliente: pedidoEnBruto.clienteDelPedido.nombreCompleto,
          telefono: pedidoEnBruto.clienteDelPedido.telefonoWhatsapp,
          platillos: pedidoEnBruto.articulosDelPedido.map((articulo: any) => ({
            cantidad: articulo.cantidadSolicitada,
            nombre: articulo.platilloSolicitado.nombreDelPlatillo,
            notas: articulo.notasEspecificas
          }))
        }));
      },
      error: () => {
        this.desplegarAlertaNotificacion('Error al obtener la cola de pedidos del sistema.');
      }
    });
  }

  abrirDetalle(pedidoRequerido: any) {
    this.pedidoSeleccionado = pedidoRequerido;
    this.mostrarModalDetalle = true;
  }

  cerrarDetalle() {
    this.mostrarModalDetalle = false;
    this.pedidoSeleccionado = null;
  }

  marcarComoListo(pedidoElegido: any) {
    this.servicioDePedidos.actualizarEstadoDelPedido(pedidoElegido.id, 'listo').subscribe({
      next: () => {
        const porcionCortaDelIdentificador = pedidoElegido.id.slice(-5).toUpperCase();
        const mensajeAvisoDeRecoleccion = `Hola ${pedidoElegido.cliente}, tu pedido #${porcionCortaDelIdentificador} ya está listo. Puedes pasar a recogerlo a la cafetería CAFU. ¡Te esperamos!`;
        const enlaceGeneradoParaWhatsapp = `https://wa.me/52${pedidoElegido.telefono}?text=${encodeURIComponent(mensajeAvisoDeRecoleccion)}`;
        
        window.open(enlaceGeneradoParaWhatsapp, '_blank');
        
        this.pedidos = this.pedidos.filter(pedidoEnLista => pedidoEnLista.id !== pedidoElegido.id);
        this.desplegarAlertaNotificacion(`Pedido marcado como listo exitosamente.`);
      },
      error: () => {
        this.desplegarAlertaNotificacion('No se pudo actualizar el estado del pedido en la base de datos.');
      }
    });
  }

  abrirModalIncidencia() {
    this.mostrarModalDetalle = false;
    this.mostrarModalIncidencia = true;
  }

  cerrarModalIncidencia() {
    this.mostrarModalIncidencia = false;
    this.detallesIncidencia = '';
  }

  enviarPorWhatsApp() {
    if (!this.pedidoSeleccionado) return;

    const paqueteDeDatosDeLaIncidencia = {
      motivoDeLaIncidencia: this.motivoIncidencia,
      detallesAdicionales: this.detallesIncidencia
    };

    this.servicioDePedidos.notificarIncidenciaAlCliente(this.pedidoSeleccionado.id, paqueteDeDatosDeLaIncidencia).subscribe({
      next: (respuestaGeneradaPorElServidor) => {
        window.open(respuestaGeneradaPorElServidor.enlaceDeWhatsApp, '_blank');
        this.cerrarModalIncidencia();
        this.desplegarAlertaNotificacion('Enlace de WhatsApp abierto para notificar al cliente.');
      },
      error: () => {
        this.desplegarAlertaNotificacion('Ocurrió un error al procesar el enlace de incidencia.');
      }
    });
  }

  volverAlMenu() {
    this.enrutadorDeNavegacion.navigate(['/menu-vista']);
  }

  irAAgregarPlatillo() {
    this.enrutadorDeNavegacion.navigate(['/agregar-platillo']);
  }

  abrirModalSalir() {
    this.mostrarModalSalir = true;
  }

  cerrarModalSalir() {
    this.mostrarModalSalir = false;
  }

  confirmarCerrarSesion() {
    this.servicioAutenticacion.eliminarTokenDeAccesoYCerrarSesion();
    this.mostrarModalSalir = false;
    this.enrutadorDeNavegacion.navigate(['/menu-vista']);
  }

  desplegarAlertaNotificacion(mensajeAVisualizar: string) {
    this.mensajeAlerta = mensajeAVisualizar;
    this.mostrarAlerta = true;
  }

  cerrarAlerta() {
    this.mostrarAlerta = false;
  }
}