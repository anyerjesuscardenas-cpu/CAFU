import { Router } from 'express';
import { obtenerMenuCompleto, crearNuevoPlatillo } from '../controllers/platillo.controlador';
import { verificarTokenDeAcceso, verificarRolAdministrador } from '../middlewares/verificadorDeTokens';
import { cargadorDeImagenes } from '../middlewares/manejadorDeImagenes';

const enrutadorDePlatillos = Router();

enrutadorDePlatillos.get('/', obtenerMenuCompleto);

enrutadorDePlatillos.post(
    '/', 
    verificarTokenDeAcceso, 
    verificarRolAdministrador, 
    cargadorDeImagenes.single('fotoDelPlatillo'), 
    crearNuevoPlatillo
);

export default enrutadorDePlatillos;