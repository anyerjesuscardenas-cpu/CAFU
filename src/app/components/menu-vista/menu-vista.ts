import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ServicioDePlatillos } from '../../services/servicio-platillos.service';
import { ServicioDeAutenticacion } from '../../services/servicio-autenticacion.service';
import { ServicioDeCarritoLocal } from '../../services/servicio-carrito.service';
import { ServicioDePedidos } from '../../services/servicio-pedidos.service';

@Component({
  selector: 'app-menu-vista',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './menu-vista.html',
  styleUrls: ['./menu-vista.css']
})
export class MenuVistaComponent implements OnInit {
  private router = inject(Router);
  private servicioDePlatillos = inject(ServicioDePlatillos);
  private servicioAutenticacion = inject(ServicioDeAutenticacion);
  private servicioCarrito = inject(ServicioDeCarritoLocal);
  private servicioDePedidos = inject(ServicioDePedidos);

  isLoggedIn = false;
  isAdmin = false;
 
  mostrarModalAuth = false;
  tipoModal: 'login' | 'registro' = 'login';
  esCheckout = false;
 
  mostrarModalDetalle = false;
  mostrarModalResumen = false;
  platilloSeleccionado: any = null;
  detalleForm = { cantidad: 1, notas: '' };
 
  mostrarAlerta = false;
  mensajeAlerta = '';
  mostrarModalSalir = false;
 
  categoriaActiva = 'desayunos';
  esHoraDesayuno = true;
  esHoraComida = false;
  usuarioForm = { nombre: '', whatsapp: '', correo: '', password: '' };
  
  platillos: any[] = [];

  ngOnInit() {
    this.verificarHorario();
    this.verificarSesion();
    this.cargarPlatillosDesdeLaBaseDeDatos();
  }

  cargarPlatillosDesdeLaBaseDeDatos() {
    this.servicioDePlatillos.obtenerMenuDesdeBaseDeDatos().subscribe({
      next: (datosDelMenuDesdeElBackend) => {
        this.platillos = datosDelMenuDesdeElBackend.map(platilloMapeado => ({
          _id: platilloMapeado._id,
          nombre: platilloMapeado.nombreDelPlatillo,
          descripcion: `Tiempo de preparación: ${platilloMapeado.tiempoBaseDePreparacion} minutos.`,
          precio: platilloMapeado.precioDelPlatillo,
          categoria: platilloMapeado.categoriaDelPlatillo.toLowerCase() + 's',
          
          imagenUrl: `http://localhost:3000${platilloMapeado.urlDeLaImagen}`
        }));
      },
      error: () => {
        this.mostrarNotificacion('Ocurrió un problema al cargar el menú desde el servidor.');
      }
    });
  }

  verificarSesion() {
    const tokenJwtGuardado = this.servicioAutenticacion.obtenerTokenDeAccesoGuardado();
    if (tokenJwtGuardado) {
      this.isLoggedIn = true;
      try {
        const base64Url = tokenJwtGuardado.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(window.atob(base64).split('').map((c) => {
          return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));

        const datosDelUsuarioEnElToken = JSON.parse(jsonPayload);
        this.isAdmin = datosDelUsuarioEnElToken.rolDelUsuario === 'administrador';
      } catch (error) {
        console.warn('Token corrupto, cerrando sesión...');
        this.servicioAutenticacion.eliminarTokenDeAccesoYCerrarSesion();
        this.isLoggedIn = false;
        this.isAdmin = false;
      }
      
      if (this.isAdmin) {
        this.servicioCarrito.vaciarElCarritoPorCompleto();
      }
    } else {
      this.isLoggedIn = false;
      this.isAdmin = false;
    }
  }

  verificarHorario() {
    const horaActualDelSistema = new Date().getHours();
    if (horaActualDelSistema < 13) {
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
    if (!this.isAdmin) {
      if (categoria === 'desayunos' && !this.esHoraDesayuno) return;
      if (categoria === 'comidas' && !this.esHoraComida) return;
    }
    this.categoriaActiva = categoria;
  }

  get platillosDesayuno() {
    return this.platillos.filter(platilloParaFiltrar => platilloParaFiltrar.categoria === 'desayunos');
  }

  get platillosComida() {
    return this.platillos.filter(platilloParaFiltrar => platilloParaFiltrar.categoria === 'comidas');
  }

  get platillosBebida() {
    return this.platillos.filter(platilloParaFiltrar => platilloParaFiltrar.categoria === 'bebidas');
  }

  get carrito() {
    return this.servicioCarrito.obtenerTodosLosArticulosDelCarrito();
  }

  set carrito(arregloVacio: any[]) {
    if (arregloVacio.length === 0) {
      this.servicioCarrito.vaciarElCarritoPorCompleto();
    }
  }

  abrirDetalle(platillo: any) {
    if (this.isAdmin) return;
    this.platilloSeleccionado = platillo;
    
    const cantidadPrevia = this.servicioCarrito.obtenerCantidadAsignadaDeUnPlatillo(platillo.nombre);
    const articuloEnCarrito = this.carrito.find(item => item.nombre === platillo.nombre);
    
    this.detalleForm = {
      cantidad: cantidadPrevia > 0 ? cantidadPrevia : 1,
      notas: articuloEnCarrito ? articuloEnCarrito.notas : ''
    };
    this.mostrarModalDetalle = true;
  }

  cerrarDetalle() {
    this.mostrarModalDetalle = false;
    this.platilloSeleccionado = null;
  }

  confirmarAgregarDetalle(finalizarCompra: boolean) {
    if (this.isAdmin) return;
    
    this.servicioCarrito.agregarOActualizarPlatilloEnElCarrito(
      this.platilloSeleccionado,
      Number(this.detalleForm.cantidad),
      this.detalleForm.notas
    );
   
    this.cerrarDetalle();
   
    if (finalizarCompra) {
      this.intentarOrdenar();
    }
  }

  quitarDelCarrito(platillo: any) {
    if (this.isAdmin) return;
    this.servicioCarrito.removerPlatilloEspecificoDelCarrito(platillo.nombre);
  }

  obtenerCantidad(platillo: any): number {
    if (this.isAdmin) return 0;
    return this.servicioCarrito.obtenerCantidadAsignadaDeUnPlatillo(platillo.nombre);
  }

  get totalArticulos() {
    if (this.isAdmin) return 0;
    return this.servicioCarrito.calcularCantidadTotalDeArticulosSeleccionados();
  }

  obtenerTotalCarrito(): number {
    if (this.isAdmin) return 0;
    return this.servicioCarrito.calcularCostoTotalDeLaOrdenPendiente();
  }

  abrirModalAuth(tipo: 'login' | 'registro', esCheckout: boolean = false) {
    this.tipoModal = tipo;
    this.esCheckout = esCheckout;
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

  intentarOrdenar() {
    if (this.isAdmin) return;
    if (this.totalArticulos === 0) {
      this.mostrarNotificacion('Tu carrito está vacío. Agrega algunos platillos primero.');
      return;
    }
   
    if (!this.isLoggedIn) {
      this.abrirModalAuth('login', true);
    } else {
      this.mostrarModalResumen = true;
    }
  }

  cerrarModalResumen() {
    this.mostrarModalResumen = false;
  }

  eliminarItemResumen(index: number) {
    const articuloAEliminar = this.carrito[index];
    this.servicioCarrito.removerPlatilloEspecificoDelCarrito(articuloAEliminar.nombre);
    
    if (this.carrito.length === 0) {
      this.cerrarModalResumen();
    }
  }

  procesarPedidoFinal() {
    if (this.isAdmin) return;
    
    const articulosFormateadosParaBackend = this.carrito.map(articuloActual => ({
      platilloSolicitado: articuloActual._id,
      cantidadSolicitada: articuloActual.cantidad,
      notasEspecificas: articuloActual.notas || ''
    }));

    const paqueteConDatosDelPedido = {
      articulosDelPedido: articulosFormateadosParaBackend,
      montoTotalDelPedido: this.obtenerTotalCarrito()
    };

    this.servicioDePedidos.crearNuevoPedido(paqueteConDatosDelPedido).subscribe({
      next: () => {
        this.cerrarModalResumen();
        this.mostrarNotificacion('Pedido confirmado. Recibirás un mensaje de WhatsApp cuando esté listo.');
        this.servicioCarrito.vaciarElCarritoPorCompleto();
      },
      error: () => {
        this.mostrarNotificacion('Ocurrió un error al enviar tu pedido. Por favor, intenta de nuevo.');
      }
    });
  }

  procesarFormulario() {
    if (this.tipoModal === 'login') {
      this.ejecutarProcesoDeInicioDeSesionDesdeElMenu();
    } else {
      this.ejecutarProcesoDeRegistroDeUsuarioDesdeElMenu();
    }
  }

private ejecutarProcesoDeInicioDeSesionDesdeElMenu() {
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
        
        this.verificarSesion();
       
        if (this.esCheckout && !this.isAdmin) {
          this.mostrarModalResumen = true;
        } else {
          this.mostrarNotificacion('Acceso concedido al sistema.');
        }
      },
      error: (errorDevueltoPorElBackend) => {
        this.mostrarNotificacion(errorDevueltoPorElBackend.error?.mensajeDeError || 'Ocurrió un error al iniciar sesión.');
      }
    });
  }

  private ejecutarProcesoDeRegistroDeUsuarioDesdeElMenu() {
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

  abrirModalSalir() {
    this.mostrarModalSalir = true;
  }

  cerrarModalSalir() {
    this.mostrarModalSalir = false;
  }

  confirmarCerrarSesion() {
    this.servicioAutenticacion.eliminarTokenDeAccesoYCerrarSesion();
    this.verificarSesion();
    this.servicioCarrito.vaciarElCarritoPorCompleto();
    this.usuarioForm = { nombre: '', whatsapp: '', correo: '', password: '' };
    this.mostrarModalSalir = false;
  }

  irAMisPedidos() {
    this.router.navigate(['/estado-pedido']);
  }

  irACola() {
    this.router.navigate(['/cola-pedidos']);
  }

  irAAgregarPlatillo() {
    this.router.navigate(['/agregar-platillo']);
  }

  modificarPlatillo(platillo: any) {
    this.router.navigate(['/agregar-platillo'], { state: { platillo } });
  }
}