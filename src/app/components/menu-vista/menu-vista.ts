import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-menu-vista',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './menu-vista.html',
  styleUrls: ['./menu-vista.css']
})
export class MenuVistaComponent {
  private router = inject(Router);

  isLoggedIn = false;
  mostrarModalAuth = false;
  tipoModal: 'login' | 'registro' = 'login'; // Controla qué formulario se muestra
  
  usuarioForm = {
    nombre: '',
    whatsapp: '',
    correo: '',
    password: ''
  };

  platillos = [
    { nombre: 'Chilaquiles', descripcion: 'Rojos y verdes. Tortilla con salsa y pollo.', precio: 60 },
    { nombre: 'Cafe Americano', descripcion: 'Bebida caliente.', precio: 25 },
    { nombre: 'Entomatadas', descripcion: 'Rojas y verdes.', precio: 45 },
    { nombre: 'Enfrijoladas', descripcion: 'Con queso y crema.', precio: 45 },
    { nombre: 'Omelet', descripcion: 'Verduras, jamón o salchicha.', precio: 55 },
    { nombre: 'Burritos', descripcion: 'Carne, quesillo, chorizo o jamón.', precio: 45 }
  ];

  carrito: any[] = [];

  // ==========================================
  // --- NAVEGACIÓN ---
  // ==========================================
  irAInicio() {
    this.router.navigate(['/']);
  }

  // ==========================================
  // --- CONTROL DEL CARRITO ---
  // ==========================================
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

  // ==========================================
  // --- CONTROL DEL MODAL Y SESIÓN ---
  // ==========================================
  abrirModal(tipo: 'login' | 'registro') {
    this.tipoModal = tipo;
    this.mostrarModalAuth = true;
  }

  cerrarModal() {
    this.mostrarModalAuth = false;
  }

  intentarOrdenar() {
    if (this.totalArticulos === 0) {
      alert('Tu carrito está vacío. Agrega algunos platillos primero.');
      return;
    }
    
    if (!this.isLoggedIn) {
      this.abrirModal('registro'); // Abre el modal en modo registro
    } else {
      this.confirmarPedido();
    }
  }

  procesarFormulario() {
    if (this.tipoModal === 'registro') {
      console.log('Registrando y ordenando:', this.usuarioForm);
      this.isLoggedIn = true;
      this.mostrarModalAuth = false;
      this.confirmarPedido();
    } else {
      console.log('Iniciando sesión:', this.usuarioForm.correo);
      this.isLoggedIn = true;
      this.mostrarModalAuth = false;
      alert('¡Bienvenido de vuelta!');
    }
  }

  confirmarPedido() {
    alert(`¡Pedido confirmado!\nRecibirás un mensaje de WhatsApp cuando esté listo.`);
    this.carrito = []; 
  }

  cerrarSesion() {
    this.isLoggedIn = false;
    this.carrito = [];
    alert('Sesión cerrada.');
  }
}