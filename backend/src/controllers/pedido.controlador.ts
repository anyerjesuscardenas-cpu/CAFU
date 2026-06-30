import { Response } from 'express';
import { ModeloPedido } from '../models/pedido.modelo';
import { PeticionConUsuario } from '../middlewares/verificadorDeTokens';
import { calcularMetricasDeEspera } from '../utils/calculadoraDeTiempos';
import { generarEnlaceDeWhatsApp } from '../utils/generadorDeWhatsApp';

export const crearNuevoPedido = async (peticion: PeticionConUsuario, respuesta: Response): Promise<void> => {
    try {
        const { articulosDelPedido, montoTotalDelPedido } = peticion.body;
        const idDelCliente = peticion.usuarioAutenticado?.idDelUsuario;

        const nuevoPedidoGenerado = new ModeloPedido({
            clienteDelPedido: idDelCliente,
            articulosDelPedido,
            montoTotalDelPedido,
            estadoDelPedido: 'en aceptacion'
        });

        await nuevoPedidoGenerado.save();

        respuesta.status(201).json({
            mensajeDeExito: 'Pedido registrado en la cola correctamente',
            datosDelPedido: nuevoPedidoGenerado
        });
    } catch (errorDelServidor) {
        respuesta.status(500).json({ mensajeDeError: 'Error interno al procesar el pedido' });
    }
};

export const obtenerMisPedidos = async (peticion: PeticionConUsuario, respuesta: Response): Promise<void> => {
    try {
        const idDelCliente = peticion.usuarioAutenticado?.idDelUsuario;
        
        const historialDePedidos = await ModeloPedido.find({ clienteDelPedido: idDelCliente })
            .populate('articulosDelPedido.platilloSolicitado')
            .sort({ createdAt: -1 });

        const pedidosConMetricas = await Promise.all(historialDePedidos.map(async (pedidoActual) => {
            if (pedidoActual.estadoDelPedido === 'en aceptacion' || pedidoActual.estadoDelPedido === 'preparacion') {
                const metricas = await calcularMetricasDeEspera(pedidoActual._id.toString());
                return { ...pedidoActual.toObject(), metricasDinamicas: metricas };
            }
            return pedidoActual.toObject();
        }));

        respuesta.status(200).json(pedidosConMetricas);
    } catch (errorDelServidor) {
        respuesta.status(500).json({ mensajeDeError: 'Error interno al obtener los pedidos del cliente' });
    }
};

export const cancelarMiPedido = async (peticion: PeticionConUsuario, respuesta: Response): Promise<void> => {
    try {
        const { idDelPedido } = peticion.params;
        const idDelCliente = peticion.usuarioAutenticado?.idDelUsuario;

        const pedidoEncontrado = await ModeloPedido.findOne({ _id: idDelPedido, clienteDelPedido: idDelCliente });

        if (!pedidoEncontrado) {
            respuesta.status(404).json({ mensajeDeError: 'Pedido no encontrado en su historial' });
            return;
        }

        if (pedidoEncontrado.estadoDelPedido !== 'en aceptacion') {
            respuesta.status(400).json({ mensajeDeError: 'No se puede cancelar el pedido porque ya esta en preparacion o avanzado' });
            return;
        }

        await ModeloPedido.findByIdAndDelete(idDelPedido);

        respuesta.status(200).json({ mensajeDeExito: 'Pedido cancelado exitosamente' });
    } catch (errorDelServidor) {
        respuesta.status(500).json({ mensajeDeError: 'Error interno al intentar cancelar el pedido' });
    }
};

export const obtenerColaDePedidosAdmin = async (peticion: PeticionConUsuario, respuesta: Response): Promise<void> => {
    try {
        const colaActiva = await ModeloPedido.find({ 
            estadoDelPedido: { $in: ['en aceptacion', 'preparacion', 'listo'] } 
        })
        .populate('clienteDelPedido', 'nombreCompleto telefonoWhatsapp')
        .populate('articulosDelPedido.platilloSolicitado')
        .sort({ createdAt: 1 });

        respuesta.status(200).json(colaActiva);
    } catch (errorDelServidor) {
        respuesta.status(500).json({ mensajeDeError: 'Error interno al obtener la cola de pedidos' });
    }
};

export const actualizarEstadoDelPedidoAdmin = async (peticion: PeticionConUsuario, respuesta: Response): Promise<void> => {
    try {
        const { idDelPedido } = peticion.params;
        const { nuevoEstadoDelPedido } = peticion.body;

        const estadosValidos = ['en aceptacion', 'preparacion', 'listo', 'recogido'];
        if (!estadosValidos.includes(nuevoEstadoDelPedido)) {
            respuesta.status(400).json({ mensajeDeError: 'El estado proporcionado no es valido' });
            return;
        }

        const pedidoActualizado = await ModeloPedido.findByIdAndUpdate(
            idDelPedido, 
            { estadoDelPedido: nuevoEstadoDelPedido }, 
            { new: true }
        );

        if (!pedidoActualizado) {
            respuesta.status(404).json({ mensajeDeError: 'Pedido no encontrado en la base de datos' });
            return;
        }

        respuesta.status(200).json({
            mensajeDeExito: 'Estado del pedido actualizado correctamente',
            datosDelPedido: pedidoActualizado
        });
    } catch (errorDelServidor) {
        respuesta.status(500).json({ mensajeDeError: 'Error interno al actualizar el estado' });
    }
};

export const notificarIncidenciaPorWhatsApp = async (peticion: PeticionConUsuario, respuesta: Response): Promise<void> => {
    try {
        const { idDelPedido } = peticion.params;
        const { motivoDeLaIncidencia, detallesAdicionales } = peticion.body;

        const pedidoEncontrado = await ModeloPedido.findById(idDelPedido).populate('clienteDelPedido', 'nombreCompleto telefonoWhatsapp');

        if (!pedidoEncontrado || !pedidoEncontrado.clienteDelPedido) {
            respuesta.status(404).json({ mensajeDeError: 'Pedido o cliente no encontrado en la base de datos' });
            return;
        }

        const datosDelCliente = pedidoEncontrado.clienteDelPedido as any;
        
        const enlaceGenerado = generarEnlaceDeWhatsApp(
            datosDelCliente.telefonoWhatsapp,
            datosDelCliente.nombreCompleto,
            pedidoEncontrado._id.toString(),
            motivoDeLaIncidencia,
            detallesAdicionales
        );

        respuesta.status(200).json({
            mensajeDeExito: 'Enlace de WhatsApp generado correctamente',
            enlaceDeWhatsApp: enlaceGenerado
        });
    } catch (errorDelServidor) {
        respuesta.status(500).json({ mensajeDeError: 'Error interno al generar el enlace de incidencia' });
    }
};