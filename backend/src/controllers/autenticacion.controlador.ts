import { Request, Response } from 'express';
import bcryptjs from 'bcryptjs';
import jsonwebtoken from 'jsonwebtoken';
import { ModeloUsuario } from '../models/usuario.modelo';

export const registrarUsuario = async (peticion: Request, respuesta: Response): Promise<void> => {
    try {
        const { nombreCompleto, correoInstitucional, telefonoWhatsapp, contrasenaDeAcceso, rolDelUsuario } = peticion.body;

        const usuarioExistente = await ModeloUsuario.findOne({ correoInstitucional });
        if (usuarioExistente) {
            respuesta.status(400).json({ mensajeDeError: 'El correo institucional ya esta registrado' });
            return;
        }

        const salParaHashear = await bcryptjs.genSalt(10);
        const contrasenaHasheada = await bcryptjs.hash(contrasenaDeAcceso, salParaHashear);

        const nuevoUsuario = new ModeloUsuario({
            nombreCompleto,
            correoInstitucional,
            telefonoWhatsapp,
            contrasenaDeAcceso: contrasenaHasheada,
            rolDelUsuario
        });

        await nuevoUsuario.save();

        respuesta.status(201).json({ mensajeDeExito: 'Usuario registrado correctamente' });
    } catch (errorDelServidor) {
        respuesta.status(500).json({ mensajeDeError: 'Error interno al registrar usuario' });
    }
};

export const iniciarSesionUsuario = async (peticion: Request, respuesta: Response): Promise<void> => {
    try {
        const { correoInstitucional, contrasenaDeAcceso } = peticion.body;

        const usuarioEncontrado = await ModeloUsuario.findOne({ correoInstitucional });
        if (!usuarioEncontrado) {
            respuesta.status(401).json({ mensajeDeError: 'Credenciales invalidas' });
            return;
        }

        const laContrasenaEsCorrecta = await bcryptjs.compare(contrasenaDeAcceso, usuarioEncontrado.contrasenaDeAcceso);
        if (!laContrasenaEsCorrecta) {
            respuesta.status(401).json({ mensajeDeError: 'Credenciales invalidas' });
            return;
        }

        const claveSecretaDelToken = process.env.CLAVE_SECRETA_JWT || 'clave_secreta_desarrollo_cafu';
        const tokenDeAcceso = jsonwebtoken.sign(
            { idDelUsuario: usuarioEncontrado._id, rolDelUsuario: usuarioEncontrado.rolDelUsuario },
            claveSecretaDelToken,
            { expiresIn: '8h' }
        );

        respuesta.status(200).json({
            mensajeDeExito: 'Inicio de sesion exitoso',
            token: tokenDeAcceso,
            datosDelUsuario: {
                idDelUsuario: usuarioEncontrado._id,
                nombreCompleto: usuarioEncontrado.nombreCompleto,
                rolDelUsuario: usuarioEncontrado.rolDelUsuario
            }
        });
    } catch (errorDelServidor) {
        respuesta.status(500).json({ mensajeDeError: 'Error interno al iniciar sesion' });
    }
};