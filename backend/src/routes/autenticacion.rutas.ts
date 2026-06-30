import { Router } from 'express';
import { registrarUsuario, iniciarSesionUsuario } from '../controllers/autenticacion.controlador';

const enrutadorDeAutenticacion = Router();

enrutadorDeAutenticacion.post('/registro', registrarUsuario);
enrutadorDeAutenticacion.post('/login', iniciarSesionUsuario);

export default enrutadorDeAutenticacion;