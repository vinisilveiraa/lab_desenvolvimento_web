import React from "react";

function Input({
    label,
    type = "text",
    value,
    onChange,
    placeholder,
    disabled = false,
    required = false
}) {
    return (
        <div>
            {label && (
                <label className="block text-sm font-medium text-gray-700 mb-1">
                    {label}
                </label>
            )}
            <input
                type={type}
                required={required}
                disabled={disabled}
                value={value ?? ""}
                onChange={onChange}
                placeholder={placeholder}
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100"
            />
        </div>
    )
}

export default Input;