import { Schema, model, Document } from 'mongoose';

export interface IPlatillo extends Document {
    nombreDelPlatillo: string;
    categoriaDelPlatillo: 'Comida' | 'Desayuno' | 'Bebida';
    precioDelPlatillo: number;
    urlDeLaImagen: string;
    tiempoBaseDePreparacion: number;
    estaDisponible: boolean;
}

const esquemaDelPlatillo = new Schema<IPlatillo>({
    nombreDelPlatillo: {
        type: String,
        required: true
    },
    categoriaDelPlatillo: {
        type: String,
        enum: ['Comida', 'Desayuno', 'Bebida'],
        required: true
    },
    precioDelPlatillo: {
        type: Number,
        required: true
    },
    urlDeLaImagen: {
        type: String,
        required: true
    },
    tiempoBaseDePreparacion: {
        type: Number,
        required: true
    },
    estaDisponible: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

export const ModeloPlatillo = model<IPlatillo>('Platillo', esquemaDelPlatillo);