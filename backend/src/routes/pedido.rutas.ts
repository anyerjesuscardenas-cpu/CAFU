import { Router } from 'express';
import { 
    crearNuevoPedido, 
    obtenerMisPedidos, 
    cancelarMiPedido, 
    obtenerColaDePedidosAdmin, 
    actualizarEstadoDelPedidoAdmin,
    notificarIncidenciaPorWhatsApp
} from '../controllers/pedido.controlador';
import { verificarTokenDeAcceso, verificarRolAdministrador } from '../middlewares/verificadorDeTokens';

const enrutadorDePedidos = Router();

enrutadorDePedidos.post('/', verificarTokenDeAcceso, crearNuevoPedido);
enrutadorDePedidos.get('/mis-pedidos', verificarTokenDeAcceso, obtenerMisPedidos);
enrutadorDePedidos.delete('/cancelar/:idDelPedido', verificarTokenDeAcceso, cancelarMiPedido);

enrutadorDePedidos.get('/cola-admin', verificarTokenDeAcceso, verificarRolAdministrador, obtenerColaDePedidosAdmin);
enrutadorDePedidos.put('/estado-admin/:idDelPedido', verificarTokenDeAcceso, verificarRolAdministrador, actualizarEstadoDelPedidoAdmin);
enrutadorDePedidos.post('/incidencia-admin/:idDelPedido', verificarTokenDeAcceso, verificarRolAdministrador, notificarIncidenciaPorWhatsApp);

export default enrutadorDePedidos;