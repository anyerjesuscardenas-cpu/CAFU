import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css'
})
export class InicioComponent {
  private router = inject(Router);

  mostrarModalLogin = false;
  
  usuarioLogin = {
    correo: '',
    password: ''
  };

  irAMenuPublico() {
    this.router.navigate(['/menu-vista']);
  }

  abrirLogin() {
    this.mostrarModalLogin = true;
  }

  cerrarModal() {
    this.mostrarModalLogin = false;
  }

  procesarLogin() {
    console.log('Login exitoso:', this.usuarioLogin.correo);
    this.mostrarModalLogin = false;
    // En un sistema real, aquí guardarías el token de sesión. 
    // Por ahora, redirigimos al menú como usuario válido.
    this.router.navigate(['/menu-vista']);
  }
}