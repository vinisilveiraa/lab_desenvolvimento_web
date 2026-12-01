import { useState } from "react";
import {
    createFamilia,
    joinFamilia,
} from "../api/Despesas.jsx";

export default function FamiliaForm({
    familias,
    setFamilias,
    carregarFamilias,
    carregarUsuarios,
    setErro,
    setSucesso
}) {
    const [nome, setNome] = useState("");
    const [loading, setLoading] = useState(false);
    const [loadingFamilias, setLoadingFamilias] = useState(false);
    const [entrandoId, setEntrandoId] = useState(null);

    const handleCriarFamilia = async (e) => {
        e.preventDefault();
        setErro("");
        setSucesso("");

        if (!nome.trim()) {
            setErro("Informe o nome da família.");
            return;
        }

        setLoading(true);

        try {
            const response = await createFamilia({
                nome: nome.trim()
            });

            const familiaCriada =
                response.data.familia || response.data.newFamilia;

            setSucesso(
                response.data.message || "Família criada com sucesso!"
            );

            setNome("");

            if (familiaCriada?._id) {
                setFamilias((anteriores) => {
                    const jaExiste = anteriores.some(
                        (familia) => familia._id === familiaCriada._id
                    );

                    return jaExiste
                        ? anteriores
                        : [familiaCriada, ...anteriores];
                });
            } else {
                await carregarFamilias();
            }

            await carregarUsuarios();
        } catch (error) {
            setErro(
                error.response?.data?.message ||
                "Não foi possível criar a família."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleEntrarFamilia = async (familiaId) => {
        setErro("");
        setSucesso("");
        setEntrandoId(familiaId);

        try {
            const response = await joinFamilia({ familiaId });

            setSucesso(
                response.data.message || "Você entrou na família!"
            );

            await carregarFamilias();
            await carregarUsuarios();
        } catch (error) {
            setErro(
                error.response?.data?.message ||
                "Não foi possível entrar na família."
            );
        } finally {
            setEntrandoId(null);
        }
    };

    return (
        <div className="grid gap-6 md:grid-cols-2">
            {/* Criar família */}
            <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                        <span className="text-2xl">＋</span>
                    </div>

                    <div>
                        <h2 className="text-xl font-semibold text-gray-900">
                            Criar família
                        </h2>
                        <p className="text-sm text-gray-500">
                            Comece um novo grupo familiar.
                        </p>
                    </div>
                </div>

                <form
                    onSubmit={handleCriarFamilia}
                    className="space-y-4"
                >
                    <div>
                        <label
                            htmlFor="nomeFamilia"
                            className="mb-2 block text-sm font-medium text-gray-700"
                        >
                            Nome da família
                        </label>

                        <input
                            id="nomeFamilia"
                            type="text"
                            value={nome}
                            onChange={(e) => setNome(e.target.value)}
                            placeholder="Ex.: Família Silva"
                            maxLength={100}
                            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-xl bg-teal-700 px-4 py-3 font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? "Aguarde..." : "Criar família"}
                    </button>
                </form>
            </section>

            {/* Famílias disponíveis */}
            <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex items-center justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900">
                            Famílias disponíveis
                        </h2>
                        <p className="mt-1 text-sm text-gray-500">
                            Escolha uma família para participar.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={carregarFamilias}
                        disabled={loadingFamilias}
                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                    >
                        {loadingFamilias ? "Carregando..." : "Atualizar"}
                    </button>
                </div>

                {loadingFamilias ? (
                    <p className="py-8 text-center text-gray-500">
                        Carregando famílias...
                    </p>
                ) : familias.length === 0 ? (
                    <div className="rounded-xl bg-gray-50 px-4 py-8 text-center">
                        <p className="font-medium text-gray-700">
                            Nenhuma família encontrada.
                        </p>
                        <p className="mt-1 text-sm text-gray-500">
                            Você pode criar uma nova família.
                        </p>
                    </div>
                ) : (
                    <ul className="divide-y divide-gray-100">
                        {familias.map((familia) => (
                            <li
                                key={familia._id}
                                className="flex items-center justify-between gap-3 py-4"
                            >
                                <div className="flex min-w-0 items-center gap-3">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                                        <span className="text-xl">⌂</span>
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate font-medium text-gray-900">
                                            {familia.nome}
                                        </p>
                                        <p className="truncate text-xs text-gray-500">
                                            ID: {familia._id}
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleEntrarFamilia(familia._id)
                                    }
                                    disabled={entrandoId !== null}
                                    className="shrink-0 rounded-xl bg-teal-700 px-4 py-2 font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {entrandoId === familia._id
                                        ? "Entrando..."
                                        : "Entrar"}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        </div>
    );
}