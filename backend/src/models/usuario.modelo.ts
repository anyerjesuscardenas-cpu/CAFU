import { Schema, model, Document } from 'mongoose';

export interface IUsuario extends Document {
    nombreCompleto: string;
    correoInstitucional: string;
    telefonoWhatsapp: string;
    contrasenaDeAcceso: string;
    rolDelUsuario: 'cliente' | 'administrador';
}

const esquemaDelUsuario = new Schema<IUsuario>({
    nombreCompleto: { 
        type: String, 
        required: true 
    },
    correoInstitucional: { 
        type: String, 
        required: true, 
        unique: true 
    },
    telefonoWhatsapp: { 
        type: String, 
        required: true 
    },
    contrasenaDeAcceso: { 
        type: String, 
        required: true 
    },
    rolDelUsuario: { 
        type: String, 
        enum: ['cliente', 'administrador'], 
        default: 'cliente' 
    }
}, {
    timestamps: true
});

export const ModeloUsuario = model<IUsuario>('Usuario', esquemaDelUsuario);