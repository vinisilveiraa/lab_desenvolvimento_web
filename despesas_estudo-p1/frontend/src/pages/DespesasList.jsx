import { useEffect, useState } from "react"
import Input from "../components/Input";
import { FaCalendarDays } from "react-icons/fa6";
import { VscGraph } from "react-icons/vsc";
import { deleteDespesa, getMyDespesas, updateDespesa } from "../api/Despesas";

import DespesaItem from "../components/DespesaItem";
import DespesaForm from "../components/DespesaForm";
import Modal from "../components/Modal";

export default function DespesasList({ }) {
    const [openModal, setOpenModal] = useState(false);
    const [openEditModal, setOpenEditModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [despesas, setDespesas] = useState([]);

    const [editId, setEditId] = useState("")
    const [editDescricao, setEditDescricao] = useState("")
    const [editValor, setEditValor] = useState("")
    const [editCategoria, setEditCategoria] = useState("")

    const fetchDespesas = async () => {
        setLoading(true);
        try {
            const res = await getMyDespesas();
            setDespesas(res.data.despesas || []);

        } catch (error) {
            alert('Erro ao carregar despesa: ' + (error.response?.data?.message || error.message || error));
        } finally {
            setLoading(false);
        }
    }

    const handleApagar = async (id) => {
        setLoading(true);
        try {
            await deleteDespesa(id);
            await fetchDespesas();

        } catch (error) {
            alert('Erro ao deletar despesa: ' + (error.response?.data?.message || error.message || error));
        } finally {
            setLoading(false);
        }
    }

    const handleEditar = async (despesa) => {
        setOpenEditModal(true);
        setEditId(despesa._id);
        setEditDescricao(despesa.descricao);
        setEditValor(despesa.valor);
        setEditCategoria(despesa.categoria);
    }

    const handleEditarSubmit = async (e) => {
        e.preventDefault();

        setLoading(true)
        try {
            await updateDespesa(editId, { descricao: editDescricao, valor: editValor, categoria: editCategoria })
            await fetchDespesas();

            clearEdit();

        } catch (error) {
            alert('Erro ao editar despesa: ' + (error.response?.data?.message || error.message || error));

        } finally {
            setLoading(false)
        }
    }

    const clearEdit = () => {
        setOpenEditModal(false);
        setEditId("");
        setEditDescricao("");
        setEditValor("");
        setEditCategoria("");
    }


    useEffect(() => {
        fetchDespesas();
    }, []);

    return (
        <section>
            <header className="mb-2">
                <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-teal-700">
                    Despesas Individuais
                </p>

                <h1 className="text-3xl font-bold text-gray-900">
                    Minhas Despesas
                </h1>

                <p className="mt-2 text-gray-600">
                    Registre e controle suas despesas pessoais de maneira simplificada.
                </p>
            </header>

            <DespesaForm
                loading={loading}
                setLoading={setLoading}
                onDespesaCriada={fetchDespesas}
            />

            <h1 className="mt-4 mb-2 font-bold">Visão geral</h1>
            <div className="bg-blue-500 p-5 flex flex-col text-white gap-1 rounded-2xl mb-2 shadow-md">
                <span className="text-lg">Total de despesas no mês</span>
                <span className="text-3xl font-bold">R$ 1.000,00</span>
                <span className="text-sm">12 despesas registradas</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
                <div className="border-2 border-orange-500 p-5 flex flex-col gap-1 rounded-2xl shadow-md">
                    <FaCalendarDays className="text-orange-800 text-2xl" />
                    <span className="text-lg">Este mês</span>
                    <span className="text-3xl font-bold">12</span>
                    <span className="text-sm">Lançamentos</span>
                </div>
                <div className="border-2 border-green-500 p-5 flex flex-col gap-1 rounded-2xl shadow-md">
                    <VscGraph className="text-green-800 text-2xl" />
                    <span className="text-lg">Maior Categoria</span>
                    <span className="text-3xl font-bold">Comida</span>
                    <span className="text-sm">R$ 420,00</span>
                </div>
            </div>

            <div className="w-full flex justify-between items-center">
                <h1 className="mt-4 mb-2 font-bold">Últimas despesas</h1>
                <button onClick={() => setOpenModal(true)} className="inline-block text-blue-500 font-bold ring-1 rounded-2xl ring-transparent ring-inset hover:ring-blue-500 transition-all duration-200 px-4 py-1">
                    Ver Todas
                </button>
            </div>


            <div className="border-2 border-blue-500 px-2 py-2 flex flex-col gap-1 rounded-2xl">
                {loading && (
                    <p className="w-full my-2 text-center text-sm text-gray-500">
                        Atualizando despesas...
                    </p>
                )}

                {despesas.length === 0 && !loading ? (
                    <p className="text-center py-8 text-gray-500">
                        Nenhuma despesa encontrada!
                    </p>
                ) : (
                    despesas.slice(0, 4).map((despesa, index, lista) => (
                        <div key={despesa._id}>
                            <DespesaItem
                                despesa={despesa}
                                onEditar={handleEditar}
                                onApagar={handleApagar}
                            />

                            {index < lista.length - 1 && (
                                <hr className="w-full my-1 border-gray-400" />
                            )}
                        </div>
                    ))
                )}
            </div>

            <Modal isOpen={openModal} title={"Minhas Despesas"} onClose={() => setOpenModal(false)}>

                <div className="overflow-y-auto">
                    {loading && (
                        <p className="w-full my-2 text-center text-sm text-gray-500">
                            Atualizando despesas...
                        </p>
                    )}

                    {despesas.length === 0 && !loading ? (
                        <p className="text-center py-8 text-gray-500">
                            Nenhuma despesa encontrada!
                        </p>
                    ) : (
                        despesas.slice(0, 4).map((despesa, index, lista) => (
                            <div key={despesa._id}>
                                <DespesaItem
                                    despesa={despesa}
                                    onEditar={handleEditar}
                                    onApagar={handleApagar}
                                />

                                {index < lista.length - 1 && (
                                    <hr className="w-full my-1 border-gray-400" />
                                )}
                            </div>
                        ))
                    )}
                </div>
            </Modal>

            <Modal isOpen={openEditModal} title={"Editando despesa"} onClose={() => setOpenEditModal(false)}>
                <form onSubmit={handleEditarSubmit} className="">
                    <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-5">

                        <div>
                            <Input
                                label="Descrição" value={editDescricao} disabled={loading} onChange={(e) => setEditDescricao(e.target.value)} placeholder={"Ex: Almoço"}>
                            </Input>
                        </div>
                        <div>
                        </div>
                        <div>
                            <Input
                                label="Valor (R$)" value={editValor} disabled={loading} onChange={(e) => setEditValor(e.target.value)} placeholder={"00,00"}>
                            </Input>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Categoria
                            </label>
                            <select className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100" disabled={loading} onChange={(e) => setEditCategoria(e.target.value)}>

                                <option disabled>Escolher Categoria</option>

                            </select>
                        </div>
                    </div>

                    <div className="flex justify-end gap-2">
                        <button type="button" onClick={clearEdit} disabled={loading}
                            className="p-3 transition font-semibold rounded-2xl">
                            Cancelar
                        </button>
                        <button type="submit" disabled={loading}
                            className="bg-blue-500 hover:bg-blue-600 p-3 transition text-white font-semibold rounded-2xl">
                            Confirmar
                        </button>
                    </div>
                </form>

            </Modal>



        </section>
    )
}