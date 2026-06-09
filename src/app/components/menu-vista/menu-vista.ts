import { Component, inject, OnInit } from '@angular/core';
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
export class MenuVistaComponent implements OnInit {
  private router = inject(Router);

  isLoggedIn = false;
  
  mostrarModalAuth = false;
  tipoModal: 'login' | 'registro' = 'login';
  
  mostrarModalDetalle = false;
  platilloSeleccionado: any = null;
  detalleForm = { cantidad: 1, notas: '' };
  
  categoriaActiva = 'desayunos';
  esHoraDesayuno = true;
  esHoraComida = false;

  usuarioForm = { nombre: '', whatsapp: '', correo: '', password: '' };

  platillos = [
    { nombre: 'Chilaquiles', descripcion: 'Rojos y verdes. Tortilla con salsa y pollo.', precio: 60, categoria: 'desayunos' },
    { nombre: 'Entomatadas', descripcion: 'Rojas y verdes.', precio: 45, categoria: 'desayunos' },
    { nombre: 'Enfrijoladas', descripcion: 'Con queso y crema.', precio: 45, categoria: 'desayunos' },
    { nombre: 'Omelet', descripcion: 'Verduras, jamón o salchicha.', precio: 55, categoria: 'desayunos' },
    { nombre: 'Tacos', descripcion: 'Carne o chorizo.', precio: 15, categoria: 'comidas' },
    { nombre: 'Burritos', descripcion: 'Carne, quesillo, chorizo o jamón.', precio: 45, categoria: 'comidas' },
    { nombre: 'Gorditas', descripcion: 'Carne y quesillo.', precio: 25, categoria: 'comidas' },
    { nombre: 'Cafe Americano', descripcion: 'Bebida caliente.', precio: 25, categoria: 'bebidas' },
    { nombre: 'Agua de sabor', descripcion: 'Jamaica u Horchata.', precio: 20, categoria: 'bebidas' }
  ];

  carrito: any[] = [];

  ngOnInit() {
    this.verificarHorario();
  }

  verificarHorario() {
    const horaActual = new Date().getHours();
    if (horaActual < 13) {
      this.esHoraDesayuno = true;
      this.esHoraComida = false;
      this.categoriaActiva = 'desayunos';
    } else {
      this.esHoraDesayuno = false;
      this.esHoraComida = true;
      this.categoriaActiva = 'comidas';
    }
  }

  cambiarCategoria(categoria: string) {
    if (categoria === 'desayunos' && !this.esHoraDesayuno) return;
    if (categoria === 'comidas' && !this.esHoraComida) return;
    this.categoriaActiva = categoria;
  }

  get platillosDesayuno() {
    return this.platillos.filter(p => p.categoria === 'desayunos');
  }

  get platillosComida() {
    return this.platillos.filter(p => p.categoria === 'comidas');
  }

  get platillosBebida() {
    return this.platillos.filter(p => p.categoria === 'bebidas');
  }

  abrirDetalle(platillo: any) {
    this.platilloSeleccionado = platillo;
    this.detalleForm = { cantidad: 1, notas: '' };
    this.mostrarModalDetalle = true;
  }

  cerrarDetalle() {
    this.mostrarModalDetalle = false;
    this.platilloSeleccionado = null;
  }

  confirmarAgregarDetalle(finalizarCompra: boolean) {
    for (let i = 0; i < this.detalleForm.cantidad; i++) {
      this.carrito.push({ ...this.platilloSeleccionado, notas: this.detalleForm.notas });
    }
    
    this.cerrarDetalle();
    
    if (finalizarCompra) {
      this.intentarOrdenar();
    }
  }

  quitarDelCarrito(platillo: any) {
    const index = this.carrito.findIndex(item => item.nombre === platillo.nombre);
    if (index > -1) this.carrito.splice(index, 1);
  }

  obtenerCantidad(platillo: any): number {
    return this.carrito.filter(item => item.nombre === platillo.nombre).length;
  }

  get totalArticulos() {
    return this.carrito.length;
  }

  abrirModalAuth(tipo: 'login' | 'registro') {
    this.tipoModal = tipo;
    this.mostrarModalAuth = true;
  }

  cerrarModalAuth() {
    this.mostrarModalAuth = false;
  }

  intentarOrdenar() {
    if (this.totalArticulos === 0) {
      alert('Tu carrito está vacío. Agrega algunos platillos primero.');
      return;
    }
    
    if (!this.isLoggedIn) {
      this.abrirModalAuth('registro');
    } else {
      this.confirmarPedido();
    }
  }

  procesarFormulario() {
    this.isLoggedIn = true;
    this.mostrarModalAuth = false;
    if (this.tipoModal === 'registro') {
      this.confirmarPedido();
    } else {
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
  }

  irAMisPedidos() {
    this.router.navigate(['/estado-pedido']);
  }
}