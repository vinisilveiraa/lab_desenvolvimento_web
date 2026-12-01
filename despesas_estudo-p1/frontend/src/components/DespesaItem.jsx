import { MdOutlineReceiptLong } from "react-icons/md";
import { FaRegEdit, FaRegTrashAlt } from "react-icons/fa";

function DespesaItem({ despesa, onEditar, onApagar }) {
    const {
        descricao,
        categoria,
        createdAt,
        valor
    } = despesa;

    const dataFormatada = createdAt
        ? new Date(createdAt).toLocaleDateString("pt-BR")
        : "";

    const horarioFormatado = createdAt
        ? new Date(createdAt).toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit"
        })
        : "";

    const valorFormatado = Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });

    return (
        <div className="group flex justify-between items-center px-4 py-3 hover:bg-gray-200 rounded-2xl">
            <div className="flex items-center gap-5">
                <MdOutlineReceiptLong className="text-3xl" />

                <div>
                    <p className="text-lg font-bold">
                        {descricao}
                    </p>

                    <span className="text-sm text-gray-500">
                        {categoria?.nome || "Sem categoria"} | {dataFormatada} às {horarioFormatado}
                    </span>
                </div>
            </div>

            <div className="flex items-center gap-4">
                <span className="font-bold">
                    {valorFormatado}
                </span>

                <div className="hidden group-hover:flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => onEditar?.(despesa)}
                        title="Editar despesa"
                        className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg"
                    >
                        <FaRegEdit />
                    </button>

                    <button
                        type="button"
                        onClick={() => onApagar?.(despesa._id)}
                        title="Apagar despesa"
                        className="p-2 text-red-600 hover:bg-red-100 rounded-lg"
                    >
                        <FaRegTrashAlt />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default DespesaItem;
