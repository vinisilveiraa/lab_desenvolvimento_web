import Categoria from "../Models/Categoria.js";

export default class CategoriaController {

    static async Create(req, res) {
        const { nome } = req.body;
        const userId = req.user.id

        if (!nome?.trim()) {
            return res.status(400).json({ message: 'Dados invalidos' });
        }

        try {
            const categoria = new Categoria({
                nome, criadoPor: userId
            });

            const newCategoria = await categoria.save();

            return res.status(200).json({ message: "Despesa inserida com sucesso", newCategoria });

        } catch (error) {
            return res.status(500).json({ message: "Problema ao inserir despesa", error });
        }
    }

    static async getByLoggedUser(req, res) {
        try {
            const userId = req.user.id;

            const categorias = await Categoria.find({ criadoPor: userId });

            return res.status(200).json({ categorias });

        } catch (error) {
            return res.status(500).json({ message: "Problema ao buscar despesas.", error });
        }
    }
}