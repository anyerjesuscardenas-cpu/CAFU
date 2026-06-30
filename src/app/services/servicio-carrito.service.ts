import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ServicioDeCarritoLocal {
  private articulosAlmacenadosEnElCarrito: any[] = [];

  agregarOActualizarPlatilloEnElCarrito(platilloElegido: any, cantidadSolicitada: number, notasDelCliente: string): void {
    const indiceDelPlatilloExistente = this.articulosAlmacenadosEnElCarrito.findIndex(
      articulo => articulo.nombre === platilloElegido.nombre
    );
    
    if (indiceDelPlatilloExistente > -1) {
      this.articulosAlmacenadosEnElCarrito[indiceDelPlatilloExistente].cantidad = cantidadSolicitada;
      this.articulosAlmacenadosEnElCarrito[indiceDelPlatilloExistente].notas = notasDelCliente;
    } else {
      this.articulosAlmacenadosEnElCarrito.push({
        ...platilloElegido,
        cantidad: cantidadSolicitada,
        notas: notasDelCliente
      });
    }
  }

  obtenerTodosLosArticulosDelCarrito(): any[] {
    return this.articulosAlmacenadosEnElCarrito;
  }

  removerPlatilloEspecificoDelCarrito(nombreDelPlatillo: string): void {
    const indiceDelPlatillo = this.articulosAlmacenadosEnElCarrito.findIndex(
      articulo => articulo.nombre === nombreDelPlatillo
    );
    if (indiceDelPlatillo > -1) {
      this.articulosAlmacenadosEnElCarrito.splice(indiceDelPlatillo, 1);
    }
  }

  calcularCantidadTotalDeArticulosSeleccionados(): number {
    return this.articulosAlmacenadosEnElCarrito.reduce((acumulador, articulo) => acumulador + articulo.cantidad, 0);
  }

  calcularCostoTotalDeLaOrdenPendiente(): number {
    return this.articulosAlmacenadosEnElCarrito.reduce((acumulador, articulo) => acumulador + (articulo.precio * articulo.cantidad), 0);
  }

  vaciarElCarritoPorCompleto(): void {
    this.articulosAlmacenadosEnElCarrito = [];
  }
  
  obtenerCantidadAsignadaDeUnPlatillo(nombreDelPlatillo: string): number {
    const articuloEncontrado = this.articulosAlmacenadosEnElCarrito.find(
      articulo => articulo.nombre === nombreDelPlatillo
    );
    return articuloEncontrado ? articuloEncontrado.cantidad : 0;
  }
}