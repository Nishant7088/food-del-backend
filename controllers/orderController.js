import orderModel from "../models/orderModel.js";
import userModel from "../models/userModel.js";
import Razorpay from "razorpay";
import crypto from "crypto";

const DELIVERY_FEE = 49;

const getRazorpay = () => new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET
});

// Place order - Razorpay (creates order but NOT confirmed until payment verified)
const placeOrder = async (req, res) => {
    try {
        const { userId, items, amount, address, promoCode, discount } = req.body;

        const cancelDeadline = new Date(Date.now() + 60 * 1000); // 1 min from now

        const newOrder = new orderModel({
            userId, items, amount, address,
            promoCode: promoCode || "",
            discount: discount || 0,
            paymentMethod: "online",
            payment: false,
            cancelDeadline
        });
        await newOrder.save();
        await userModel.findByIdAndUpdate(userId, { cartData: {} });

        const razorpay = getRazorpay();
        const razorpayOrder = await razorpay.orders.create({
            amount: amount * 100,
            currency: "INR",
            receipt: newOrder._id.toString()
        });
        await orderModel.findByIdAndUpdate(newOrder._id, { razorpayOrderId: razorpayOrder.id });

        res.json({
            success: true,
            orderId: newOrder._id,
            razorpayOrderId: razorpayOrder.id,
            amount: razorpayOrder.amount,
            currency: razorpayOrder.currency,
            key: process.env.RAZORPAY_KEY_ID
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error placing order" });
    }
};

// Place order - Cash on Delivery (confirmed immediately)
const placeOrderCOD = async (req, res) => {
    try {
        const { userId, items, amount, address, promoCode, discount } = req.body;

        const cancelDeadline = new Date(Date.now() + 60 * 1000); // 1 min

        const newOrder = new orderModel({
            userId, items, amount, address,
            promoCode: promoCode || "",
            discount: discount || 0,
            paymentMethod: "cod",
            payment: false,
            cancelDeadline
        });
        await newOrder.save();
        await userModel.findByIdAndUpdate(userId, { cartData: {} });

        res.json({
            success: true,
            message: "Order placed! Pay on delivery.",
            orderId: newOrder._id,
            cancelDeadline
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error placing order" });
    }
};

// Verify Razorpay payment — mark order as paid
const verifyPayment = async (req, res) => {
    try {
        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body;
        const body = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(body.toString())
            .digest("hex");

        if (expectedSignature === razorpay_signature) {
            await orderModel.findByIdAndUpdate(orderId, { payment: true });
            res.json({ success: true, message: "Payment Verified" });
        } else {
            // Payment failed/cancelled — delete the order so it doesn't show in admin
            await orderModel.findByIdAndDelete(orderId);
            res.json({ success: false, message: "Payment verification failed" });
        }
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error verifying payment" });
    }
};

// Cancel order (within 1-min window)
const cancelOrder = async (req, res) => {
    try {
        const { orderId, userId } = req.body;
        const order = await orderModel.findOne({ _id: orderId, userId });

        if (!order) return res.json({ success: false, message: "Order not found" });
        if (order.isCancelled) return res.json({ success: false, message: "Already cancelled" });

        const now = new Date();
        if (order.cancelDeadline && now > order.cancelDeadline) {
            return res.json({ success: false, message: "Cancellation window expired" });
        }

        await orderModel.findByIdAndUpdate(orderId, {
            isCancelled: true,
            status: "Cancelled"
        });

        res.json({ success: true, message: "Order cancelled successfully" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error cancelling order" });
    }
};

// User orders — exclude cancelled, only show confirmed (paid online OR cod placed)
const userOrders = async (req, res) => {
    try {
        const orders = await orderModel.find({
            userId: req.body.userId,
            isCancelled: { $ne: true },
            $or: [
                { payment: true },
                { paymentMethod: "cod" }
            ]
        });
        res.json({ success: true, data: orders });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// Admin — all orders (including cancelled), only confirmed ones (paid or cod)
const listOrders = async (req, res) => {
    try {
        const orders = await orderModel.find({
            $or: [
                { payment: true },
                { paymentMethod: "cod" }
            ]
        });
        res.json({ success: true, data: orders });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// Update order status (admin)
const updateStatus = async (req, res) => {
    try {
        const { orderId, status } = req.body;
        const isCancelled = status === "Cancelled";
        await orderModel.findByIdAndUpdate(orderId, { status, isCancelled });
        res.json({ success: true, message: "Status Updated" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

export { placeOrder, placeOrderCOD, verifyPayment, cancelOrder, userOrders, listOrders, updateStatus, DELIVERY_FEE };