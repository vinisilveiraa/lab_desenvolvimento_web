import Familia from '../Models/Familia.js'
import Usuario from '../Models/Usuario.js';

export default class FamiliaController {

    static async getAll(req, res) {
        try {
            const familias = await Familia.find({});
            return res.status(200).json({ familias });

        } catch (error) {
            return res.status(500).json({ message: "Problema ao buscar familias.", error });
        }
    }

    static async Create(req, res) {
        const { nome } = req.body;
        const userId = req.user.id

        if (!nome?.trim()) {
            return res.status(400).json({ message: 'Dados invalidos' });
        }

        try {
            const familia = new Familia({
                nome, criadoPor: userId
            });

            const newFamilia = await familia.save();

            return res.status(200).json({ message: "Familia inserida com sucesso", newFamilia });

        } catch (error) {
            return res.status(500).json({ message: "Problema ao inserir familia", error });
        }
    }

    static async getUsuarios(req, res) {
        const userId = req.user.id;
        const usuario = await Usuario.findById(userId);
        const familiaId = usuario.familia;

        if (!familiaId) {
            return res.status(404).json({ message: "Usuario não esta em uma familia" });
        }

        try {
            const usuarios = await Usuario.find({ familia: familiaId })
                .select("-senha");

            return res.status(200).json({ usuarios });

        } catch (error) {
            return res.status(500).json({
                message: "Erro ao buscar usuários da família."
            });
        }
    }
}