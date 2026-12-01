import Despesa from "../Models/Despesa.js";
import Categoria from "../Models/Categoria.js";

export default class DespesaController {

    static async getAll(req, res) {
        try {
            const despesas = await Despesa.find({});
            return res.status(200).json({ despesas });

        } catch (error) {
            return res.status(500).json({ message: "Problema ao buscar despesas.", error });
        }
    }

    static async getByLoggedUser(req, res) {
        try {
            const userId = req.user.id;

            const despesas = await Despesa.find({ criadoPor: userId }).sort({ createdAt: -1 });;

            return res.status(200).json({ despesas });

        } catch (error) {
            return res.status(500).json({ message: "Problema ao buscar despesas.", error });
        }
    }

    static async Create(req, res) {
        const { descricao, valor, categoria } = req.body;
        const userId = req.user.id

        if (!descricao?.trim() || !valor || Number(valor) <= 0) {
            return res.status(400).json({ message: 'Dados invalidos' });
        }

        try {

            if (categoria) {
                const categoriaEncontrada = await categoria.findOne({
                    _id: categoria,
                    criadoPor: userId
                });

                if (!categoriaEncontrada) {
                    return res.status(400).json({ message: "Categoria Invalida." });
                }
            }

            const despesa = new Despesa({
                descricao, valor, categoria: categoria || null, criadoPor: userId
            });

            const newDespesa = await despesa.save();

            return res.status(200).json({ message: "Despesa inserida com sucesso", newDespesa });

        } catch (error) {
            return res.status(500).json({ message: "Problema ao inserir despesa", error });
        }
    }

    static async Delete(req, res) {
        const { id } = req.params;
        const userId = req.user.id;

        try {
            // findOneAndDelete para retornar o documento excluido, senao retorna NULL, fica mais facil pra checar depois
            const despesa = await Despesa.findOneAndDelete({ _id: id, criadoPor: userId });

            if (!despesa) {
                return res.status(404).json({ message: "Despesa não encontrada" });
            }

            return res.status(200).json({ message: "Despesa deletada com sucesso" });

        } catch (error) {
            return res.status(500).json({ message: "Problema ao deletar despesa", error });
        }
    }

    static async Patch(req, res) {
        const { id } = req.params;
        const { descricao, valor, categoria } = req.body;
        const userId = req.user.id;

        try {
            const dadosAtualizados = {};

            if (descricao !== undefined) {
                dadosAtualizados.descricao = descricao;
            }

            if (valor !== undefined) {
                dadosAtualizados.valor = valor;
            }

            if (categoria !== undefined) {
                if (categoria) {
                    const categoriaEncontrada = await Categoria.findOne({
                        _id: categoria,
                        criadoPor: userId
                    });

                    if (!categoriaEncontrada) {
                        return res.status(400).json({
                            message: "Categoria inválida."
                        });
                    }
                }

                dadosAtualizados.categoria = categoria || null;
            }

            const despesa = await Despesa.findOneAndUpdate(
                { _id: id, criadoPor: userId },
                { $set: dadosAtualizados },
                { returnDocument: 'after', runValidators: true }
            );

            if (!despesa) {
                return res.status(404).json({
                    message: "Despesa não encontrada."
                });
            }

            return res.status(200).json({
                message: "Despesa atualizada com sucesso.",
                despesa
            });

        } catch (error) {
            if (error.name === "CastError") {
                return res.status(400).json({
                    message: "ID da despesa ou categoria inválido."
                });
            }

            return res.status(500).json({
                message: "Problema ao atualizar despesa."
            });
        }
    }

}