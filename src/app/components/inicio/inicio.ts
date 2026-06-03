import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-inicio',
  standalone: true,
  templateUrl: './inicio.html',
  styleUrl: './inicio.css'
})
export class InicioComponent {
  private router = inject(Router);

  irAMenuPublico() {
    this.router.navigate(['/menu-vista']);
  }

  irALogin() {
    console.log("Redirigiendo a login...");
  }
}