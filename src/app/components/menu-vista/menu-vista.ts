import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-menu-vista',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './menu-vista.html',
  styleUrls: ['./menu-vista.css']
})
export class MenuVistaComponent {
  private router = inject(Router);

  platillos = [
    { nombre: 'Chilaquiles', descripcion: 'Rojos y verdes. Tortilla con salsa y pollo.', precio: 60 },
    { nombre: 'Cafe Americano', descripcion: 'Bebida caliente.', precio: 25 },
    { nombre: 'Entomatadas', descripcion: 'Rojas y verdes.', precio: 45 },
    { nombre: 'Enfrijoladas', descripcion: 'Con queso y crema.', precio: 45 },
    { nombre: 'Omelet', descripcion: 'Verduras, jamón o salchicha.', precio: 55 },
    { nombre: 'Huevos al gusto', descripcion: 'Jamón, salchicha o chorizo.', precio: 50 },
    { nombre: 'Burritos', descripcion: 'Carne, quesillo, chorizo o jamón.', precio: 45 },
    { nombre: 'Gorditas', descripcion: 'Carne y quesillo.', precio: 25 },
    { nombre: 'Tacos', descripcion: 'Carne o chorizo.', precio: 15 },
    { nombre: 'Arroz con leche', descripcion: 'Postre casero.', precio: 20 }
  ];

  carrito: any[] = [];

  agregarAlCarrito(platillo: any) {
    this.carrito.push(platillo);
  }

  quitarDelCarrito(platillo: any) {
    const index = this.carrito.findIndex(item => item.nombre === platillo.nombre);
    if (index > -1) {
      this.carrito.splice(index, 1);
    }
  }

  obtenerCantidad(platillo: any): number {
    return this.carrito.filter(item => item.nombre === platillo.nombre).length;
  }

  get totalArticulos() {
    return this.carrito.length;
  }

  irALogin() {
    this.router.navigate(['/inicio']); 
  }

  completarOrden() {
    if (this.totalArticulos === 0) {
      alert('Tu carrito está vacío. Agrega algunos platillos primero.');
      return;
    }
    alert(`¡Tienes ${this.totalArticulos} producto(s) en tu carrito!\nPara confirmar tu pedido, por favor inicia sesión o regístrate.`);
    this.router.navigate(['/inicio']);
  }
}