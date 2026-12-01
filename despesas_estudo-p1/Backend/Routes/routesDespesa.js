import { Router } from "express";

import DespesaController from "../Controllers/DespesaController.js";
import UserMiddleware from "../Middleware/UserMiddleware.js";

const routesDespesa = Router();

routesDespesa.get('/getMyDespesas', UserMiddleware, DespesaController.getByLoggedUser);
routesDespesa.get('/getAllDespesa', UserMiddleware, DespesaController.getAll);
routesDespesa.post('/createDespesa', UserMiddleware, DespesaController.Create);
routesDespesa.delete('/deleteDespesa/:id', UserMiddleware, DespesaController.Delete);
routesDespesa.patch('/updateDespesa/:id', UserMiddleware, DespesaController.Patch);

export default routesDespesa;