import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L, { type LatLngExpression, type Marker as LeafletMarker } from "leaflet";
import "leaflet/dist/leaflet.css";
import api from "../utils/api";

export interface LixeiraMapaAPI {
    id: number;
    tipo: string;
    volume_max: number;
    nivel_cheio: number;
    taxaOcupacao: number;
}

export interface EcopontoAPI {
    id: number;
    nome: string;
    latitude: string;
    longitude: string;
    descricao?: string | null;
    enderecoCurto?: string | null;
    logradouro?: string | null;
    numero?: string | null;
    bairro?: string | null;
    nota?: number | null;
    ocupacaoMedia?: number;
    lixeiras?: LixeiraMapaAPI[];
}

const CENTRO_FALLBACK: [number, number] = [-22.296, -48.558];

const iconeUsuario = L.divIcon({
    className: "",
    html: `<div style="width:16px;height:16px;border-radius:9999px;background:#059669;border:3px solid #ffffff;box-shadow:0 0 0 4px rgba(5,150,105,0.25);"></div>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
});

function getCorOcupacao(taxa: number) {
    if (taxa >= 80) {
        return {
            barra: "bg-red-500",
            texto: "text-red-700",
            badge: "bg-red-100 text-red-800",
        };
    }
    if (taxa >= 50) {
        return {
            barra: "bg-amber-500",
            texto: "text-amber-700",
            badge: "bg-amber-100 text-amber-800",
        };
    }
    return {
        barra: "bg-emerald-600",
        texto: "text-emerald-700",
        badge: "bg-emerald-100 text-emerald-800",
    };
}

interface ControleMapaProps {
    alvoFoco: { id: number; coords: [number, number] } | null;
    onLocalizar: (coords: [number, number]) => void;
    marcadoresRef: React.MutableRefObject<Record<number, LeafletMarker | null>>;
}

function ControleMapa({ alvoFoco, onLocalizar, marcadoresRef }: ControleMapaProps) {
    const map = useMap();
    const [buscandoLocal, setBuscandoLocal] = useState(false);

    const irParaMinhaLocalizacao = (zoom = 15) => {
        if (!navigator.geolocation) return;
        setBuscandoLocal(true);

        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                const atual: [number, number] = [coords.latitude, coords.longitude];
                onLocalizar(atual);
                map.flyTo(atual, zoom, { duration: 1.2 });
                setBuscandoLocal(false);
            },
            (erro) => {
                console.warn("Não foi possível obter a localização:", erro.message);
                setBuscandoLocal(false);
            },
            { enableHighAccuracy: true, timeout: 8000 }
        );
    };

    // centraliza
    useEffect(() => {
        irParaMinhaLocalizacao(15);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // move o mapa e abre o popup ao clicar na lista
    useEffect(() => {
        if (!alvoFoco) return;

        map.flyTo(alvoFoco.coords, 16, { duration: 1 });

        const timer = window.setTimeout(() => {
            marcadoresRef.current[alvoFoco.id]?.openPopup();
        }, 450);

        return () => window.clearTimeout(timer);
    }, [alvoFoco, map, marcadoresRef]);

    return (
        <button
            type="button"
            onClick={() => irParaMinhaLocalizacao(15)}
            disabled={buscandoLocal}
            className="absolute top-3 right-3 z-400 rounded-lg bg-white px-3 py-2 text-xs font-medium text-gray-700 shadow-md ring-1 ring-black/10 transition hover:bg-gray-50 disabled:opacity-60"
        >
            {buscandoLocal ? "Localizando..." : "Minha localização"}
        </button>
    );
}

export default function MapaView() {
    const [ecopontos, setEcopontos] = useState<EcopontoAPI[]>([]);
    const [loading, setLoading] = useState(true);
    const [minhaPosicao, setMinhaPosicao] = useState<[number, number] | null>(null);
    const [selecionadoId, setSelecionadoId] = useState<number | null>(null);
    const [alvoFoco, setAlvoFoco] = useState<{ id: number; coords: [number, number] } | null>(null);

    const marcadoresRef = useRef<Record<number, LeafletMarker | null>>({});

    useEffect(() => {
        api.get<EcopontoAPI[] | { ecopontos: EcopontoAPI[] }>("/getEcopontosMapa")
            .then((res) => {
                const lista = Array.isArray(res.data)
                    ? res.data
                    : res.data?.ecopontos ?? [];
                setEcopontos(lista);
            })
            .catch((err) => console.error("Erro ao buscar ecopontos:", err))
            .finally(() => setLoading(false));
    }, []);

    const handleSelecionarEcoponto = (ecoponto: EcopontoAPI) => {
        const lat = Number(ecoponto.latitude);
        const lng = Number(ecoponto.longitude);
        if (Number.isNaN(lat) || Number.isNaN(lng)) return;

        setSelecionadoId(ecoponto.id);
        setAlvoFoco({ id: ecoponto.id, coords: [lat, lng] });
    };

    const montarEndereco = (ecoponto: EcopontoAPI) =>
        ecoponto.enderecoCurto ||
        [ecoponto.logradouro, ecoponto.numero, ecoponto.bairro].filter(Boolean).join(", ");

    return (
        <section className="mx-auto w-full max-w-7xl px-4 py-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-xl font-semibold text-gray-800">Mapa</h1>
                    <p className="text-sm text-gray-500">
                        Visualize sua posição e a situação das lixeiras nos ecopontos.
                    </p>
                </div>

                <span className="text-xs font-medium text-gray-500">
                    {loading
                        ? "Carregando ecopontos..."
                        : `${ecopontos.length} ecoponto(s) encontrado(s)`}
                </span>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                {/* lista lateral */}
                <aside className="flex max-h-145 flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm lg:col-span-4">
                    <div className="border-b border-gray-100 px-4 py-3">
                        <h2 className="text-sm font-semibold text-gray-800">
                            Ecopontos próximos
                        </h2>
                        <p className="text-xs text-gray-500">
                            Clique em um ponto para centralizar e ver as lixeiras
                        </p>
                    </div>

                    <div className="flex-1 divide-y divide-gray-100 overflow-y-auto">
                        {loading ? (
                            <p className="p-4 text-xs text-gray-500">Carregando...</p>
                        ) : ecopontos.length === 0 ? (
                            <p className="p-4 text-xs text-gray-500">
                                Nenhum ecoponto cadastrado.
                            </p>
                        ) : (
                            ecopontos.map((ecoponto) => {
                                const ativo = selecionadoId === ecoponto.id;
                                const enderecoCurto = montarEndereco(ecoponto);
                                const media = ecoponto.ocupacaoMedia ?? 0;
                                const temLixeiras = (ecoponto.lixeiras?.length ?? 0) > 0;
                                const corMedia = getCorOcupacao(media);

                                return (
                                    <button
                                        key={ecoponto.id}
                                        type="button"
                                        onClick={() => handleSelecionarEcoponto(ecoponto)}
                                        className={`w-full px-4 py-3 text-left transition ${
                                            ativo
                                                ? "bg-emerald-50/80 border-l-4 border-l-emerald-600"
                                                : "hover:bg-gray-50"
                                        }`}
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <span className="text-sm font-medium text-gray-900">
                                                {ecoponto.nome}
                                            </span>
                                            {typeof ecoponto.nota === "number" && (
                                                <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                                                    ★ {ecoponto.nota}
                                                </span>
                                            )}
                                        </div>

                                        {enderecoCurto && (
                                            <p className="mt-1 text-xs text-gray-600">
                                                {enderecoCurto}
                                            </p>
                                        )}

                                        {temLixeiras && (
                                            <div className="mt-2 flex items-center justify-between text-[11px]">
                                                <span className="text-gray-500">
                                                    {ecoponto.lixeiras!.length} lixeira(s)
                                                </span>
                                                <span
                                                    className={`rounded-full px-2 py-0.5 font-medium ${corMedia.badge}`}
                                                >
                                                    Ocupação média: {media}%
                                                </span>
                                            </div>
                                        )}
                                    </button>
                                );
                            })
                        )}
                    </div>
                </aside>

                {/* mapa */}
                <div className="relative h-145 w-full overflow-hidden rounded-2xl border border-gray-200 shadow-sm lg:col-span-8">
                    <MapContainer
                        center={CENTRO_FALLBACK as LatLngExpression}
                        zoom={14}
                        scrollWheelZoom={true}
                        className="h-full w-full z-0"
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
                            url={`https://basemaps.cartocdn.com/rastertiles/light_all/{z}/{x}/{y}{r}.png?key=cb1_5hl0_1_5ce5d15351f6a2606e0566c8`} // precisa de api key
                        />

                        <ControleMapa
                            alvoFoco={alvoFoco}
                            onLocalizar={setMinhaPosicao}
                            marcadoresRef={marcadoresRef}
                        />

                        {minhaPosicao && (
                            <Marker position={minhaPosicao} icon={iconeUsuario}>
                                <Popup>Você está aqui</Popup>
                            </Marker>
                        )}

                        {ecopontos.map((ecoponto) => {
                            const lat = Number(ecoponto.latitude);
                            const lng = Number(ecoponto.longitude);
                            if (Number.isNaN(lat) || Number.isNaN(lng)) return null;

                            const endereco = montarEndereco(ecoponto);
                            const lixeiras = ecoponto.lixeiras ?? [];

                            return (
                                <Marker
                                    key={ecoponto.id}
                                    position={[lat, lng]}
                                    ref={(el) => {
                                        marcadoresRef.current[ecoponto.id] = el;
                                    }}
                                    eventHandlers={{
                                        click: () => setSelecionadoId(ecoponto.id),
                                    }}
                                >
                                    <Popup maxWidth={300}>
                                        <div className="min-w-56 space-y-2.5">
                                            <div>
                                                <div className="flex items-start justify-between gap-2">
                                                    <strong className="text-sm text-gray-900">
                                                        {ecoponto.nome}
                                                    </strong>
                                                    {typeof ecoponto.nota === "number" && (
                                                        <span className="shrink-0 text-xs font-semibold text-emerald-700">
                                                            ★ {ecoponto.nota}/5
                                                        </span>
                                                    )}
                                                </div>

                                                {endereco && (
                                                    <p className="mt-0.5 text-xs text-gray-600">
                                                        {endereco}
                                                    </p>
                                                )}

                                                {ecoponto.descricao && (
                                                    <p className="mt-1 text-xs text-gray-500">
                                                        {ecoponto.descricao}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="border-t border-gray-100 pt-2">
                                                <p className="mb-2 text-xs font-semibold text-gray-800">
                                                    Situação das lixeiras
                                                </p>

                                                {lixeiras.length > 0 ? (
                                                    <ul className="space-y-2">
                                                        {lixeiras.map((lixeira) => {
                                                            const taxa = lixeira.taxaOcupacao ?? 0;
                                                            const cor = getCorOcupacao(taxa);

                                                            return (
                                                                <li key={lixeira.id} className="text-xs">
                                                                    <div className="flex items-center justify-between gap-2">
                                                                        <span className="font-medium text-gray-800">
                                                                            {lixeira.tipo}
                                                                        </span>
                                                                        <span className={`font-semibold ${cor.texto}`}>
                                                                            {taxa}%
                                                                        </span>
                                                                    </div>

                                                                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-100">
                                                                        <div
                                                                            className={`h-full rounded-full transition-all ${cor.barra}`}
                                                                            style={{
                                                                                width: `${Math.min(100, Math.max(0, taxa))}%`,
                                                                            }}
                                                                        />
                                                                    </div>

                                                                    <span className="mt-0.5 block text-[11px] text-gray-400">
                                                                        {lixeira.nivel_cheio} / {lixeira.volume_max}
                                                                    </span>
                                                                </li>
                                                            );
                                                        })}
                                                    </ul>
                                                ) : (
                                                    <p className="text-xs text-gray-400">
                                                        Nenhuma lixeira cadastrada neste ecoponto.
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </Popup>
                                </Marker>
                            );
                        })}
                    </MapContainer>
                </div>
            </div>
        </section>
    );
}