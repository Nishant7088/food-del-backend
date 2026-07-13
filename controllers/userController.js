import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";
import userModel from "../models/userModel.js";

const createToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET);

// Login
const loginUser = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await userModel.findOne({ email });
        if (!user) return res.json({ success: false, message: "User does not exist" });
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.json({ success: false, message: "Invalid credentials" });
        const token = createToken(user._id);
        res.json({ success: true, token, name: user.name });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// Register
const registerUser = async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const exists = await userModel.findOne({ email });
        if (exists) return res.json({ success: false, message: "User already exists" });
        if (!validator.isEmail(email)) return res.json({ success: false, message: "Please enter a valid email" });
        if (password.length < 8) return res.json({ success: false, message: "Please enter a strong password (min 8 chars)" });
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = new userModel({ name, email, password: hashedPassword });
        const user = await newUser.save();
        const token = createToken(user._id);
        res.json({ success: true, token, name: user.name });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// Get profile (addresses + lastUsedAddressId)
const getProfile = async (req, res) => {
    try {
        const user = await userModel.findById(req.body.userId).select("-password");
        if (!user) return res.json({ success: false, message: "User not found" });
        res.json({
            success: true,
            name: user.name,
            email: user.email,
            addresses: user.addresses,
            lastUsedAddressId: user.lastUsedAddressId || ""
        });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// Add address
const addAddress = async (req, res) => {
    try {
        const { userId, address } = req.body;
        const user = await userModel.findById(userId);
        user.addresses.push(address);
        await user.save();
        // Return the newly added address with its _id
        const newAddr = user.addresses[user.addresses.length - 1];
        res.json({ success: true, message: "Address saved", address: newAddr });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error saving address" });
    }
};

// Get addresses for logged-in user ONLY
const getAddresses = async (req, res) => {
    try {
        const user = await userModel.findById(req.body.userId).select("addresses lastUsedAddressId");
        if (!user) return res.json({ success: false, message: "User not found" });
        res.json({ success: true, addresses: user.addresses, lastUsedAddressId: user.lastUsedAddressId || "" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// Delete address
const deleteAddress = async (req, res) => {
    try {
        const { userId, addressId } = req.body;
        await userModel.findByIdAndUpdate(userId, { $pull: { addresses: { _id: addressId } } });
        res.json({ success: true, message: "Address removed" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// Set last used address (stored per user in DB)
const setLastUsedAddress = async (req, res) => {
    try {
        const { userId, addressId } = req.body;
        await userModel.findByIdAndUpdate(userId, { lastUsedAddressId: addressId });
        res.json({ success: true });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

// Add / update review
const addReview = async (req, res) => {
    try {
        const { userId, foodId, rating, comment } = req.body;
        const user = await userModel.findById(userId);
        const existingIdx = user.reviews.findIndex(r => r.foodId === foodId);
        if (existingIdx >= 0) {
            user.reviews[existingIdx].rating = rating;
            user.reviews[existingIdx].comment = comment;
            user.reviews[existingIdx].date = new Date();
        } else {
            user.reviews.push({ foodId, rating, comment });
        }
        await user.save();
        res.json({ success: true, message: "Review saved" });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error saving review" });
    }
};

// Get all reviews for a food item
const getFoodReviews = async (req, res) => {
    try {
        const { foodId } = req.params;
        const users = await userModel.find({ "reviews.foodId": foodId }).select("name reviews");
        const reviews = [];
        users.forEach(u => {
            u.reviews.filter(r => r.foodId === foodId).forEach(r => {
                reviews.push({ userName: u.name, rating: r.rating, comment: r.comment, date: r.date });
            });
        });
        reviews.sort((a, b) => new Date(b.date) - new Date(a.date));
        res.json({ success: true, reviews });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: "Error" });
    }
};

export {
    loginUser, registerUser, getProfile,
    addAddress, getAddresses, deleteAddress, setLastUsedAddress,
    addReview, getFoodReviews
};