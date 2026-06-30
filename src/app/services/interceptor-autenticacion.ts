import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { ServicioDeAutenticacion } from './servicio-autenticacion.service';

export const interceptorDeAutenticacion: HttpInterceptorFn = (peticionHttp, siguienteManejador) => {
  const servicioAutenticacion = inject(ServicioDeAutenticacion);
  const tokenDeAccesoGuardado = servicioAutenticacion.obtenerTokenDeAccesoGuardado();

  console.log('[Interceptor] Procesando petición a:', peticionHttp.url);
  console.log('[Interceptor] Token recuperado de la sesión:', tokenDeAccesoGuardado);


  if (
    tokenDeAccesoGuardado && 
    tokenDeAccesoGuardado !== 'null' && 
    tokenDeAccesoGuardado !== 'undefined' && 
    tokenDeAccesoGuardado.trim() !== ''
  ) {
    const peticionClonadaConToken = peticionHttp.clone({
      setHeaders: {
        Authorization: `Bearer ${tokenDeAccesoGuardado}`
      }
    });
    console.log('[Interceptor] Token inyectado exitosamente en los headers.');
    return siguienteManejador(peticionClonadaConToken);
  }

  console.warn('[Interceptor] Alerta: Petición enviada sin token de seguridad.');
  return siguienteManejador(peticionHttp);
};