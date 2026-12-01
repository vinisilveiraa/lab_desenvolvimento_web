import { useState } from "react";
import Input from "./Input";
import { createDespesa } from "../api/Despesas";

function DespesaForm({ loading, setLoading, onDespesaCriada }) {
    const [descricao, setDescricao] = useState("");
    const [valor, setValor] = useState(null);
    const [categoria, setCategoria] = useState("");

    const handleNewDespesa = async (e) => {
        e.preventDefault();

        setLoading(true);
        try {
            await createDespesa({ descricao, valor: Number(valor), categoria })

            setDescricao("");
            setValor("");
            setCategoria("");

            alert('Registro concluído.');
            await onDespesaCriada();

        } catch (error) {
            alert('Erro ao registrar despesa: ' + (error.response?.data?.message || error.message || error));
        } finally {
            setLoading(false);
        }
    }

    return (
        <div>
            <h1 className="mb-2 font-bold">Adicionar despesa</h1>

            <div className="w-full border-2 border-blue-500 p-4 rounded-2xl shadow-md">
                <form onSubmit={handleNewDespesa} className="">
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-5">

                        <div>
                            <Input
                                label="Descrição" value={descricao} disabled={loading} onChange={(e) => setDescricao(e.target.value)} placeholder={"Ex: Almoço"}>
                            </Input>
                        </div>
                        <div>
                        </div>
                        <div>
                            <Input
                                label="Valor (R$)" value={valor} disabled={loading} onChange={(e) => setValor(e.target.value)} placeholder={"00,00"}>
                            </Input>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Categoria
                            </label>
                            <select className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100" disabled={loading} onChange={(e) => setCategoria(e.target.value)}>

                                <option disabled>Escolher Categoria</option>

                            </select>
                        </div>
                    </div>

                    <button type="submit" disabled={loading}
                        className="w-full bg-blue-500 hover:bg-blue-600 p-3 transition text-white font-semibold rounded-2xl">
                        Adicionar
                    </button>
                </form>
            </div>
        </div>
    )
}

export default DespesaForm;