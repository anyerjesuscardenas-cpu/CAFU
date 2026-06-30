import mongoose from 'mongoose';

export const conectarBaseDeDatos = async (): Promise<void> => {
    try {
        const cadenaDeConexionMongo = process.env.URL_MONGO || 'mongodb://127.0.0.1:27017/base_datos_cafu';
        await mongoose.connect(cadenaDeConexionMongo);
        console.log('Conexion a la base de datos CAFU establecida con exito');
    } catch (errorDeConexion) {
        console.error('Fallo critico al conectar con la base de datos:', errorDeConexion);
        process.exit(1);
    }
};