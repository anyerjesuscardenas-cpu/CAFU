import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ServicioDeAutenticacion {
  private clienteHttp = inject(HttpClient);
  private urlBaseAutenticacionApi = 'http://localhost:3000/api/autenticacion';

  iniciarSesionUsuario(credencialesDeAcceso: any): Observable<any> {
    return this.clienteHttp.post(`${this.urlBaseAutenticacionApi}/login`, credencialesDeAcceso);
  }

  registrarNuevoUsuario(datosDelNuevoUsuario: any): Observable<any> {
    return this.clienteHttp.post(`${this.urlBaseAutenticacionApi}/registro`, datosDelNuevoUsuario);
  }

  almacenarTokenDeAcceso(tokenJwt: string): void {
    localStorage.setItem('cafu_token_acceso', tokenJwt);
  }

  obtenerTokenDeAccesoGuardado(): string | null {
    return localStorage.getItem('cafu_token_acceso');
  }

  eliminarTokenDeAccesoYCerrarSesion(): void {
    localStorage.removeItem('cafu_token_acceso');
  }
}