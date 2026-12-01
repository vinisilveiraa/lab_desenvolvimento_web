import { Router } from "express";

import FamiliaController from "../Controllers/FamiliaController.js";
import UserMiddleware from "../Middleware/UserMiddleware.js";

const routesFamilia = Router();

routesFamilia.get('/getAllFamilias', UserMiddleware, FamiliaController.getAll);
routesFamilia.get('/getUsuarios', UserMiddleware, FamiliaController.getUsuarios);
routesFamilia.post('/createFamilia', UserMiddleware, FamiliaController.Create);

export default routesFamilia;