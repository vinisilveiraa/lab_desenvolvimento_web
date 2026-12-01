import { Router } from "express";

import UsuarioController from "../Controllers/UsuarioController.js";
import UserMiddleware from "../Middleware/UserMiddleware.js";

const routesUsuario = Router();

routesUsuario.post('/getAllUsuarios', UsuarioController.getAll);
routesUsuario.post('/createUsuario', UsuarioController.Create);

routesUsuario.post('/login', UsuarioController.Login);
routesUsuario.post('/logout', UsuarioController.Logout);

routesUsuario.get('/profile', UserMiddleware, UsuarioController.Profile);

routesUsuario.post('/joinFamilia', UserMiddleware, UsuarioController.joinFamilia);
routesUsuario.post('/leaveFamilia', UserMiddleware, UsuarioController.leaveFamilia);

export default routesUsuario;