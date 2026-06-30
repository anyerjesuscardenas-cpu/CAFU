import multer from 'multer';
import path from 'path';

const configuracionDeAlmacenamiento = multer.diskStorage({
    destination: (peticion, archivo, callbackDeDestino) => {
        callbackDeDestino(null, 'public/imagenes');
    },
    filename: (peticion, archivo, callbackDeNombre) => {
        const sufijoUnico = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const extensionDelArchivo = path.extname(archivo.originalname);
        callbackDeNombre(null, archivo.fieldname + '-' + sufijoUnico + extensionDelArchivo);
    }
});

export const cargadorDeImagenes = multer({ 
    storage: configuracionDeAlmacenamiento,
    limits: { fileSize: 5 * 1024 * 1024 }
});