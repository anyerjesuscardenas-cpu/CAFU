import { ModeloPedido } from '../models/pedido.modelo';
import { ModeloPlatillo } from '../models/platillo.modelo';

export const calcularMetricasDeEspera = async (idDelPedido: string): Promise<{ minutosAcumulados: number, posicionEnFila: number }> => {
    const pedidoObjetivo = await ModeloPedido.findById(idDelPedido);
    
    if (!pedidoObjetivo) {
        return { minutosAcumulados: 0, posicionEnFila: 0 };
    }

    const pedidosPreviosEnCola = await ModeloPedido.find({
        createdAt: { $lt: pedidoObjetivo.createdAt },
        estadoDelPedido: { $in: ['en aceptacion', 'preparacion'] }
    });

    let tiempoTotalCalculado = 0;
    const lugarEnLaCola = pedidosPreviosEnCola.length + 1;

    const pedidosAProcesar = [...pedidosPreviosEnCola, pedidoObjetivo];

    for (const pedidoFila of pedidosAProcesar) {
        for (const articulo of pedidoFila.articulosDelPedido) {
            const datosDelPlatillo = await ModeloPlatillo.findById(articulo.platilloSolicitado);
            if (datosDelPlatillo) {
                tiempoTotalCalculado += (datosDelPlatillo.tiempoBaseDePreparacion * articulo.cantidadSolicitada);
            }
        }
    }

    return { minutosAcumulados: tiempoTotalCalculado, posicionEnFila: lugarEnLaCola };
};