import express from 'express';
import { getStatus, toggleStatus } from '../controllers/restaurantController.js';

const restaurantRouter = express.Router();

restaurantRouter.get("/status", getStatus);
restaurantRouter.post("/toggle", toggleStatus);

export default restaurantRouter;