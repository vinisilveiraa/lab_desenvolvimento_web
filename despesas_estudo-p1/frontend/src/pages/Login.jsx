import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../api/Despesas";

export default function Login({ onLoginSuccess }) {
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            await login({ email, senha });

            if (onLoginSuccess) {
                onLoginSuccess();
            }
            navigate('/')

        } catch (error) {
            alert('Erro ao efetuar login: ' + (error.response?.data?.message || error.message || error));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto p-8 bg-white rounded-2xl shadow-xl">
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">Entrar no Sistema</h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
                    <input
                        type="email"
                        required
                        disabled={loading}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="seu@email.com"
                        className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Senha</label>
                    <input
                        type="password"
                        required
                        disabled={loading}
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                        placeholder="********"
                        className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100"
                    />
                </div>

                <button type="submit" disabled={loading}
                    className="w-full bg-blue-500 hover:bg-blue-600 p-3 transition text-white font-semibold rounded-2xl">
                    Entrar
                </button>
            </form>

            <div className="mt-5 text-center pt-2">
                <Link
                    to="/register"
                    className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
                >
                    Registrar-se
                </Link>
            </div>
        </div>
    )
}