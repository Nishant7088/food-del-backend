import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema({
    isOpen: { type: Boolean, default: true }
});

const restaurantModel = mongoose.models.restaurant || mongoose.model("restaurant", restaurantSchema);
export default restaurantModel;