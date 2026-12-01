import { Router } from "express";

import CategoriaController from "../Controllers/CategoriaController.js";
import UserMiddleware from "../Middleware/UserMiddleware.js";

const routesCategoria = Router();

routesCategoria.post('/createCategoria', CategoriaController.Create);

export default routesCategoria;