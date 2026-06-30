import { Request, Response } from 'express';
import { ModeloPlatillo } from '../models/platillo.modelo';

export const obtenerMenuCompleto = async (peticion: Request, respuesta: Response): Promise<void> => {
    try {
        const listadoDePlatillos = await ModeloPlatillo.find({ estaDisponible: true });
        respuesta.status(200).json(listadoDePlatillos);
    } catch (errorDelServidor) {
        respuesta.status(500).json({ mensajeDeError: 'Error interno al consultar el menu' });
    }
};

export const crearNuevoPlatillo = async (peticion: Request, respuesta: Response): Promise<void> => {
    try {
        const { nombreDelPlatillo, categoriaDelPlatillo, precioDelPlatillo, tiempoBaseDePreparacion } = peticion.body;
        
        if (!peticion.file) {
            respuesta.status(400).json({ mensajeDeError: 'La imagen del platillo es obligatoria' });
            return;
        }

        const rutaDeLaImagenSubida = `/imagenes/${peticion.file.filename}`;

        const nuevoPlatilloCreado = new ModeloPlatillo({
            nombreDelPlatillo,
            categoriaDelPlatillo,
            precioDelPlatillo: Number(precioDelPlatillo),
            tiempoBaseDePreparacion: Number(tiempoBaseDePreparacion),
            urlDeLaImagen: rutaDeLaImagenSubida
        });

        await nuevoPlatilloCreado.save();

        respuesta.status(201).json({ 
            mensajeDeExito: 'Platillo guardado correctamente',
            datosDelPlatillo: nuevoPlatilloCreado
        });
    } catch (errorDelServidor) {
        respuesta.status(500).json({ mensajeDeError: 'Error interno al guardar el platillo' });
    }
};