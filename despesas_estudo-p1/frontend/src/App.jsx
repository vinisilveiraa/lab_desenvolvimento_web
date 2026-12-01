import React, { useState, useEffect } from "react";
import {
  Routes,
  Route,
  Link,
  useNavigate,
  Navigate
} from "react-router-dom";

import LandingPage from "./pages/LandingPage.jsx";
import Login from "./pages/Login.jsx";
import DespesasList from "./pages/DespesasList.jsx";

import { logout, getProfile } from "./api/Despesas.jsx";
import Register from "./pages/Register.jsx";
import FamiliaPage from "./pages/FamiliaPage.jsx";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [usuarioLogado, setUsuarioLogado] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const checkUserSession = async () => {
    try {
      const response = await getProfile();

      if (response.status === 200) {
        setIsAuthenticated(true);
        setUsuarioLogado(response.data.usuario || response.data);
      }

    } catch (error) {
      console.log("Sessão não encontrada ou expirada:", error);
      setIsAuthenticated(false);
      setUsuarioLogado(null);
      
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkUserSession();
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    } finally {
      setIsAuthenticated(false);
      setUsuarioLogado(null);
      navigate("/");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500 font-medium">Carregando...</p>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          isAuthenticated
            ? <Navigate to="/despesas" replace />
            : <LandingPage />
        }
      />

      <Route
        path="/*"
        element={
          <div className="min-h-screen bg-gray-50 p-6">
            <header className="max-w-3xl mx-auto mb-8">
              <nav className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">
                  <Link to={isAuthenticated ? "/despesas" : "/"}>
                    MinhasDespesas
                  </Link>
                </h1>

                <div className="flex items-center gap-4">
                  {isAuthenticated && (
                    <>
                      <Link
                        to="/despesas"
                        className="text-sm font-medium text-gray-600 hover:text-gray-900"
                      >
                        Despesas
                      </Link>
                      <Link
                        to="/familia"
                        className="text-sm font-medium text-gray-600 hover:text-gray-900"
                      >
                        Familia
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors cursor-pointer"
                      >
                        Sair
                      </button>
                    </>
                  )}
                  {!isAuthenticated && (
                    <>
                      <Link
                        to="/register"
                        className="text-sm font-medium text-gray-600 hover:text-gray-900"
                      >
                        Cadastrar
                      </Link>

                      <Link
                        to="/login"
                        className="text-sm font-medium text-gray-600 hover:text-gray-900 bg-blue-300 rounded-2xl px-4 py-2"
                      >
                        Login
                      </Link>
                    </>
                  )}
                </div>
              </nav>
            </header>

            <main className="max-w-3xl mx-auto">
              <Routes>
                <Route
                  path="despesas"
                  element={
                    isAuthenticated
                      ? <DespesasList usuarioLogado={usuarioLogado} />
                      : <Navigate to="/login" replace />
                  }
                />

                <Route
                  path="familia"
                  element={
                    isAuthenticated
                      ? <FamiliaPage usuarioLogado={usuarioLogado} />
                      : <Navigate to="/login" replace />
                  }
                />

                <Route
                  path="login"
                  element={
                    isAuthenticated
                      ? <Navigate to="/despesas" replace />
                      : (
                        <Login
                          onLoginSuccess={async () => {
                            await checkUserSession();
                            navigate("/despesas");
                          }}
                        />
                      )
                  }
                />

                <Route
                  path="register"
                  element={
                    isAuthenticated
                      ? <Navigate to="/despesas" replace />
                      : (
                        <Register
                          onRegisterSuccess={async () => {
                            await checkUserSession();
                            navigate("/despesas");
                          }}
                        />
                      )
                  }
                />

              </Routes>
            </main>
          </div>
        }
      />
    </Routes>
  );
}

export default App;