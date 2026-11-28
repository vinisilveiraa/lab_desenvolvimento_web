import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/api";

export default function CreateLixeira() {
    const [uuidSensor, setUuidSensor] = useState("");
    const [tipo, setTipo] = useState("PLASTICO");
    const [volumeMax, setVolumeMax] = useState("");
    const [nivelCheio, setNivelCheio] = useState("");
    const [ecopontoId, setEcopontoId] = useState("");

    const [ecopontos, setEcopontos] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        api.get("/getEcopontos")
            .then((res) => setEcopontos(res.data))
            .catch((err) => console.error("Erro ao carregar ecopontos", err));
    }, []);

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError("");
        setSuccess("");

        try {
            await api.post("/createLixeira", {
                uuid_sensor: uuidSensor,
                tipo,
                volume_max: Number(volumeMax),
                nivel_cheio: Number(nivelCheio),
                ecoponto_id: Number(ecopontoId),
            });

            setSuccess("Lixeira cadastrada com sucesso!");
            setTimeout(() => navigate("/ecopontos"), 1500);
        } catch (err: any) {
            setError(err.response?.data?.message || "Erro ao cadastrar lixeira.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center py-6 px-4">
            <div className="w-full max-w-md bg-white rounded-3xl p-8 border-2 border-emerald-100 shadow-sm">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-black text-emerald-900">Nova Lixeira</h2>
                    <p className="text-emerald-600 font-medium mt-2">Vincule um sensor a um ecoponto</p>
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
                    <div>
                        <label className="block text-sm font-bold text-emerald-900 mb-1 ml-1">UUID do Sensor *</label>
                        <input
                            type="text"
                            value={uuidSensor}
                            onChange={(e) => setUuidSensor(e.target.value)}
                            className="w-full px-4 py-2 rounded-2xl border-2 border-emerald-100 focus:border-emerald-500 focus:outline-none bg-gray-50"
                            placeholder="ex: 123e4567-e89b..."
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-emerald-900 mb-1 ml-1">Tipo de Resíduo *</label>
                        <select
                            value={tipo}
                            onChange={(e) => setTipo(e.target.value)}
                            className="w-full px-4 py-2 rounded-2xl border-2 border-emerald-100 focus:border-emerald-500 focus:outline-none bg-gray-50"
                        >
                            <option value="PLASTICO">Plástico</option>
                            <option value="VIDRO">Vidro</option>
                            <option value="PAPEL">Papel</option>
                            <option value="METAL">Metal</option>
                            <option value="ORGANICO">Orgânico</option>
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-emerald-900 mb-1 ml-1">Volume Máx (L) *</label>
                            <input
                                type="number"
                                value={volumeMax}
                                onChange={(e) => setVolumeMax(e.target.value)}
                                className="w-full px-4 py-2 rounded-2xl border-2 border-emerald-100 focus:border-emerald-500 focus:outline-none bg-gray-50"
                                placeholder="100"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-emerald-900 mb-1 ml-1">Nível Cheio (%) *</label>
                            <input
                                type="number"
                                value={nivelCheio}
                                onChange={(e) => setNivelCheio(e.target.value)}
                                className="w-full px-4 py-2 rounded-2xl border-2 border-emerald-100 focus:border-emerald-500 focus:outline-none bg-gray-50"
                                placeholder="80"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-emerald-900 mb-1 ml-1">Ecoponto de Destino *</label>
                        <select
                            value={ecopontoId}
                            onChange={(e) => setEcopontoId(e.target.value)}
                            className="w-full px-4 py-2 rounded-2xl border-2 border-emerald-100 focus:border-emerald-500 focus:outline-none bg-gray-50"
                            required
                        >
                            <option value="">Selecione um ecoponto</option>
                            {ecopontos.map((eco: any) => (
                                <option key={eco.id} value={eco.id}>
                                    {eco.nome} ({eco.bairro || "Geral"})
                                </option>
                            ))}
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-xl transition-colors active:scale-[0.98] ${loading ? "opacity-50 cursor-not-allowed" : ""
                            }`}
                    >
                        {loading ? "Cadastrando..." : "Criar Lixeira"}
                    </button>
                </form>
            </div>
        </div>
    );
}