import mongoose from "mongoose";

const promoSchema = new mongoose.Schema({
    code: { type: String, required: true, unique: true, uppercase: true },
    discountPercent: { type: Number, required: true },
    minOrderAmount: { type: Number, required: true },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

const promoModel = mongoose.models.promo || mongoose.model("promo", promoSchema);
export default promoModel;