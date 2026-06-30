import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ServicioDePlatillos {
  private clienteHttp = inject(HttpClient);
  private urlBasePlatillosApi = 'http://localhost:3000/api/platillos';

  private obtenerHeaders(): HttpHeaders {
    const token = localStorage.getItem('cafu_token_acceso');
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  obtenerMenuDesdeBaseDeDatos(): Observable<any[]> {
    return this.clienteHttp.get<any[]>(this.urlBasePlatillosApi);
  }

  agregarPlatilloAlMenu(datosDelPlatilloEnFormData: FormData): Observable<any> {
    return this.clienteHttp.post(this.urlBasePlatillosApi, datosDelPlatilloEnFormData, {
      headers: this.obtenerHeaders()
    });
  }
}