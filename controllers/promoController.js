import promoModel from "../models/promoModel.js";

// Add promo code (admin)
const addPromo = async (req, res) => {
    try {
        const { code, discountPercent, minOrderAmount } = req.body;

        const exists = await promoModel.findOne({ code: code.toUpperCase() });
        if (exists) {
            return res.json({ success: false, message: "Promo code already exists" });
        }

        const promo = new promoModel({
            code: code.toUpperCase(),
            discountPercent: Number(discountPercent),
            minOrderAmount: Number(minOrderAmount)
        });

        await promo.save();
        res.json({ success: true, message: "Promo Code Added" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error adding promo code" });
    }
};

// List all promo codes (admin)
const listPromos = async (req, res) => {
    try {
        const promos = await promoModel.find({});
        res.json({ success: true, data: promos });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// List active promos (frontend - for dropdown)
const listActivePromos = async (req, res) => {
    try {
        const promos = await promoModel.find({ isActive: true });
        res.json({ success: true, data: promos });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// Toggle promo active/inactive (admin)
const togglePromo = async (req, res) => {
    try {
        const promo = await promoModel.findById(req.body.id);
        if (!promo) return res.json({ success: false, message: "Promo not found" });

        await promoModel.findByIdAndUpdate(req.body.id, { isActive: !promo.isActive });
        res.json({ success: true, message: "Promo Updated" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// Remove promo code (admin)
const removePromo = async (req, res) => {
    try {
        await promoModel.findByIdAndDelete(req.body.id);
        res.json({ success: true, message: "Promo Removed" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// Validate a promo code
const validatePromo = async (req, res) => {
    try {
        const { code, orderAmount } = req.body;
        const promo = await promoModel.findOne({ code: code.toUpperCase(), isActive: true });

        if (!promo) {
            return res.json({ success: false, message: "Invalid promo code" });
        }

        if (orderAmount < promo.minOrderAmount) {
            return res.json({
                success: false,
                message: `Minimum order amount is ₹${promo.minOrderAmount}`,
                shortBy: promo.minOrderAmount - orderAmount
            });
        }

        const discountAmount = Math.round((orderAmount * promo.discountPercent) / 100);
        res.json({
            success: true,
            discountPercent: promo.discountPercent,
            discountAmount,
            message: `${promo.discountPercent}% discount applied!`
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

export { addPromo, listPromos, listActivePromos, togglePromo, removePromo, validatePromo };