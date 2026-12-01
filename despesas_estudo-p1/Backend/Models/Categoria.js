import mongoose from "../db/conn.js";

const { Schema } = mongoose;

const categoriaSchema = new Schema({
    nome: {
        type: String,
        required: true,
        trim: true,
    },
    criadoPor: {
        type: Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true,
    },
}, { timestamps: true });

const Categoria = mongoose.model('Categoria', categoriaSchema);

export default Categoria;