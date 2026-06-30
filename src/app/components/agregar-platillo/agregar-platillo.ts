import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ServicioDePlatillos } from '../../services/servicio-platillos.service';
import { ServicioDeAutenticacion } from '../../services/servicio-autenticacion.service';

@Component({
  selector: 'app-agregar-platillo',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './agregar-platillo.html',
  styleUrls: ['./agregar-platillo.css']
})
export class AgregarPlatilloComponent {
  private enrutadorDeNavegacion = inject(Router);
  private servicioDePlatillos = inject(ServicioDePlatillos);
  private servicioDeAutenticacion = inject(ServicioDeAutenticacion);

  nuevoPlatillo = {
    nombre: '',
    categoria: 'Desayunos',
    precio: null as number | null,
    nombreArchivo: ''
  };

  archivoDeImagenSeleccionado: File | null = null;
  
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
    this.enrutadorDeNavegacion.navigate(['/menu-vista']);
  }

  irACola() {
    this.enrutadorDeNavegacion.navigate(['/cola-pedidos']);
  }

  abrirModalSalir() {
    this.mostrarModalSalir = true;
  }

  cerrarModalSalir() {
    this.mostrarModalSalir = false;
  }

  confirmarCerrarSesion() {
    this.servicioDeAutenticacion.eliminarTokenDeAccesoYCerrarSesion();
    this.mostrarModalSalir = false;
    this.enrutadorDeNavegacion.navigate(['/menu-vista']);
  }

  onFileSelected(eventoDeSeleccionDeArchivo: any) {
    const archivoSubido: File = eventoDeSeleccionDeArchivo.target.files[0];
    if (archivoSubido) {
      this.archivoDeImagenSeleccionado = archivoSubido;
      this.nuevoPlatillo.nombreArchivo = archivoSubido.name;
    }
  }

  guardarPlatillo() {
    if (!this.nuevoPlatillo.nombre || !this.nuevoPlatillo.categoria || !this.nuevoPlatillo.precio || !this.archivoDeImagenSeleccionado) {
      this.mostrarNotificacion('Por favor completa los datos obligatorios y selecciona una imagen.');
      return;
    }

    const formularioConDatosDeImagen = new FormData();
    formularioConDatosDeImagen.append('nombreDelPlatillo', this.nuevoPlatillo.nombre);
    
    let categoriaAjustadaAlEsquema = 'Bebida';
    if (this.nuevoPlatillo.categoria === 'Desayunos') categoriaAjustadaAlEsquema = 'Desayuno';
    if (this.nuevoPlatillo.categoria === 'Comidas') categoriaAjustadaAlEsquema = 'Comida';
    
    formularioConDatosDeImagen.append('categoriaDelPlatillo', categoriaAjustadaAlEsquema);
    formularioConDatosDeImagen.append('precioDelPlatillo', this.nuevoPlatillo.precio.toString());
    formularioConDatosDeImagen.append('tiempoBaseDePreparacion', '15');
    formularioConDatosDeImagen.append('fotoDelPlatillo', this.archivoDeImagenSeleccionado);

    this.servicioDePlatillos.agregarPlatilloAlMenu(formularioConDatosDeImagen).subscribe({
      next: () => {
        this.mostrarNotificacion(`El platillo "${this.nuevoPlatillo.nombre}" ha sido agregado al menú exitosamente.`);
        this.nuevoPlatillo = {
          nombre: '',
          categoria: 'Desayunos',
          precio: null,
          nombreArchivo: ''
        };
        this.archivoDeImagenSeleccionado = null;
      },
      error: () => {
        this.mostrarNotificacion('Ocurrió un error al intentar guardar el platillo en el servidor.');
      }
    });
  }

  mostrarNotificacion(mensajeAVisualizar: string) {
    this.mensajeAlerta = mensajeAVisualizar;
    this.mostrarAlerta = true;
  }

  cerrarAlerta() {
    this.mostrarAlerta = false;
  }
}