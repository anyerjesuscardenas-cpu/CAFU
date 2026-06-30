import 'dotenv/config';
import express, { Application } from 'express';
import cors from 'cors';
import path from 'path';
import { conectarBaseDeDatos } from './config/baseDatos';
import rutasDeAutenticacion from './routes/autenticacion.rutas';
import rutasDePlatillos from './routes/platillo.rutas';
import rutasDePedidos from './routes/pedido.rutas';

const aplicacionServidor: Application = express();

aplicacionServidor.use(cors());
aplicacionServidor.use(express.json());
aplicacionServidor.use(express.urlencoded({ extended: true }));

aplicacionServidor.use('/imagenes', express.static(path.join(process.cwd(), 'public/imagenes')));

conectarBaseDeDatos();

aplicacionServidor.use('/api/autenticacion', rutasDeAutenticacion);
aplicacionServidor.use('/api/platillos', rutasDePlatillos);
aplicacionServidor.use('/api/pedidos', rutasDePedidos);

const puertoDelServidor = process.env.PUERTO || 3000;

aplicacionServidor.listen(puertoDelServidor, () => {
    console.log(`Servidor backend de CAFU ejecutandose en el puerto ${puertoDelServidor}`);
});

export default aplicacionServidor;