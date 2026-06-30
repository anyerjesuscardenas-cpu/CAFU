import { Request, Response, NextFunction } from 'express';
import jsonwebtoken from 'jsonwebtoken';

export interface PeticionConUsuario extends Request {
    usuarioAutenticado?: {
        idDelUsuario: string;
        rolDelUsuario: string;
    };
}

export const verificarTokenDeAcceso = (peticion: PeticionConUsuario, respuesta: Response, siguienteFuncion: NextFunction): void => {
    const cabeceraDeAutorizacion = peticion.header('Authorization');
    
    if (!cabeceraDeAutorizacion || !cabeceraDeAutorizacion.startsWith('Bearer ')) {
        respuesta.status(401).json({ mensajeDeError: 'Acceso denegado, token faltante o invalido' });
        return;
    }

    const tokenExtraido = cabeceraDeAutorizacion.split(' ')[1];

    try {
        const claveSecretaDelToken = process.env.CLAVE_SECRETA_JWT || 'clave_secreta_desarrollo_cafu';
        const payloadDecodificado = jsonwebtoken.verify(tokenExtraido, claveSecretaDelToken) as { idDelUsuario: string, rolDelUsuario: string };
        
        peticion.usuarioAutenticado = payloadDecodificado;
        siguienteFuncion();
    } catch (errorAlVerificar) {
        respuesta.status(401).json({ mensajeDeError: 'Token expirado o no valido' });
    }
};

export const verificarRolAdministrador = (peticion: PeticionConUsuario, respuesta: Response, siguienteFuncion: NextFunction): void => {
    if (peticion.usuarioAutenticado?.rolDelUsuario !== 'administrador') {
        respuesta.status(403).json({ mensajeDeError: 'Acceso denegado, se requiere rol de administrador' });
        return;
    }
    siguienteFuncion();
};