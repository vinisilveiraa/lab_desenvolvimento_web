
import { useEffect } from "react";
import { IoClose } from "react-icons/io5";

export default function Modal({
    isOpen,
    onClose,
    title,
    children,
    size = "max-w-lg"
}) {
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e) => {
            if (e.key === "Escape") {
                onClose();
            }
        };

        window.addEventListener("keydown", handleKeyDown);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) {
                    onClose();
                }
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className={`w-full ${size} rounded-2xl bg-white p-6 shadow-xl`}
            >
                <div className="mb-5 flex items-center justify-between gap-4">
                    <h2 className="text-xl font-bold text-gray-800">
                        {title}
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Fechar modal"
                        className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-800"
                    >
                        <IoClose size={24} />
                    </button>
                </div>

                {children}
            </div>
        </div>
    );
}
