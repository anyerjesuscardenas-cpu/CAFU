import { Schema, model, Document, Types } from 'mongoose';

export interface IArticuloDelPedido {
    platilloSolicitado: Types.ObjectId;
    cantidadSolicitada: number;
    notasEspecificas: string;
}

export interface IPedido extends Document {
    clienteDelPedido: Types.ObjectId;
    articulosDelPedido: IArticuloDelPedido[];
    montoTotalDelPedido: number;
    estadoDelPedido: 'en aceptacion' | 'preparacion' | 'listo' | 'recogido';
    createdAt: Date;
    updatedAt: Date;
}

const esquemaDeArticulo = new Schema<IArticuloDelPedido>({
    platilloSolicitado: {
        type: Schema.Types.ObjectId,
        ref: 'Platillo',
        required: true
    },
    cantidadSolicitada: {
        type: Number,
        required: true,
        min: 1
    },
    notasEspecificas: {
        type: String,
        default: ''
    }
}, { _id: false });

const esquemaDelPedido = new Schema<IPedido>({
    clienteDelPedido: {
        type: Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true
    },
    articulosDelPedido: {
        type: [esquemaDeArticulo],
        required: true
    },
    montoTotalDelPedido: {
        type: Number,
        required: true
    },
    estadoDelPedido: {
        type: String,
        enum: ['en aceptacion', 'preparacion', 'listo', 'recogido'],
        default: 'en aceptacion'
    }
}, {
    timestamps: true
});

export const ModeloPedido = model<IPedido>('Pedido', esquemaDelPedido);