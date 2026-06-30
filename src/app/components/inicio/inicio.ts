import { Component, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ServicioDeAutenticacion } from '../../services/servicio-autenticacion.service';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inicio.html',
  styleUrls: ['./inicio.css']
})
export class InicioComponent implements OnInit {
  private router = inject(Router);
  private servicioAutenticacion = inject(ServicioDeAutenticacion);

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
    const tokenGuardado = this.servicioAutenticacion.obtenerTokenDeAccesoGuardado();
    if (tokenGuardado) {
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
    if (this.tipoModal === 'login') {
      this.ejecutarProcesoDeInicioDeSesion();
    } else {
      this.ejecutarProcesoDeRegistroDeUsuario();
    }
  }

  private ejecutarProcesoDeInicioDeSesion() {
    if (!this.usuarioForm.correo || !this.usuarioForm.password) {
      this.mostrarNotificacion('Por favor completa los campos de correo y contraseña.');
      return;
    }

    const credencialesParaElBackend = {
      correoInstitucional: this.usuarioForm.correo,
      contrasenaDeAcceso: this.usuarioForm.password
    };

    this.servicioAutenticacion.iniciarSesionUsuario(credencialesParaElBackend).subscribe({
      next: (respuestaDelBackend: any) => {
        this.servicioAutenticacion.almacenarTokenDeAcceso(respuestaDelBackend.token);
        this.mostrarModalAuth = false;
        this.router.navigate(['/menu-vista']);
      },
      error: (errorDevueltoPorElBackend) => {
        this.mostrarNotificacion(errorDevueltoPorElBackend.error?.mensajeDeError || 'Ocurrió un error al iniciar sesión.');
      }
    });
  }

  private ejecutarProcesoDeRegistroDeUsuario() {
    if (!this.usuarioForm.nombre || !this.usuarioForm.whatsapp || !this.usuarioForm.correo || !this.usuarioForm.password) {
      this.mostrarNotificacion('Todos los campos son obligatorios para el registro.');
      return;
    }

    const datosDelNuevoUsuarioParaBackend = {
      nombreCompleto: this.usuarioForm.nombre,
      telefonoWhatsapp: this.usuarioForm.whatsapp,
      correoInstitucional: this.usuarioForm.correo,
      contrasenaDeAcceso: this.usuarioForm.password
    };

    this.servicioAutenticacion.registrarNuevoUsuario(datosDelNuevoUsuarioParaBackend).subscribe({
      next: () => {
        this.mostrarNotificacion('Cuenta creada con éxito. Ahora puedes iniciar sesión.');
        this.usuarioForm.password = ''; 
        this.tipoModal = 'login';
      },
      error: (errorDevueltoPorElBackend) => {
        this.mostrarNotificacion(errorDevueltoPorElBackend.error?.mensajeDeError || 'Ocurrió un error en el registro.');
      }
    });
  }
}