import { useEffect, useMemo, useState } from "react";
import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";
import api from "../utils/api";

export interface LixeiraCriticaAPI {
    id: number;
    uuid_sensor: string;
    tipo: string;
    volume_max: number;
    nivel_cheio: number;
    taxaOcupacao: number;
    ecopontoNome?: string;
    ecopontoBairro?: string | null;
}

export default function GraficosView() {
    const [lixeiras, setLixeiras] = useState<LixeiraCriticaAPI[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api
            .get<LixeiraCriticaAPI[] | { lixeiras: LixeiraCriticaAPI[] }>("/getLixeirasCriticas")
            .then((res) => {
                const lista = Array.isArray(res.data)
                    ? res.data
                    : res.data?.lixeiras ?? [];

                const top5 = lista
                    .map((item) => {
                        const taxa =
                            typeof item.taxaOcupacao === "number"
                                ? item.taxaOcupacao
                                : item.volume_max > 0
                                    ? Number(((item.nivel_cheio / item.volume_max) * 100).toFixed(1))
                                    : 0;

                        return {
                            ...item,
                            taxaOcupacao: Math.min(100, Math.max(0, taxa)),
                        };
                    })
                    .sort((a, b) => b.taxaOcupacao - a.taxaOcupacao)
                    .slice(0, 5);

                setLixeiras(top5);
            })
            .catch((err) => console.error("Erro ao buscar lixeiras críticas:", err))
            .finally(() => setLoading(false));
    }, []);

    const categorias = useMemo(
        () =>
            lixeiras.map((item) => {
                const local = item.ecopontoNome ? `${item.ecopontoNome} • ` : "";
                return `${local}${item.tipo} (#${item.id})`;
            }),
        [lixeiras]
    );

    const valores = useMemo(
        () => lixeiras.map((item) => item.taxaOcupacao),
        [lixeiras]
    );

    const opcoesGrafico: ApexOptions = useMemo(
        () => ({
            chart: {
                type: "bar",
                toolbar: { show: false },
                fontFamily: "inherit",
            },
            plotOptions: {
                bar: {
                    horizontal: true,
                    borderRadius: 6,
                    barHeight: "55%",
                    distributed: true,
                    dataLabels: {
                        position: "top",
                    },
                },
            },
            colors: lixeiras.map((item) => {
                if (item.taxaOcupacao >= 85) return "#dc2626"; // vermelho critico
                if (item.taxaOcupacao >= 60) return "#d97706"; // amber alerta
                return "#059669"; // verde
            }),
            dataLabels: {
                enabled: true,
                formatter: (val) => `${val}%`,
                offsetX: 28,
                style: {
                    fontSize: "12px",
                    fontWeight: 600,
                    colors: ["#1f2937"],
                },
            },
            xaxis: {
                categories: categorias,
                min: 0,
                max: 100,
                labels: {
                    formatter: (val) => `${val}%`,
                    style: { fontSize: "12px", colors: "#6b7280" },
                },
            },
            yaxis: {
                labels: {
                    style: { fontSize: "12px", fontWeight: 500, colors: "#374151" },
                },
            },
            grid: {
                borderColor: "#f3f4f6",
                xaxis: { lines: { show: true } },
                yaxis: { lines: { show: false } },
            },
            legend: { show: false },
            tooltip: {
                y: {
                    formatter: (val, opts) => {
                        const idx = opts?.dataPointIndex ?? opts?.w?.globals?.lastActivePoint?.dataPointIndex;
                        const lixeira = typeof idx === "number" ? lixeiras[idx] : undefined;

                        if (!lixeira) {
                            return `${val}%`;
                        }

                        return `${val}% (${lixeira.nivel_cheio} / ${lixeira.volume_max})`;
                    },
                },
            },
        }),
        [categorias, lixeiras]
    );

    const series = useMemo(
        () => [
            {
                name: "Taxa de ocupação",
                data: valores,
            },
        ],
        [valores]
    );

    return (
        <section className="mx-auto w-full max-w-7xl px-4 py-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-semibold text-gray-800">
                        Painel de Capacidade Crítica
                    </h1>
                    <p className="text-sm text-gray-500">
                        Top 5 lixeiras com maior taxa de ocupação calculada por (nível cheio / volume máximo) × 100.
                    </p>
                </div>

                <span className="text-xs font-medium text-gray-500">
                    {loading ? "Carregando dados..." : `Exibindo ${lixeiras.length} lixeira(s)`}
                </span>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-gray-800">
                        5 lixeiras com maior ocupação (%)
                    </h2>
                    <span className="text-xs text-gray-400">Escala de 0% a 100%</span>
                </div>

                {loading ? (
                    <div className="flex h-72 items-center justify-center text-xs text-gray-500">
                        Carregando gráfico...
                    </div>
                ) : lixeiras.length === 0 ? (
                    <div className="flex h-72 items-center justify-center text-xs text-gray-500">
                        Nenhuma lixeira encontrada para gerar o gráfico.
                    </div>
                ) : (
                    <Chart options={opcoesGrafico} series={series} type="bar" height={340} />
                )}
            </div>
        </section>
    );
}