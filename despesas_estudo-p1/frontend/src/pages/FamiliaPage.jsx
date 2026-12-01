import { useCallback, useEffect, useState } from "react";
import {
    getFamiliaUsuarios,
    getAllFamilias,
    leaveFamilia
} from "../api/Despesas.jsx";
import FamiliaForm from "../components/FamiliaForm.jsx";

export default function FamiliaPage({ usuarioLogado }) {
    const [usuarios, setUsuarios] = useState([]);
    const [familias, setFamilias] = useState([]);

    const [loadingUsuarios, setLoadingUsuarios] = useState(false);
    const [loadingFamilias, setLoadingFamilias] = useState(false);

    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    const carregarUsuarios = useCallback(async () => {
        setLoadingUsuarios(true);
        try {
            const response = await getFamiliaUsuarios();
            setUsuarios(response.data.usuarios || []);
        } catch (error) {
            console.log(error);
        } finally {
            setLoadingUsuarios(false);
        }
    }, []);

    const carregarFamilias = useCallback(async () => {
        setLoadingFamilias(true);
        try {
            const response = await getAllFamilias();
            setFamilias(response.data.familias || []);
        } catch (error) {
            setErro(
                error.response?.data?.message ||
                "Não foi possível carregar as famílias."
            );
        } finally {
            setLoadingFamilias(false);
        }
    }, []);

    const handleLeaveFamilia = async () => {
        try {
            const res = await leaveFamilia();
            console.log(res)

        } catch (error) {
            setErro(
                error.response?.data?.message ||
                "Não foi possível sair da família."
            );
        }
    }

    useEffect(() => {
        if (usuarioLogado?.familia || usuarioLogado?.familiaId) {
            carregarUsuarios();
        } else {
            carregarFamilias();
            carregarUsuarios();
        }
    }, [usuarioLogado, carregarFamilias, carregarUsuarios]);

    const handleAbrirChat = (familia) => {
        console.log("Abrir chat da família:", familia?._id);
    };

    // ! ARRUMAR
    const possuiFamilia = Boolean(usuarioLogado?.familia || usuarioLogado?.familiaId);

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-10">
            <div className="mx-auto max-w-5xl">
                <header className="mb-8">
                    <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-teal-700">
                        Despesas compartilhadas
                    </p>

                    <h1 className="text-3xl font-bold text-gray-900">
                        Minha família
                    </h1>

                    <p className="mt-2 text-gray-600">
                        {possuiFamilia
                            ? "Gerencie os membros da sua família e interaja com eles."
                            : "Crie uma família ou participe de uma existente para compartilhar despesas e conversar com seus membros."}
                    </p>
                </header>

                {(erro || sucesso) && (
                    <div
                        role="status"
                        className={`mb-6 rounded-xl border p-4 ${erro
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-green-200 bg-green-50 text-green-700"
                            }`}
                    >
                        {erro || sucesso}
                    </div>
                )}

                {/* Exibe o formulário de criar/entrar apenas se o usuário NÃO tiver família */}
                {!possuiFamilia && (
                    <FamiliaForm
                        familias={familias}
                        setFamilias={setFamilias}
                        carregarFamilias={carregarFamilias}
                        carregarUsuarios={carregarUsuarios}
                        setErro={setErro}
                        setSucesso={setSucesso}
                    />
                )}

                {/* Membros da família (Exibido apenas se possuir família ou se quiser listar os membros atuais) */}
                <section className="mt-8 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900">
                                Membros da minha família
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Pessoas que compartilham esse espaço.
                            </p>
                        </div>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                onClick={carregarUsuarios}
                                disabled={loadingUsuarios}
                                className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                            >
                                {loadingUsuarios ? "Carregando..." : "Atualizar"}
                            </button>

                            {!possuiFamilia && (
                                <>
                                    < button
                                        type="button"
                                        onClick={handleLeaveFamilia}
                                        className="rounded-lg text-white px-3 py-2 text-sm font-medium bg-red-700 hover:bg-red-600 disabled:opacity-60"
                                    >
                                        Sair da Familia
                                    </button>
                                </>
                            )}

                            <button
                                type="button"
                                onClick={() => handleAbrirChat(null)}
                                className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-gray-800"
                            >
                                Abrir chat
                            </button>
                        </div>
                    </div>

                    {loadingUsuarios ? (
                        <p className="py-8 text-center text-gray-500">
                            Carregando membros...
                        </p>
                    ) : usuarios.length === 0 ? (
                        <div className="rounded-xl bg-gray-50 px-4 py-10 text-center">
                            <p className="font-medium text-gray-700">
                                Nenhum membro encontrado.
                            </p>
                            <p className="mt-1 text-sm text-gray-500">
                                Crie uma família ou entre em uma para começar.
                            </p>
                        </div>
                    ) : (
                        <ul className="divide-y divide-gray-100">
                            {usuarios.map((usuario) => (
                                <li
                                    key={usuario._id}
                                    className="flex items-center gap-3 py-4"
                                >
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-100 font-semibold text-teal-800">
                                        {usuario.nome?.charAt(0).toUpperCase() || "U"}
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate font-medium text-gray-900">
                                            {usuario.nome}
                                        </p>
                                        <p className="truncate text-sm text-gray-500">
                                            {usuario.email}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div >
        </main >
    );
}