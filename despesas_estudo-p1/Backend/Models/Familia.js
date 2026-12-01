import mongoose from "../db/conn.js";
const { Schema } = mongoose;

const familiaSchema = new Schema({
    nome: {
        type: String,
        required: true,
        trim: true
    },
    criadoPor: {
        type: Schema.Types.ObjectId,
        ref: 'Usuario',
        required: true,
    },
})

const Familia = mongoose.model('Familia', familiaSchema);
export default Familia;