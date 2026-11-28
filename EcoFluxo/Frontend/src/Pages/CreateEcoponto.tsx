import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";

export default function CreateEcoponto() {
    const [formData, setFormData] = useState({
        nome: "",
        latitude: "",
        longitude: "",
        descricao: "",
        cep: "",
        logradouro: "",
        numero: "",
        bairro: "",
        cidade: "",
        uf: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");
        
        try {
            await api.post("/createEcoponto", {
                ...formData,
                latitude: Number(formData.latitude),
                longitude: Number(formData.longitude),
            });

            setSuccess("Ecoponto criado com sucesso!");
            setTimeout(() => navigate("/ecopontos"), 1500);
        } catch (err: any) {
            setError(err.response?.data?.message || "Erro ao criar ecoponto.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center py-6 px-4">
            <div className="w-full max-w-2xl bg-white rounded-3xl p-8 border-2 border-emerald-100 shadow-sm">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-black text-emerald-900">Novo Ecoponto</h2>
                    <p className="text-emerald-600 font-medium mt-2">Cadastre um ponto de coleta sustentável</p>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-xs rounded-xl text-center font-bold">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl text-center font-bold">
                        {success}
                    </div>
                )}

                <form className="space-y-4" onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-emerald-900 mb-1 ml-1">Nome *</label>
                            <input
                                type="text"
                                name="nome"
                                value={formData.nome}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-2xl border-2 border-emerald-100 focus:border-emerald-500 focus:outline-none bg-gray-50"
                                placeholder="Ex: Ecoponto Central"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-emerald-900 mb-1 ml-1">CEP</label>
                            <input
                                type="text"
                                name="cep"
                                value={formData.cep}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-2xl border-2 border-emerald-100 focus:border-emerald-500 focus:outline-none bg-gray-50"
                                placeholder="00000-000"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-emerald-900 mb-1 ml-1">Latitude *</label>
                            <input
                                type="number"
                                step="any"
                                name="latitude"
                                value={formData.latitude}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-2xl border-2 border-emerald-100 focus:border-emerald-500 focus:outline-none bg-gray-50"
                                placeholder="-23.550520"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-emerald-900 mb-1 ml-1">Longitude *</label>
                            <input
                                type="number"
                                step="any"
                                name="longitude"
                                value={formData.longitude}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-2xl border-2 border-emerald-100 focus:border-emerald-500 focus:outline-none bg-gray-50"
                                placeholder="-46.633308"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-emerald-900 mb-1 ml-1">Logradouro</label>
                        <input
                            type="text"
                            name="logradouro"
                            value={formData.logradouro}
                            onChange={handleChange}
                            className="w-full px-4 py-2 rounded-2xl border-2 border-emerald-100 focus:border-emerald-500 focus:outline-none bg-gray-50"
                            placeholder="Rua Exemplo"
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-emerald-900 mb-1 ml-1">Número</label>
                            <input
                                type="text"
                                name="numero"
                                value={formData.numero}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-2xl border-2 border-emerald-100 focus:border-emerald-500 focus:outline-none bg-gray-50"
                                placeholder="123"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-emerald-900 mb-1 ml-1">Bairro</label>
                            <input
                                type="text"
                                name="bairro"
                                value={formData.bairro}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-2xl border-2 border-emerald-100 focus:border-emerald-500 focus:outline-none bg-gray-50"
                                placeholder="Centro"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-emerald-900 mb-1 ml-1">UF</label>
                            <input
                                type="text"
                                name="uf"
                                maxLength={2}
                                value={formData.uf}
                                onChange={handleChange}
                                className="w-full px-4 py-2 rounded-2xl border-2 border-emerald-100 focus:border-emerald-500 focus:outline-none bg-gray-50 uppercase"
                                placeholder="SP"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-emerald-900 mb-1 ml-1">Cidade</label>
                        <input
                            type="text"
                            name="cidade"
                            value={formData.cidade}
                            onChange={handleChange}
                            className="w-full px-4 py-2 rounded-2xl border-2 border-emerald-100 focus:border-emerald-500 focus:outline-none bg-gray-50"
                            placeholder="São Paulo"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-emerald-900 mb-1 ml-1">Descrição</label>
                        <textarea
                            name="descricao"
                            value={formData.descricao}
                            onChange={handleChange}
                            rows={3}
                            className="w-full px-4 py-2 rounded-2xl border-2 border-emerald-100 focus:border-emerald-500 focus:outline-none bg-gray-50 resize-none"
                            placeholder="Detalhes adicionais sobre o local..."
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-xl transition-colors active:scale-[0.98] ${loading ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                    >
                        {loading ? "Cadastrando..." : "Criar Ecoponto"}
                    </button>
                </form>
            </div>
        </div>
    );
}