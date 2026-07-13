import express from 'express';
import {
    registerUser, loginUser, getProfile,
    addAddress, getAddresses, deleteAddress, setLastUsedAddress,
    addReview, getFoodReviews
} from '../controllers/userController.js';
import authMiddleware from '../middleware/auth.js';

const userRouter = express.Router();

userRouter.post("/register", registerUser);
userRouter.post("/login", loginUser);
userRouter.post("/profile", authMiddleware, getProfile);
userRouter.post("/address/add", authMiddleware, addAddress);
userRouter.post("/address/get", authMiddleware, getAddresses);
userRouter.post("/address/delete", authMiddleware, deleteAddress);
userRouter.post("/address/setlast", authMiddleware, setLastUsedAddress);
userRouter.post("/review/add", authMiddleware, addReview);
userRouter.get("/review/:foodId", getFoodReviews);

export default userRouter;