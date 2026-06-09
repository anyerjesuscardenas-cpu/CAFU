import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inicio.html',
  styleUrls: ['./inicio.css']
})
export class InicioComponent implements OnInit {
  private router = inject(Router);

  mostrarModalAuth = false;
  tipoModal: 'login' | 'registro' = 'login';
  
  mostrarAlerta = false;
  mensajeAlerta = '';

  usuarioForm = {
    nombre: '',
    whatsapp: '',
    correo: '',
    password: ''
  };

  ngOnInit() {
    const sesionGuardada = localStorage.getItem('cafu_sesion');
    if (sesionGuardada) {
      this.router.navigate(['/menu-vista']);
    }
  }

  irAMenuPublico() {
    this.router.navigate(['/menu-vista']);
  }

  abrirModal(tipo: 'login' | 'registro') {
    this.tipoModal = tipo;
    this.mostrarModalAuth = true;
  }

  cerrarModalAuth() {
    this.mostrarModalAuth = false;
  }

  mostrarNotificacion(mensaje: string) {
    this.mensajeAlerta = mensaje;
    this.mostrarAlerta = true;
  }

  cerrarAlerta() {
    this.mostrarAlerta = false;
  }

  procesarFormulario() {
    if (!this.usuarioForm.correo || !this.usuarioForm.password) {
      this.mostrarNotificacion('Por favor completa los campos de correo y contraseña.');
      return;
    }

    const rolUsuario = this.usuarioForm.correo === 'admin' ? 'admin' : 'cliente';
    
    localStorage.setItem('cafu_sesion', JSON.stringify({
      correo: this.usuarioForm.correo,
      nombre: this.usuarioForm.nombre || 'Usuario',
      rol: rolUsuario
    }));

    this.mostrarModalAuth = false;
    this.router.navigate(['/menu-vista']);
  }
}