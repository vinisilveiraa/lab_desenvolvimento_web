import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:5000/Despesas",
    withCredentials: true,
    headers: {
        "Content-Type": "application/json"
    }
});

export const getProfile = () => api.get("/profile")
export const getMyDespesas = () => api.get("/getMyDespesas")

export const getAllDespesas = () => api.get("/getAllDespesas")
export const createDespesa = (payload) => api.post("/createDespesa", payload)
export const deleteDespesa = (id) => api.delete(`/deleteDespesa/${id}`);
export const updateDespesa = (id, payload) => api.patch(`/updateDespesa/${id}`, payload);

export const createCategoria = (payload) => api.post("/createCategoria", payload)

export const login = (credentials) => api.post("/login", credentials);
export const logout = () => api.post("/logout");

export const getAllUsuarios = () => api.get("/getAllUsuarios");
export const createUsuario = (payload) => api.post("/createUsuario", payload);

export const joinFamilia = (payload) => api.post("/joinFamilia", payload)
export const leaveFamilia = () => api.post("/leaveFamilia")
export const createFamilia = (payload) => api.post("/createFamilia", payload)

export const getAllFamilias = () => api.get("/getAllFamilias")
export const getFamiliaUsuarios = () => api.get("/getUsuarios")

export default api;