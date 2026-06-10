import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-agregar-platillo',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './agregar-platillo.html',
  styleUrls: ['./agregar-platillo.css']
})
export class AgregarPlatilloComponent {
  private router = inject(Router);

  nuevoPlatillo = {
    nombre: '',
    categoria: 'Desayunos',
    precio: null as number | null,
    nombreArchivo: ''
  };

  mostrarModalSalir = false;
  mostrarModalVolver = false;
  mostrarAlerta = false;
  mensajeAlerta = '';

  abrirModalVolver() {
    this.mostrarModalVolver = true;
  }

  cerrarModalVolver() {
    this.mostrarModalVolver = false;
  }

  confirmarVolver() {
    this.mostrarModalVolver = false;
    this.router.navigate(['/menu-vista']);
  }

  irACola() {
    this.router.navigate(['/cola-pedidos']);
  }

  abrirModalSalir() {
    this.mostrarModalSalir = true;
  }

  cerrarModalSalir() {
    this.mostrarModalSalir = false;
  }

  confirmarCerrarSesion() {
    localStorage.removeItem('cafu_sesion');
    this.mostrarModalSalir = false;
    this.router.navigate(['/menu-vista']);
  }

  onFileSelected(event: any) {
    const file: File = event.target.files[0];
    if (file) {
      this.nuevoPlatillo.nombreArchivo = file.name;
    }
  }

  guardarPlatillo() {
    if (!this.nuevoPlatillo.nombre || !this.nuevoPlatillo.categoria || !this.nuevoPlatillo.precio) {
      this.mostrarNotificacion('Por favor completa los datos obligatorios del platillo.');
      return;
    }

    this.mostrarNotificacion(`El platillo "${this.nuevoPlatillo.nombre}" ha sido agregado al menú exitosamente.`);
    this.nuevoPlatillo = {
      nombre: '',
      categoria: 'Desayunos',
      precio: null,
      nombreArchivo: ''
    };
  }

  mostrarNotificacion(mensaje: string) {
    this.mensajeAlerta = mensaje;
    this.mostrarAlerta = true;
  }

  cerrarAlerta() {
    this.mostrarAlerta = false;
  }
}