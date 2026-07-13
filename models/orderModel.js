import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    items: { type: Array, required: true },
    amount: { type: Number, required: true },
    address: { type: Object, required: true },
    status: { type: String, default: "Food Processing" },
    date: { type: Date, default: Date.now },
    payment: { type: Boolean, default: false },
    paymentMethod: { type: String, default: "online" }, // "online" | "cod"
    razorpayOrderId: { type: String },
    promoCode: { type: String, default: "" },
    discount: { type: Number, default: 0 },
    isCancelled: { type: Boolean, default: false },
    cancelDeadline: { type: Date } // 1 min after order placed
});

const orderModel = mongoose.models.order || mongoose.model("order", orderSchema);
export default orderModel;