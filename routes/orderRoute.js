import express from 'express';
import {
    placeOrder, placeOrderCOD, verifyPayment,
    cancelOrder, userOrders, listOrders, updateStatus
} from '../controllers/orderController.js';
import authMiddleware from '../middleware/auth.js';

const orderRouter = express.Router();

orderRouter.post("/place", authMiddleware, placeOrder);
orderRouter.post("/placecod", authMiddleware, placeOrderCOD);
orderRouter.post("/verify", verifyPayment);
orderRouter.post("/cancel", authMiddleware, cancelOrder);
orderRouter.post("/userorders", authMiddleware, userOrders);
orderRouter.get("/list", listOrders);
orderRouter.post("/status", updateStatus);

export default orderRouter;