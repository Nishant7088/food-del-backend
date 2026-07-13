import express from 'express';
import { addPromo, listPromos, listActivePromos, togglePromo, removePromo, validatePromo } from '../controllers/promoController.js';

const promoRouter = express.Router();

promoRouter.post("/add", addPromo);
promoRouter.get("/list", listPromos);
promoRouter.get("/active", listActivePromos);
promoRouter.post("/toggle", togglePromo);
promoRouter.post("/remove", removePromo);
promoRouter.post("/validate", validatePromo);

export default promoRouter;