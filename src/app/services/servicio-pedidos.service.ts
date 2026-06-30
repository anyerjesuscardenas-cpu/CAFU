import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ServicioDeAutenticacion } from './servicio-autenticacion.service';

@Injectable({
  providedIn: 'root'
})
export class ServicioDePedidos {
  private clienteHttp = inject(HttpClient);
  private servicioAuth = inject(ServicioDeAutenticacion);
  private urlBasePedidosApi = 'http://localhost:3000/api/pedidos';

  private obtenerCabeceras() {
    const token = this.servicioAuth.obtenerTokenDeAccesoGuardado();
    return {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`
      })
    };
  }

  crearNuevoPedido(datosDelPedido: any): Observable<any> {
    return this.clienteHttp.post(this.urlBasePedidosApi, datosDelPedido, this.obtenerCabeceras());
  }

  obtenerMisPedidosDelBackend(): Observable<any[]> {
    return this.clienteHttp.get<any[]>(`${this.urlBasePedidosApi}/mis-pedidos`, this.obtenerCabeceras());
  }

  cancelarMiPedidoEnBackend(idDelPedido: string): Observable<any> {
    return this.clienteHttp.delete(`${this.urlBasePedidosApi}/cancelar/${idDelPedido}`, this.obtenerCabeceras());
  }

  obtenerColaDePedidosParaAdmin(): Observable<any[]> {
    return this.clienteHttp.get<any[]>(`${this.urlBasePedidosApi}/cola-admin`, this.obtenerCabeceras());
  }

  actualizarEstadoDelPedido(idDelPedido: string, nuevoEstado: string): Observable<any> {
    return this.clienteHttp.put(`${this.urlBasePedidosApi}/estado-admin/${idDelPedido}`, { nuevoEstadoDelPedido: nuevoEstado }, this.obtenerCabeceras());
  }

  notificarIncidenciaAlCliente(idDelPedido: string, datosDeLaIncidencia: any): Observable<any> {
    return this.clienteHttp.post(`${this.urlBasePedidosApi}/incidencia-admin/${idDelPedido}`, datosDeLaIncidencia, this.obtenerCabeceras());
  }
}