import mongoose from '../db/conn.js';

const { Schema } = mongoose;

const despesaSchema = new Schema({
    descricao: {
        type: String,
        required: true,
        trim: true,
    },
    valor: {
        type: Number,
        required: true,
        min: 0.01,
    },

    categoria: {
        type: Schema.Types.ObjectId,
        ref: 'Categoria',
        default: null,
    },
    criadoPor: {
        type: Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true,
    },
}, { timestamps: true });

const Despesa = mongoose.model('Despesa', despesaSchema);

export default Despesa;