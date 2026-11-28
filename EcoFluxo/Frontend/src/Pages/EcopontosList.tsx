import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../utils/api";

export default function EcopontosList() {
  const [ecopontos, setEcopontos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/getEcopontos")
      .then((res) => setEcopontos(res.data))
      .catch((err) => console.error("Erro ao buscar ecopontos:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center text-emerald-700 font-bold text-lg">
        Carregando ecopontos...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 w-full">
      {/* Cabeçalho com Título e Ação */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4 border-b border-emerald-100 pb-6">
        <div>
          <h2 className="text-3xl font-black text-emerald-900 tracking-tight">Ecopontos Cadastrados</h2>
          <p className="text-emerald-600 font-medium mt-1">Monitore o fluxo de resíduos e as lixeiras ativas no sistema</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/create-ecoponto"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 py-2.5 rounded-2xl shadow-sm transition-all text-sm flex items-center gap-2 active:scale-[0.98]"
          >
            <span>+ Novo Ecoponto</span>
          </Link>
          <Link
            to="/create-lixeira"
            className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold px-5 py-2.5 rounded-2xl border border-emerald-200 transition-all text-sm flex items-center gap-2 active:scale-[0.98]"
          >
            <span>+ Vincular Lixeira</span>
          </Link>
        </div>
      </div>

      {ecopontos.length === 0 ? (
        <div className="text-center py-16 text-gray-500 bg-white rounded-3xl border-2 border-dashed border-emerald-200">
          <p className="text-base font-semibold text-emerald-900 mb-1">Nenhum ecoponto cadastrado</p>
          <p className="text-xs text-gray-400">Comece criando o seu primeiro ponto de coleta sustentável.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ecopontos.map((eco) => (
            <div
              key={eco.id}
              className="bg-white rounded-3xl p-7 border-2 border-emerald-100/80 shadow-sm hover:shadow-md hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Topo do Card */}
                <div className="flex justify-between items-start gap-4 mb-3">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full">
                      ID #{eco.id}
                    </span>
                    <h3 className="text-xl font-black text-emerald-950 mt-2">{eco.nome}</h3>
                  </div>
                  {eco.uf && (
                    <span className="text-xs font-bold bg-emerald-900 text-white px-2.5 py-1 rounded-xl">
                      {eco.uf}
                    </span>
                  )}
                </div>

                {/* Endereço */}
                <p className="text-xs text-emerald-700 font-semibold mb-4 flex items-center gap-1.5">
                  📍 {eco.logradouro ? `${eco.logradouro}, ${eco.numero || 'S/N'} - ${eco.bairro || ''} (${eco.cidade || ''})` : "Endereço não informado"}
                </p>

                {/* Descrição */}
                <p className="text-sm text-gray-600 bg-gray-50/70 p-3.5 rounded-2xl mb-5 border border-gray-100">
                  {eco.descricao || "Nenhuma descrição fornecida para este local."}
                </p>

                {/* Seção de Lixeiras */}
                <div className="border-t border-emerald-100/60 pt-4 mt-2">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
                      Lixeiras Vinculadas
                    </span>
                    <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                      {eco.lixeiras?.length || 0}
                    </span>
                  </div>

                  {eco.lixeiras && eco.lixeiras.length > 0 ? (
                    <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                      {eco.lixeiras.map((lix: any) => (
                        <div
                          key={lix.id}
                          className="flex justify-between items-center bg-emerald-50/40 hover:bg-emerald-50/80 border border-emerald-100/50 px-3.5 py-2.5 rounded-2xl text-xs transition-colors"
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                            <span className="font-bold text-emerald-950">{lix.tipo}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-emerald-800 font-semibold block">{lix.volume_max}L máx</span>
                            <span className="text-gray-400 text-[10px]">Alerta em {lix.nivel_cheio}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                      <p className="text-xs text-gray-400 italic">Nenhuma lixeira vinculada ainda.</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}