import { Router } from 'express';
import LixeiraController from '../Controllers/LixeiraController.js';
import { autenticacaoToken, autorizacaoPerfil } from "../Middlewares/seguranca.js";

const routerLixeira = Router();

routerLixeira.post("/createLixeira", autenticacaoToken, autorizacaoPerfil("GESTOR"), LixeiraController.Create);
routerLixeira.get("/getLixeiras", autenticacaoToken, LixeiraController.getLixeiras);
routerLixeira.get("/getLixeirasCriticas", autenticacaoToken, LixeiraController.getLixeirasCriticas);

export default routerLixeira;
